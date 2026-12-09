import { FlexContainer, Text } from '@repo-shared/mobile-ui';

import { UnprocessedQuickNotesCard } from '@/components/quick-notes/UnprocessedQuickNotesCard.tsx';
import { ScreenLayout } from '@/components/ScreenLayout.tsx';

export default function Screen() {
  return (
    <ScreenLayout title={'Tasks'} gradient>
      <FlexContainer direction={'column'} padding={16} paddingTop={8} gap={16}>
        <UnprocessedQuickNotesCard />
        <Text>Tasks</Text>
      </FlexContainer>
    </ScreenLayout>
  );
}
