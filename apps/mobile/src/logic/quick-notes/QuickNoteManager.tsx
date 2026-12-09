import { CreateQuickNote, CreateQuickNoteSchema } from '@repo-shared/contracts';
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

  return {
    create: createQuickNote,
  };
}
