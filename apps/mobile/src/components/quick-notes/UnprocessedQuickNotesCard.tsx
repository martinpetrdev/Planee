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

interface IUnprocessedQuickNotesCardProps {
  /** Space below the card, collapses together with the card when it is hidden */
  spacingAfter?: number;
}

// @ai/assisted(Claude Opus 5.5): Added spacingAfter so the gap below the card disappears with it instead of coming from the parent's gap.
export function UnprocessedQuickNotesCard(
  props: IUnprocessedQuickNotesCardProps,
) {
  const colorTheme = useColorTheme();

  const repository = useReactiveRepository(QuickNoteRepository);

  // TODO: Add skeleton
  if (repository.isInitialLoading) return <Text>Loading...</Text>;

  // TODO: Fix icons canceling click
  return (
    <VisibilityTransition
      isVisible={repository.data.length > 0}
      paddingBottom={props.spacingAfter}
    >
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
