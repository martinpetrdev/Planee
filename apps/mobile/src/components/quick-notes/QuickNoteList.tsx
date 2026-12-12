import { useReactiveRepository } from '@repo-shared/client-repos';
import {
  Button,
  FlexContainer,
  IconBadge,
  IconWrapper,
  SegmentedList,
  SegmentedListItem,
  Text,
  useColorTheme,
} from '@repo-shared/mobile-ui';
import { IconPencilFilled, IconPlus } from '@tabler/icons-react-native';
import { DateTime } from 'luxon';
import type { ComponentProps } from 'react';

import {
  IQuickNoteRepositoryItem,
  QuickNoteRepository,
} from '@/repositories/QuickNoteRepository.ts';
import { NewQuickNoteSheet } from '@/sheets/NewQuickNoteSheet.tsx';
import { UpdateQuickNoteSheet } from '@/sheets/UpdateQuickNoteSheet.tsx';

// @ai/assisted(Claude Opus 5.5): Kept the new-note sheet mounted above the empty/list switch so creating the first note does not unmount it mid-close.
export function QuickNoteList() {
  const repository = useReactiveRepository(QuickNoteRepository);

  // TODO: Add skeleton/spinner
  if (repository.isInitialLoading) return <Text>Loading...</Text>;

  return (
    <NewQuickNoteSheet
      trigger={(openSheet) =>
        repository.data.length === 0 ? (
          <QuickNoteEmptyState onCreate={openSheet} />
        ) : (
          <SegmentedList>
            {repository.data.map((quickNote) => (
              <QuickNoteItem key={quickNote.id} quickNote={quickNote} />
            ))}
          </SegmentedList>
        )
      }
    />
  );
}

// @ai/assisted(Claude Opus 5.5): Restyled the empty state as a Material cookie-shaped icon badge, display title and a create button, centered in the remaining screen space.
function QuickNoteEmptyState(props: { onCreate: () => void }) {
  const colorTheme = useColorTheme();

  return (
    <FlexContainer
      direction={'column'}
      alignmentX={'center'}
      alignmentY={'center'}
      containerFill={'both'}
    >
      <FlexContainer direction={'column'} alignmentX={'center'} gap={24}>
        <IconBadge icon={IconPencilFilled} />
        <Text typography={'headlineSmall'} secondaryFont>
          No quick notes yet
        </Text>
        <Button onPress={props.onCreate}>
          <FlexContainer direction={'row'} alignmentY={'center'} gap={8}>
            <IconWrapper
              icon={IconPlus}
              color={colorTheme.onPrimary}
              size={18}
            />
            <Text>New quick note</Text>
          </FlexContainer>
        </Button>
      </FlexContainer>
    </FlexContainer>
  );
}

interface IQuickNoteItemProps {
  quickNote: IQuickNoteRepositoryItem;
  // Injected by SegmentedList
  shape?: ComponentProps<typeof SegmentedListItem>['shape'];
}

// @ai/assisted(Claude Opus 5.5): Forwarded the shape injected by SegmentedList so inner items get the smaller corner radius.
function QuickNoteItem(props: IQuickNoteItemProps) {
  return (
    <UpdateQuickNoteSheet
      quickNote={props.quickNote}
      trigger={(openSheet) => (
        <SegmentedListItem
          shape={props.shape}
          title={props.quickNote.text}
          description={getFormattedCreationTime(props.quickNote)}
          onClick={() => openSheet()}
        />
      )}
    />
  );
}

function getFormattedCreationTime(quickNote: IQuickNoteRepositoryItem) {
  const instance = DateTime.fromJSDate(new Date(quickNote.createdAt));

  // Check if same day
  if (instance.diffNow().days === 0) return instance.toFormat('HH:mm');

  return instance.toFormat('dd. MM. yyyy - HH:mm');
}
