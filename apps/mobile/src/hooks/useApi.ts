import { getApi } from '@repo-shared/api-client';
import { useAuth } from '@repo-shared/mobile-auth';
import { useMemo } from 'react';

import { API_BASE_URL } from '@/configuration.ts';

// @ai/assisted(Claude Opus 5.5): Memoized on the stable OIDC client instead of the auth context value, which changes on every auth render.
export function useApi() {
  const { $oidcClient } = useAuth();

  return useMemo(
    () => getApi(API_BASE_URL, async () => await $oidcClient.getToken()),
    [$oidcClient],
  );
}
