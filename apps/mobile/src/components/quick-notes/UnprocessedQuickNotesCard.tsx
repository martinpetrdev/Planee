import { useReactiveRepository } from '@repo-shared/client-repos';
import {
  SegmentedListItem,
  Text,
  useColorTheme,
  VisibilityTransition,
} from '@repo-shared/mobile-ui';
import { IconChevronRight, IconInbox } from '@tabler/icons-react-native';
import { router } from 'expo-router';

import { QuickNoteRepository } from '@/repositories/QuickNoteRepository.ts';

export function UnprocessedQuickNotesCard() {
  const colorTheme = useColorTheme();

  const repository = useReactiveRepository(QuickNoteRepository, {
    lookup: {
      where: {},
      limit: 25,
    },
  });

  // TODO: Add skeleton
  if (repository.isInitialLoading) return <Text>Loading...</Text>;

  // TODO: Fix icons canceling click
  return (
    <VisibilityTransition isVisible={repository.data.length > 0}>
      <SegmentedListItem
        title={`${repository.data.length} unprocessed notes`}
        description={'Turn them into tasks'}
        onClick={() => router.push('/protected/quick-notes')}
        leading={<IconInbox color={colorTheme.primary} />}
        trailing={<IconChevronRight color={colorTheme.primary} />}
        containerColor={colorTheme.secondaryContainer}
      />
    </VisibilityTransition>
  );
}
