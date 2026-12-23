import { FlexContainer } from '@repo-shared/mobile-ui';

import { QuickNoteList } from '@/components/quick-notes/QuickNoteList.tsx';
import { ScreenLayout } from '@/components/ScreenLayout.tsx';

export default function Screen() {
  return (
    <ScreenLayout title={'Quick notes'} gradient isSubscreen>
      <FlexContainer
        direction={'column'}
        padding={16}
        paddingTop={8}
        gap={16}
        containerFill={'both'}
      >
        <QuickNoteList />
      </FlexContainer>
    </ScreenLayout>
  );
}
