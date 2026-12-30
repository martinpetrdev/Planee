import { FlexContainer } from '@repo-shared/mobile-ui';

import { UnprocessedQuickNotesCard } from '@/components/quick-notes/UnprocessedQuickNotesCard.tsx';
import { ScreenLayout } from '@/components/ScreenLayout.tsx';
import { TaskList } from '@/components/tasks/TaskList.tsx';

export default function Screen() {
  return (
    <ScreenLayout title={'Tasks'} gradient>
      <FlexContainer direction={'column'} padding={16} paddingTop={8}>
        <UnprocessedQuickNotesCard spacingAfter={16} />
        <TaskList />
      </FlexContainer>
    </ScreenLayout>
  );
}
