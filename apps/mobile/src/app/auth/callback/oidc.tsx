import { useAuth } from '@repo-shared/mobile-auth';
import { ScreenShell } from '@repo-shared/mobile-ui';
import { Redirect } from 'expo-router';

export default function Screen() {
  const auth = useAuth();

  if (auth.isLoading) return <ScreenShell></ScreenShell>; // To prevent white flash

  return <Redirect href={'/'} />;
}
