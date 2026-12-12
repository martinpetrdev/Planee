import { useAuth } from '@repo-shared/mobile-auth';
import { ExperimentalStack, Redirect } from 'expo-router';

// @ai/assisted(Claude Opus 5.5): Added the redirect to /auth that replaced the root Stack.Protected guard.
export default function Layout() {
  const auth = useAuth();

  if (!auth.isLoading && !auth.isAuthenticated)
    return <Redirect href="/auth" />;

  return (
    <ExperimentalStack
      screenOptions={{
        headerShown: false,
      }}
    ></ExperimentalStack>
  );
}
