import { useReactiveRepository } from '@repo-shared/client-repos';
import {
  Button,
  FlexContainer,
  getSegmentShape,
  IconBadge,
  IconWrapper,
  LazyList,
  SegmentedListItem,
  Text,
  useColorTheme,
} from '@repo-shared/mobile-ui';
import { IconPencilFilled, IconPlus } from '@tabler/icons-react-native';
import { DateTime } from 'luxon';
import { type ComponentProps, useCallback } from 'react';

import {
  IQuickNoteRepositoryItem,
  QuickNoteRepository,
} from '@/repositories/QuickNoteRepository.ts';
import { NewQuickNoteSheet } from '@/sheets/NewQuickNoteSheet.tsx';
import { UpdateQuickNoteSheet } from '@/sheets/UpdateQuickNoteSheet.tsx';

// @ai/assisted(Claude Opus 5.5): Kept the new-note sheet mounted above the empty/list switch and made the list scrollable with LazyList.
export function QuickNoteList() {
  const repository = useReactiveRepository(QuickNoteRepository);
  const count = repository.data.length;

  const renderItem = useCallback(
    (quickNote: IQuickNoteRepositoryItem, index: number) => (
      <QuickNoteItem
        quickNote={quickNote}
        shape={getSegmentShape(index, count)}
      />
    ),
    [count],
  );

  // TODO: Add skeleton/spinner
  if (repository.isInitialLoading) return <Text>Loading...</Text>;

  return (
    <NewQuickNoteSheet
      trigger={(openSheet) =>
        repository.data.length === 0 ? (
          <QuickNoteEmptyState onCreate={openSheet} />
        ) : (
          <LazyList
            data={repository.data}
            keyExtractor={getQuickNoteKey}
            renderItem={renderItem}
            gap={2}
            cornerRadius={16}
            fadeBottom
          />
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

function getQuickNoteKey(quickNote: IQuickNoteRepositoryItem) {
  return quickNote.id;
}

interface IQuickNoteItemProps {
  quickNote: IQuickNoteRepositoryItem;
  shape?: ComponentProps<typeof SegmentedListItem>['shape'];
}

// @ai/assisted(Claude Opus 5.5): Forwarded the segment shape from the list so inner items get the smaller corner radius.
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

// @ai/created(Claude Opus 5.5): Formats the creation time, with the date when not from today. Same-day check uses hasSame, as diffNow() is in milliseconds and its .days was always 0.
function getFormattedCreationTime(quickNote: IQuickNoteRepositoryItem) {
  const instance = DateTime.fromJSDate(new Date(quickNote.createdAt));

  if (instance.hasSame(DateTime.now(), 'day'))
    return instance.toFormat('HH:mm');

  return instance.toFormat('dd. MM. yyyy - HH:mm');
}
