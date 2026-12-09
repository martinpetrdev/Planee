import { FlexContainer, Text } from '@repo-shared/mobile-ui';

import { ScreenLayout } from '@/components/ScreenLayout.tsx';

export default function Screen() {
  return (
    <ScreenLayout title={'Quick notes'} gradient isSubscreen>
      <FlexContainer direction={'column'} padding={16} gap={16}>
        <Text>Quick notes</Text>
      </FlexContainer>
    </ScreenLayout>
  );
}
