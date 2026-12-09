import {
  DropdownMenu,
  FloatingActionButton,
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
              icon: <IconNote color={colorTheme.primary} />,
              onPress: () => openNewQuickNoteSheet(),
            },
            {
              label: 'Task',
              icon: <IconCheck color={colorTheme.primary} />,
              onPress: () => {},
            },
            {
              label: 'Event',
              icon: <IconCalendarEvent color={colorTheme.primary} />,
              onPress: () => {},
            },
          ]}
          trigger={(expand) => (
            <FloatingActionButton
              onPress={expand}
              icon={<IconPlus color={colorTheme.primary} />}
            />
          )}
        />
      )}
    />
  );
}
