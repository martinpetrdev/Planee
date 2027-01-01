import {
  FlexContainer,
  IconWrapper,
  useColorTheme,
} from '@repo-shared/mobile-ui';
import { IconCheck } from '@tabler/icons-react-native';
import { router } from 'expo-router';

import { UnprocessedQuickNotesCard } from '@/components/quick-notes/UnprocessedQuickNotesCard.tsx';
import { ScreenLayout } from '@/components/ScreenLayout.tsx';
import { TaskList } from '@/components/tasks/TaskList.tsx';

export default function Screen() {
  const colorTheme = useColorTheme();

  return (
    <ScreenLayout
      title={'Tasks'}
      gradient
      trailingActions={[
        {
          icon: (
            <IconWrapper
              icon={IconCheck}
              color={colorTheme.primary}
              size={28}
            />
          ),
          onClick: () => router.push('/protected/completed-tasks'),
        },
      ]}
    >
      <FlexContainer direction={'column'} padding={16} paddingTop={8}>
        <UnprocessedQuickNotesCard spacingAfter={16} />
        <TaskList typeFilter="upcoming" sorting={'asc'} />
      </FlexContainer>
    </ScreenLayout>
  );
}
