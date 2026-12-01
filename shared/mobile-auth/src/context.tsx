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

	const fetchInfo = useCallback(async () => {
		if (fetchingInfo.current || !discovery) return;
		fetchingInfo.current = true;

		const userInfo = await oidcClient.fetchUser();
		if (!userInfo) {
			setIsAuthenticated(false);
			setUserInfo(null);
		} else {
			setIsAuthenticated(true);
			setUserInfo(userInfo);
		}

		setIsLoading(false);
		fetchingInfo.current = false;
	}, [discovery, oidcClient]);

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
		if (fetchingInfo.current || !discovery || isExchangePending) return;

		void fetchInfo();
	}, [discovery, isExchangePending, fetchInfo]);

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
