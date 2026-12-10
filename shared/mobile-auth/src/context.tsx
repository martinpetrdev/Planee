import {
	exchangeCodeAsync,
	useAuthRequest,
	useAutoDiscovery,
} from "expo-auth-session";
import { maybeCompleteAuthSession } from "expo-web-browser";
import {
	createContext,
	type PropsWithChildren,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { AppState } from "react-native";
import { type IoidcUserInfo, OidcClient } from "./oidc.ts";

interface IAuthContextValue {
	isLoading: boolean;
	isAuthenticated: boolean;
	userInfo: IoidcUserInfo | null;
	promptLogin: (idpHint?: string) => Promise<void>;
	logout: () => Promise<void>;
	$oidcClient: OidcClient;
}

const AuthContext = createContext<IAuthContextValue | null>(null);

maybeCompleteAuthSession();

interface IAuthProviderProps extends PropsWithChildren {
	issuer: string;
	clientId: string;
	scopes: string[];
	appScheme: string;
	onError: () => void;
}

export function AuthProvider(props: IAuthProviderProps) {
	const [isLoading, setIsLoading] = useState(true);
	const [isAuthenticated, setIsAuthenticated] = useState(false);
	const [userInfo, setUserInfo] = useState<IoidcUserInfo | null>(null);

	const fetchingInfo = useRef(false);
	const exchangedCode = useRef<string | null>(null);
	const oidcClient: OidcClient = useMemo(
		() =>
			new OidcClient({
				oidc: {
					issuer: props.issuer,
					clientId: props.clientId,
					scopes: props.scopes,
					gracePeriod: 30_000,
				},
				scheme: props.appScheme,
			}),
		[props],
	);

	const discovery = useAutoDiscovery(props.issuer);
	const [request, response, promptAsync] = useAuthRequest(
		oidcClient.getRequestConfig(),
		discovery,
	);

	const promptLogin = useCallback(
		async (idpHint?: string) => {
			setIsLoading(true);

			// @ai/created(Claude Opus 5.5): Appended kc_idp_hint to the auth URL so Keycloak skips its login page and opens the chosen identity provider directly.
			const url =
				idpHint && request?.url
					? `${request.url}&kc_idp_hint=${encodeURIComponent(idpHint)}`
					: undefined;

			const result = await promptAsync({ url: url! });
			if (result.type !== "success") setIsLoading(false);
			if (result.type === "error") props.onError();
		},
		[props, request, promptAsync],
	);

	// @ai/assisted(Claude Opus 5.5): Signs in from the cached profile first, then validates online; an unreachable server keeps the cached user, a rejected session logs out.
	const fetchInfo = useCallback(async () => {
		if (fetchingInfo.current) return;
		fetchingInfo.current = true;

		const cachedUser = await oidcClient.getCachedUser();
		if (cachedUser) {
			setIsAuthenticated(true);
			setUserInfo(cachedUser);
			setIsLoading(false);
		}

		const userInfo = await oidcClient
			.fetchUser()
			.catch(() => oidcClient.getCachedUser());
		setIsAuthenticated(!!userInfo);
		setUserInfo(userInfo);

		setIsLoading(false);
		fetchingInfo.current = false;
	}, [oidcClient]);

	// @ai/created(Claude Opus 5.5): Re-validates the session whenever the app returns to the foreground, so an expired session is noticed once back online.
	useEffect(() => {
		// Signed-in only, so it doesn't race the code exchange when the login browser closes
		if (!isAuthenticated) return;

		const subscription = AppState.addEventListener("change", (state) => {
			if (state === "active") void fetchInfo();
		});

		return () => subscription.remove();
	}, [isAuthenticated, fetchInfo]);

	const invalidateAndRefetch = useCallback(async () => {
		// Invalidate current state and refetch the user
		setIsAuthenticated(false);
		setIsLoading(true);
		setUserInfo(null);

		await fetchInfo();
	}, [fetchInfo]);

	const exchange = useCallback(async () => {
		if (response?.type !== "success" || !request || !discovery) return;

		// Codes are single use, this prevents re-use
		const code = response.params.code;
		if (exchangedCode.current === code) return;
		exchangedCode.current = code ?? null;

		try {
			const tokens = await exchangeCodeAsync(
				oidcClient.getExchangeConfig(code ?? "", request.codeVerifier ?? ""),
				discovery,
			);

			await oidcClient.saveTokens(tokens);
			oidcClient.emitSessionCreated();
			await invalidateAndRefetch();
		} catch (_error) {
			props.onError();
			await invalidateAndRefetch();
		}
	}, [
		response,
		request,
		discovery,
		invalidateAndRefetch,
		props.onError,
		oidcClient,
	]);

	const logout = useCallback(async () => {
		await oidcClient.logout();
		await invalidateAndRefetch();
	}, [invalidateAndRefetch, oidcClient]);

	// Check if this is a callback
	const isExchangePending =
		response?.type === "success" &&
		exchangedCode.current !== response.params.code;

	useEffect(() => {
		if (!isExchangePending) return;

		setIsLoading(true);
		void exchange();
	}, [isExchangePending, exchange]);

	useEffect(() => {
		if (fetchingInfo.current || isExchangePending) return;

		void fetchInfo();
	}, [isExchangePending, fetchInfo]);

	return (
		<AuthContext.Provider
			value={{
				isLoading,
				isAuthenticated,
				userInfo,
				promptLogin,
				logout,
				$oidcClient: oidcClient,
			}}
		>
			{props.children}
		</AuthContext.Provider>
	);
}

export function useAuth() {
	const ctx = useContext(AuthContext);
	if (!ctx) throw new Error("useAuth must be used within a AuthProvider");

	return ctx;
}
