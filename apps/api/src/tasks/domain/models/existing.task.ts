import { BaseTask, IBaseTaskData } from './base.task.ts';

export interface IExistingTaskData extends IBaseTaskData {
  id: string;

  createdAt: Date;
  updatedAt: Date;
}

export class ExistingTask extends BaseTask<IExistingTaskData> {
  public get id() {
    return this.data.id;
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
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  public static fromPersistence(data: IExistingTaskData) {
    return new ExistingTask(data);
  }
}
