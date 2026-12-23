import { AuthProvider } from '@repo-shared/mobile-auth';
import { Providers } from '@repo-shared/mobile-utils';
import { Slot } from 'expo-router';

import {
  AUTHENTICATION_OIDC_CLIENT_ID,
  AUTHENTICATION_OIDC_ISSUER,
  AUTHENTICATION_OIDC_SCOPES,
  MOBILE_SCHEME,
} from '@/configuration.ts';
import { QueryClientProvider } from '@/providers/QueryClientProvider.tsx';
import { RepositoriesProvider } from '@/providers/RepositoriesProvider.tsx';

// @ai/assisted(Claude Opus 5.5): Replaced the root Stack with a Slot so the nested ExperimentalStack gets Android predictive back; auth guards moved into the auth and protected routes.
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
        <Providers providers={[RepositoriesProvider]}>
          <Slot />
        </Providers>
      </AuthProvider>
    </Providers>
  );
}
