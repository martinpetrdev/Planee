import { FlexContainer } from '@repo-shared/mobile-ui';

import { ScreenLayout } from '@/components/ScreenLayout.tsx';
import { TaskList } from '@/components/tasks/TaskList.tsx';

export default function Screen() {
  return (
    <ScreenLayout title={'Completed tasks'} gradient isSubscreen>
      <FlexContainer direction={'column'} padding={16} paddingTop={8}>
        <TaskList typeFilter="completed" sorting={'desc'} />
      </FlexContainer>
    </ScreenLayout>
  );
}
