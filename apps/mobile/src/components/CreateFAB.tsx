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

export function CreateFAB() {
  const colorTheme = useColorTheme();

  return (
    <NewQuickNoteSheet
      trigger={(openNewQuickNoteSheet) => (
        <DropdownMenu
          align={'bottomEnd'}
          offsetX={-24}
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
              onPress: () => {},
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
  );
}
