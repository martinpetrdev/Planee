import {
  CreateQuickNote,
  CreateQuickNoteSchema,
  SyncMutationType,
  UpdateQuickNote,
  UpdateQuickNoteSchema,
} from '@repo-shared/contracts';
import { useCallback } from 'react';

import { useQuickNoteRepository } from '@/repositories/QuickNoteRepository.ts';
import { useSyncPendingMutationRepository } from '@/repositories/SyncPendingMutationRepository.ts';
import { generateULID } from '@/utils/ulid.ts';

export function useQuickNoteManager() {
  const quickNoteRepository = useQuickNoteRepository();
  const syncPendingMutationRepository = useSyncPendingMutationRepository();

  const createQuickNote = useCallback(
    async (fields: CreateQuickNote) => {
      const date = new Date();

      const validated = CreateQuickNoteSchema.parse(fields);

      await quickNoteRepository.transaction(async () => {
        const quickNote = {
          id: generateULID(),
          text: validated.text,
          createdAt: date.toISOString(),
          updatedAt: date.toISOString(),
        };

        await quickNoteRepository.insert(quickNote);
        await syncPendingMutationRepository.enqueue(
          SyncMutationType.QuickNoteCreate,
          quickNote,
        );
      });
    },
    [quickNoteRepository, syncPendingMutationRepository],
  );

  const updateQuickNote = useCallback(
    async (id: string, fields: UpdateQuickNote) => {
      const date = new Date();

      const validated = UpdateQuickNoteSchema.parse(fields);

      const existing = await quickNoteRepository.findOne({
        where: {
          id,
        },
      });
      if (!existing) throw new Error('Quick note not found');

      await quickNoteRepository.transaction(async () => {
        const quickNote = {
          id: id,
          text: validated.text,
          createdAt: existing.createdAt,
          updatedAt: date.toISOString(),
        };

        await quickNoteRepository.update(quickNote);
        await syncPendingMutationRepository.enqueue(
          SyncMutationType.QuickNoteUpdate,
          quickNote,
        );
      });
    },
    [
      quickNoteRepository.findOne,
      quickNoteRepository.update,
      syncPendingMutationRepository,
      quickNoteRepository.transaction,
    ],
  );

  const removeQuickNote = useCallback(
    async (id: string) => {
      const existing = await quickNoteRepository.findOne({
        where: {
          id,
        },
      });
      if (!existing) throw new Error('Quick note not found');

      await quickNoteRepository.transaction(async () => {
        await quickNoteRepository.remove(existing);
        await syncPendingMutationRepository.enqueue(
          SyncMutationType.QuickNoteDelete,
          { id: existing.id },
        );
      });
    },
    [
      quickNoteRepository.findOne,
      quickNoteRepository.remove,
      syncPendingMutationRepository,
      quickNoteRepository.transaction,
    ],
  );

  return {
    create: createQuickNote,
    update: updateQuickNote,
    remove: removeQuickNote,
  };
}
