import {
  QuickNoteResponseSchema,
  SyncEntityType, TaskResponseSchema,
} from '@repo-shared/contracts';

import { QuickNoteRepository } from '@/repositories/QuickNoteRepository.ts';
import {TaskRepository} from "@/repositories/TaskRepository.ts";

export interface IPatchApplier {
  upsert(body: unknown): Promise<void>;
  remove(id: string): Promise<void>;
}

export function createPatchAppliers(repos: {
  quickNote: QuickNoteRepository;
  task: TaskRepository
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
    [SyncEntityType.Task]: {
      async upsert(body: any) {
        const task = TaskResponseSchema.parse({
          ...body,
          dueDate: new Date(body.dueDate),
          completedAt: body.completedAt === null ? null : new Date(body.completedAt),
          createdAt: new Date(body.createdAt),
          updatedAt: new Date(body.updatedAt)
        })
        await repos.task.upsert(task);
      },
      async remove(id: string): Promise<void> {
        await repos.task.removeById(id);
      }
    }
  };
}
