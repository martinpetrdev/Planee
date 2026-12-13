import { useAuth } from '@repo-shared/mobile-auth';
import { Providers } from '@repo-shared/mobile-utils';
import { ExperimentalStack, Redirect } from 'expo-router';

import { ServerEventsProvider } from '@/providers/ServerEventsProvider.tsx';
import { SyncEngineProvider } from '@/providers/SyncEngineProvider.tsx';

// @ai/assisted(Claude Opus 5.5): Added the redirect to /auth that replaced the root Stack.Protected guard.
export default function Layout() {
  const auth = useAuth();

  if (!auth.isLoading && !auth.isAuthenticated)
    return <Redirect href="/auth" />;

  return (
    <Providers providers={[ServerEventsProvider, SyncEngineProvider]}>
      <ExperimentalStack
        screenOptions={{
          headerShown: false,
        }}
      ></ExperimentalStack>
    </Providers>
  );
}
