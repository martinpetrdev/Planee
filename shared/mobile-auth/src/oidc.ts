import { EventEmitter } from "@repo-shared/mobile-utils";
import axios, { isAxiosError } from "axios";
import {
	type DiscoveryDocument,
	fetchDiscoveryAsync,
	makeRedirectUri,
	refreshAsync,
	revokeAsync,
	TokenError,
	type TokenResponse,
} from "expo-auth-session";
import { openAuthSessionAsync } from "expo-web-browser";
import { SessionStore } from "./session.ts";

interface IOidcClientOptions {
	issuer: string;
	clientId: string;
	scopes: string[];
	gracePeriod: number;
}

interface IAppConfig {
	oidc: IOidcClientOptions;
	scheme: string;
}

export interface IoidcUserInfo {
	id: string;
	email: string | null;
	name: string | null;
}

const SESSION_STORE_KEY = "auth.oidc.session";

export enum OidcClientEvent {
	BeforeSessionDestroyed,
	SessionDestroyed,
	SessionCreated,
}

export class OidcClient extends EventEmitter<OidcClientEvent> {
	private readonly options: IOidcClientOptions;
	private readonly sessionStore: SessionStore;
	private readonly redirectUri: string;
	private discovery: DiscoveryDocument | null = null;

	private refreshPromise: Promise<string | null> | null = null;

	constructor(options: IAppConfig) {
		super();

		this.options = Object.freeze(options.oidc);
		this.sessionStore = new SessionStore(SESSION_STORE_KEY);
		this.redirectUri = makeRedirectUri({
			scheme: options.scheme,
			path: "auth/callback/oidc",
		});
	}

	private async getDiscoveryDocument() {
		if (!this.discovery)
			this.discovery = await fetchDiscoveryAsync(this.options.issuer);

		return this.discovery;
	}

	public getRequestConfig() {
		return {
			clientId: this.options.clientId,
			scopes: this.options.scopes,
			redirectUri: this.redirectUri,
			usePKCE: true,
		};
	}

	public getExchangeConfig(code: string, verififer: string) {
		return {
			clientId: this.options.clientId,
			code: code,
			redirectUri: this.redirectUri,
			extraParams: {
				code_verifier: verififer,
			},
		};
	}

	// @ai/assisted(Claude Opus 5.5): Split "session rejected" (returns null, clears the session) from "server unreachable" (throws, session kept for offline use) and cached the profile.
	public async fetchUser(): Promise<IoidcUserInfo | null> {
		const token = await this.getToken();
		if (!token) {
			if (await this.sessionStore.get())
				throw new Error("OIDC server unreachable, token refresh failed");

			return null;
		}

		const endpoint = (await this.getDiscoveryDocument()).userInfoEndpoint;
		if (!endpoint) throw new Error("OIDC endpoint not discovered");

		const response = await axios
			.get(endpoint, {
				headers: {
					Authorization: `Bearer ${token}`,
				},
				timeout: 10_000,
			})
			.catch(async (e) => {
				if (isAxiosError(e) && e.response?.status === 401) {
					await this.sessionStore.clear();
					console.log("Authentication failed, session destroyed");

					return null;
				}

				throw e;
			});
		if (!response?.data) return null;

		const user: IoidcUserInfo = {
			id: response.data.sub,
			email: response.data.email || null,
			name: response.data.name || null,
		};

		const session = await this.sessionStore.get();
		if (session) await this.sessionStore.save({ ...session, user });

		return user;
	}

	// @ai/created(Claude Opus 5.5): Returns the profile saved by the last successful fetchUser, used while offline.
	public async getCachedUser(): Promise<IoidcUserInfo | null> {
		return (await this.sessionStore.get())?.user ?? null;
	}

	public async saveTokens(tokens: TokenResponse) {
		if (!tokens.refreshToken || !tokens.idToken || !tokens.expiresIn)
			throw new Error("Invalid OIDC token response");

		await this.sessionStore.save({
			accessToken: tokens.accessToken,
			refreshToken: tokens.refreshToken,
			idToken: tokens.idToken,
			expiresAt: String(
				Date.now() + tokens.expiresIn * 1000 - this.options.gracePeriod,
			),
			user: (await this.sessionStore.get())?.user,
		});
	}

	// @ai/assisted(Claude Opus 5.5): Replaced the refresh promise that never settled on failure with a shared refresh() call reset in finally.
	public async getToken(): Promise<string | null> {
		const session = await this.sessionStore.get();
		if (!session) return null;

		// Check if still valid
		if (Date.now() < Number(session.expiresAt)) return session.accessToken;

		// Refresh if not valid
		if (!session.refreshToken) return null;
		// Concurrent callers share one refresh
		this.refreshPromise ??= this.refresh(session.refreshToken).finally(() => {
			this.refreshPromise = null;
		});

		return await this.refreshPromise;
	}

	// @ai/created(Claude Opus 5.5): Refresh that always settles and clears the session only when Keycloak rejects the refresh token, not on network errors.
	private async refresh(refreshToken: string): Promise<string | null> {
		try {
			const freshTokens = await refreshAsync(
				{
					clientId: this.options.clientId,
					refreshToken,
				},
				await this.getDiscoveryDocument(),
			);
			await this.saveTokens(freshTokens);

			return freshTokens.accessToken;
		} catch (e) {
			// TokenError = the server answered with an OAuth error (e.g. invalid_grant), anything else = unreachable
			if (e instanceof TokenError) {
				await this.sessionStore.clear();
				console.log("Authentication failed, session destroyed");
			}

			return null;
		}
	}

	public async logout() {
		const session = await this.sessionStore.get();
		if (!session) return;

		await this.destroySession();
		await openAuthSessionAsync(
			`${(await this.getDiscoveryDocument()).endSessionEndpoint}?id_token_hint=${session.idToken}&post_logout_redirect_uri=${encodeURIComponent(this.redirectUri)}`,
			this.redirectUri,
		);
	}

	public async destroySession() {
		const session = await this.sessionStore.get();
		if (!session) return;

		this.emit(OidcClientEvent.BeforeSessionDestroyed);

		try {
			await revokeAsync(
				{
					clientId: this.options.clientId,
					token: session.refreshToken,
				},
				await this.getDiscoveryDocument(),
			);
		} catch (_) {}

		await this.sessionStore.clear();
		this.emit(OidcClientEvent.SessionDestroyed);
	}

	public async isLoggedIn(): Promise<boolean> {
		const user = await this.fetchUser();

		return !!user;
	}

	public emitSessionCreated() {
		this.emit(OidcClientEvent.SessionCreated);
	}
}
