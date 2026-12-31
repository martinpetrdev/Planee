import { ExistingTask } from '../domain/models/existing.task.ts';
import { NewTask } from '../domain/models/new.task.ts';
import { UpdatedTask } from '../domain/models/updated.task.ts';

export abstract class TaskRepositoryPort {
  abstract insert(newTask: NewTask): Promise<ExistingTask>;
  abstract update(updatedTask: UpdatedTask): Promise<ExistingTask>;
  abstract findByIds(userId: string, ids: string[]): Promise<ExistingTask[]>;
}
