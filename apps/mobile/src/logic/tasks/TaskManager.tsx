import {
  CreateTask,
  CreateTaskSchema,
  SyncMutationType,
} from '@repo-shared/contracts';
import { useCallback } from 'react';

import { useSyncPendingMutationRepository } from '@/repositories/SyncPendingMutationRepository.ts';
import { useTaskRepository } from '@/repositories/TaskRepository.ts';
import { generateULID } from '@/utils/ulid.ts';

export function useTaskManager() {
  const taskRepository = useTaskRepository();
  const syncPendingMutationRepository = useSyncPendingMutationRepository();

  const createTask = useCallback(
    async (fields: CreateTask) => {
      const date = new Date();

      const validated = CreateTaskSchema.parse(fields);

      await taskRepository.transaction(async () => {
        const task = {
          id: generateULID(),
          title: validated.title,
          dueDate: validated.dueDate,
          expectedDurationSeconds: validated.expectedDurationSeconds,
          priority: validated.priority,
          completedAt: null,
          createdAt: date.toISOString(),
          updatedAt: date.toISOString(),
        };

        await taskRepository.insert(task);
        await syncPendingMutationRepository.enqueue(
          SyncMutationType.TaskCreate,
          task,
        );
      });
    },
    [taskRepository, syncPendingMutationRepository],
  );

  return {
    create: createTask,
  };
}
