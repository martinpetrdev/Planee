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

export function CreateFAB() {
  const colorTheme = useColorTheme();

  return (
    <DropdownMenu
      align={'bottomEnd'}
      offsetX={-24}
      items={[
        {
          label: 'Quick note',
          icon: <IconNote color={colorTheme.primary} />,
          onPress: () => {},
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
  );
}
