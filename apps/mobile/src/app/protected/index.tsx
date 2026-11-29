import { useAuth } from '@repo-shared/mobile-auth';
import { Button, ScreenShell, Text } from '@repo-shared/mobile-ui';

export default function Screen() {
  const auth = useAuth();

  return (
    <ScreenShell>
      <Button onPress={() => auth.logout()}>
        <Text>Logout</Text>
      </Button>
    </ScreenShell>
  );
}
