import {
  CreateQuickNote,
  CreateQuickNoteSchema,
  UpdateQuickNote,
  UpdateQuickNoteSchema,
} from '@repo-shared/contracts';
import { getRandomBytes } from 'expo-crypto';
import { useCallback } from 'react';
import { ulid } from 'ulid';

import { useQuickNoteRepository } from '@/repositories/QuickNoteRepository.ts';

// @ai/created(Claude Opus 5.5): Supplied ulid with an expo-crypto PRNG because React Native has no crypto.getRandomValues.
const prng = () => getRandomBytes(1)[0] / 256;

export function useQuickNoteManager() {
  const quickNoteRepository = useQuickNoteRepository();

  const createQuickNote = useCallback(
    async (fields: CreateQuickNote) => {
      const date = new Date();

      const validated = CreateQuickNoteSchema.parse(fields);

      await quickNoteRepository.insert({
        id: ulid(date.getTime(), prng),
        text: validated.text,
        createdAt: date.toISOString(),
        updatedAt: date.toISOString(),
      });
    },
    [quickNoteRepository],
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

      await quickNoteRepository.update({
        id: id,
        text: validated.text,
        createdAt: existing.createdAt,
        updatedAt: date.toISOString(),
      });
    },
    [quickNoteRepository.findOne, quickNoteRepository.update],
  );

  const removeQuickNote = useCallback(
    async (id: string) => {
      const existing = await quickNoteRepository.findOne({
        where: {
          id,
        },
      });
      if (!existing) throw new Error('Quick note not found');

      await quickNoteRepository.remove(existing);
    },
    [quickNoteRepository.findOne, quickNoteRepository.remove],
  );

  return {
    create: createQuickNote,
    update: updateQuickNote,
    remove: removeQuickNote,
  };
}
