import { useAuth } from '@repo-shared/mobile-auth';
import { ScreenShell } from '@repo-shared/mobile-ui';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';

export default function Screen() {
  const auth = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (auth.isLoading) return;

    if (auth.isAuthenticated) router.replace('/protected');
    else router.replace('/onboarding');
  }, [auth, router]);

  return <ScreenShell></ScreenShell>; // Return ScreenShell to prevent white flash
}
