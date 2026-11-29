import { AuthProvider, useAuth } from '@repo-shared/mobile-auth';
import { useColorTheme } from '@repo-shared/mobile-ui';
import { Providers } from '@repo-shared/mobile-utils';
import { Stack } from 'expo-router';

import {
  AUTHENTICATION_OIDC_CLIENT_ID,
  AUTHENTICATION_OIDC_ISSUER,
  AUTHENTICATION_OIDC_SCOPES,
  MOBILE_SCHEME,
} from '@/configuration.ts';
import { QueryClientProvider } from '@/providers/QueryClientProvider.tsx';

// @ai/assisted(Claude Opus 5.5): Kept the Stack mounted during auth loading and gave screens the theme background to stop the white flash on login and logout.
function RootNavigator() {
  const auth = useAuth();
  const theme = useColorTheme();

  return (
    <Stack
      screenOptions={{
        animation: 'none',
        headerShown: false,
        contentStyle: { backgroundColor: theme.background },
      }}
    >
      <Stack.Protected guard={auth.isAuthenticated}>
        <Stack.Screen name="protected" />
      </Stack.Protected>

      <Stack.Protected guard={!auth.isAuthenticated}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
    </Stack>
  );
}

export default function Layout() {
  return (
    <Providers providers={[QueryClientProvider]}>
      <AuthProvider
        clientId={AUTHENTICATION_OIDC_CLIENT_ID}
        issuer={AUTHENTICATION_OIDC_ISSUER}
        scopes={AUTHENTICATION_OIDC_SCOPES}
        appScheme={MOBILE_SCHEME}
        onError={() => {
          throw new Error('Failed to authenticate');
        }}
      >
        <RootNavigator />
      </AuthProvider>
    </Providers>
  );
}
