import { BaseTask, IBaseTaskData } from './base.task.ts';

export interface IExistingTaskData extends IBaseTaskData {
  id: string;
  completedAt: Date | null;

  createdAt: Date;
  updatedAt: Date;
}

// @ai/assisted(Claude Opus 5.6): Exposed completedAt, which was missing from the serialized task and broke mobile sync.
export class ExistingTask extends BaseTask<IExistingTaskData> {
  public get id() {
    return this.data.id;
  }

  public get completedAt() {
    return this.data.completedAt;
  }

  public get createdAt() {
    return new Date(this.data.createdAt);
  }

  public get updatedAt() {
    return new Date(this.data.updatedAt);
  }

  public toObject() {
    return {
      id: this.data.id,
      title: this.data.title,
      dueDate: this.dueDate,
      expectedDurationSeconds: this.data.expectedDurationSeconds,
      priority: this.data.priority,
      userId: this.data.userId,
      completedAt: this.completedAt,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  public static fromPersistence(data: IExistingTaskData) {
    return new ExistingTask(data);
  }
}
