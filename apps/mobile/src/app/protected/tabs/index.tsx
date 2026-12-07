import { Text } from '@repo-shared/mobile-ui';

import { ScreenLayout } from '@/components/ScreenLayout.tsx';

export default function Screen() {
  return (
    <ScreenLayout title={'Planee'} gradient>
      <Text>Home</Text>
    </ScreenLayout>
  );
}
