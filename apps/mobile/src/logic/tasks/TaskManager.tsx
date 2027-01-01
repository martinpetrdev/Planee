import {
  CreateTask,
  CreateTaskSchema,
  SyncMutationType,
  UpdateTask,
  UpdateTaskSchema,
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

  const updateTask = useCallback(
    async (id: string, fields: UpdateTask) => {
      const date = new Date();

      const validated = UpdateTaskSchema.parse(fields);

      const existing = await taskRepository.findOne({
        where: {
          id,
        },
      });
      if (!existing) throw new Error('Task not found');

      await taskRepository.transaction(async () => {
        const task = {
          id: id,
          title: validated.title,
          dueDate: validated.dueDate,
          expectedDurationSeconds: validated.expectedDurationSeconds,
          priority: validated.priority,
          completedAt: existing.completedAt,
          createdAt: existing.createdAt,
          updatedAt: date.toISOString(),
        };

        await taskRepository.update(task);
        await syncPendingMutationRepository.enqueue(
          SyncMutationType.TaskUpdate,
          task,
        );
      });
    },
    [
      taskRepository.findOne,
      taskRepository.update,
      syncPendingMutationRepository,
      taskRepository.transaction,
    ],
  );

  const setTaskCompletion = useCallback(
    async (id: string, completed: boolean) => {
      const date = new Date();

      const existing = await taskRepository.findOne({
        where: {
          id,
        },
      });
      if (!existing) throw new Error('Task not found');

      await taskRepository.transaction(async () => {
        const task = {
          ...existing,
          id: id,
          completedAt: completed ? date.toISOString() : null,
          updatedAt: date.toISOString(),
        };

        await taskRepository.update(task);
        await syncPendingMutationRepository.enqueue(
          SyncMutationType.TaskUpdate,
          task,
        );
      });
    },
    [
      taskRepository.findOne,
      taskRepository.update,
      syncPendingMutationRepository,
      taskRepository.transaction,
    ],
  );

  const removeTask = useCallback(
    async (id: string) => {
      const existing = await taskRepository.findOne({
        where: {
          id,
        },
      });
      if (!existing) throw new Error('Task not found');

      await taskRepository.transaction(async () => {
        await taskRepository.remove(existing);
        await syncPendingMutationRepository.enqueue(
          SyncMutationType.TaskDelete,
          { id: existing.id },
        );
      });
    },
    [
      taskRepository.findOne,
      taskRepository.remove,
      syncPendingMutationRepository,
      taskRepository.transaction,
    ],
  );

  return {
    create: createTask,
    update: updateTask,
    setCompletion: setTaskCompletion,
    remove: removeTask,
  };
}
