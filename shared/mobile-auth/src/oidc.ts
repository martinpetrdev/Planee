import { EventEmitter } from "@repo-shared/mobile-utils";
import axios from "axios";
import {
	type DiscoveryDocument,
	fetchDiscoveryAsync,
	makeRedirectUri,
	refreshAsync,
	revokeAsync,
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

	public async fetchUser(): Promise<IoidcUserInfo | null> {
		const endpoint = (await this.getDiscoveryDocument()).userInfoEndpoint;
		if (!endpoint) throw new Error("OIDC endpoint not discovered");

		const response = await axios
			.get(endpoint, {
				headers: {
					Authorization: `Bearer ${await this.getToken()}`,
				},
			})
			.catch((_) => {
				return null;
			});
		if (!response?.data) return null;

		return {
			id: response.data.sub,
			email: response.data.email || null,
			name: response.data.name || null,
		};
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
		});
	}

	public async getToken(): Promise<string | null> {
		const session = await this.sessionStore.get();
		if (!session) return null;

		// Check if still valid
		if (Date.now() < Number(session.expiresAt)) return session.accessToken;

		// Refresh if not valid
		if (!session.refreshToken) return null;
		if (this.refreshPromise) return await this.refreshPromise; // Wait for result if already refreshing

		// biome-ignore lint/suspicious/noAsyncPromiseExecutor: This is fine
		this.refreshPromise = new Promise(async (resolve) => {
			const freshTokens = await refreshAsync(
				{
					clientId: this.options.clientId,
					refreshToken: session.refreshToken,
				},
				await this.getDiscoveryDocument(),
			).catch(() => null);
			if (!freshTokens) {
				// Failed, clear the session and resolve with null
				await this.sessionStore.clear();
				return null;
			}

			await this.saveTokens(freshTokens);

			resolve(freshTokens.accessToken ?? null);
			this.refreshPromise = null;
		});

		return await this.refreshPromise;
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
