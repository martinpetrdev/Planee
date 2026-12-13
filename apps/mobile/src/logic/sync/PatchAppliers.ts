import {
  QuickNoteResponseSchema,
  SyncEntityType,
} from '@repo-shared/contracts';

import { QuickNoteRepository } from '@/repositories/QuickNoteRepository.ts';

export interface IPatchApplier {
  upsert(body: unknown): Promise<void>;
  remove(id: string): Promise<void>;
}

export function createPatchAppliers(repos: {
  quickNote: QuickNoteRepository;
}): Record<SyncEntityType, IPatchApplier> {
  return {
    [SyncEntityType.QuickNote]: {
      async upsert(body: any) {
        const note = QuickNoteResponseSchema.parse({
          ...body,
          createdAt: new Date(body.createdAt),
          updatedAt: new Date(body.updatedAt),
        });
        await repos.quickNote.upsert(note);
      },
      async remove(id: string): Promise<void> {
        await repos.quickNote.removeById(id);
      },
    },
  };
}
