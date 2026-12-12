import { getApi } from '@repo-shared/api-client';
import { useAuth } from '@repo-shared/mobile-auth';
import { useMemo } from 'react';

import { API_BASE_URL } from '@/configuration.ts';

export function useApi() {
  const auth = useAuth();

  return useMemo(
    () => getApi(API_BASE_URL, async () => await auth.$oidcClient.getToken()),
    [auth],
  );
}
