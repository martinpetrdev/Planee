import { useReactiveRepository } from '@repo-shared/client-repos';
import { SegmentedList, SegmentedListItem, Text } from '@repo-shared/mobile-ui';
import { DateTime } from 'luxon';
import type { ComponentProps } from 'react';

import {
  IQuickNoteRepositoryItem,
  QuickNoteRepository,
} from '@/repositories/QuickNoteRepository.ts';
import { UpdateQuickNoteSheet } from '@/sheets/UpdateQuickNoteSheet.tsx';

export function QuickNoteList() {
  const repository = useReactiveRepository(QuickNoteRepository);

  // TODO: Add skeleton/spinner
  if (repository.isInitialLoading) return <Text>Loading...</Text>;

  return (
    <SegmentedList>
      {repository.data.map((quickNote) => (
        <QuickNoteItem key={quickNote.id} quickNote={quickNote} />
      ))}
    </SegmentedList>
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
