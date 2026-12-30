import {defineTable, FieldType, RepositoryPort, useRepositoryManager,} from '@repo-shared/client-repos';

import {SharedSqliteLocalStorage} from '@/SqliteRepositoryLocalStorage.ts';

// @ai/assisted(Claude Opus 5.6): Pointed the table definition at Task instead of QuickNote.
const taskTable = defineTable('Task', {
  id: {
    type: FieldType.Text,
    isPrimaryKey: true,
  },
  title: {
    type: FieldType.Text,
  },
  expectedDurationSeconds: {
    type: FieldType.Integer
  },
  dueDate: {
    type: FieldType.Date
  },
  priority: {
    type: FieldType.Text
  },
  completedAt: {
    type: FieldType.Date,
    nullable: true
  },
  createdAt: {
    type: FieldType.Date,
  },
  updatedAt: {
    type: FieldType.Date,
  },
});

export interface ITaskRepositoryItem {
  id: string;
  title: string;
  expectedDurationSeconds: number;
  dueDate: string;
  priority: string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export class TaskRepository extends RepositoryPort<ITaskRepositoryItem> {
  public static readonly name = 'Task';

  constructor() {
    super({
      localStorage: SharedSqliteLocalStorage,
      tableDefinition: taskTable,
    });
  }

  async removeById(id: string): Promise<void> {
    const entity = await this.findOne({
      where: { id },
    });
    if (!entity) return;

    await this.remove(entity);
  }
}

export function useTaskRepository(): TaskRepository {
  const mgr = useRepositoryManager();

  return mgr.getRepository('Task')! as TaskRepository;
}
