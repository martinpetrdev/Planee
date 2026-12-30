import {
  DropdownMenu,
  FloatingActionButton,
  IconWrapper,
  useColorTheme,
} from '@repo-shared/mobile-ui';
import {
  IconCalendarEvent,
  IconCheck,
  IconNote,
  IconPlus,
} from '@tabler/icons-react-native';

import { NewQuickNoteSheet } from '@/sheets/NewQuickNoteSheet.tsx';
import { NewTaskSheet } from '@/sheets/NewTaskSheet.tsx';

export function CreateFAB() {
  const colorTheme = useColorTheme();

  return (
    <NewQuickNoteSheet
      trigger={(openNewQuickNoteSheet) => (
        <NewTaskSheet
          trigger={(openNewTaskSheet) => (
            <DropdownMenu
              align={'bottomEnd'}
              offsetX={-16}
              items={[
                {
                  label: 'Quick note',
                  icon: (
                    <IconWrapper
                      icon={IconNote}
                      color={colorTheme.primary}
                      size={24}
                    />
                  ),
                  onPress: () => openNewQuickNoteSheet(),
                },
                {
                  label: 'Task',
                  icon: (
                    <IconWrapper
                      icon={IconCheck}
                      color={colorTheme.primary}
                      size={24}
                    />
                  ),
                  onPress: () => openNewTaskSheet(),
                },
                {
                  label: 'Event',
                  icon: (
                    <IconWrapper
                      icon={IconCalendarEvent}
                      color={colorTheme.primary}
                      size={24}
                    />
                  ),
                  onPress: () => {},
                },
              ]}
              trigger={(expand) => (
                <FloatingActionButton
                  onPress={expand}
                  icon={
                    <IconWrapper
                      icon={IconPlus}
                      color={colorTheme.primary}
                      size={24}
                    />
                  }
                />
              )}
            />
          )}
        />
      )}
    />
  );
}
