import { TaskPriority } from '@repo-shared/contracts';

export interface IBaseTaskData {
  title: string;
  dueDate: Date;
  expectedDurationSeconds: number;
  priority: TaskPriority;

  userId: string;
}

export abstract class BaseTask<IData extends IBaseTaskData> {
  protected constructor(protected readonly data: IData) {}

  public get title() {
    return this.data.title;
  }

  public get dueDate() {
    return new Date(this.data.dueDate);
  }

  public get expectedDurationSeconds() {
    return this.data.expectedDurationSeconds;
  }

  public get priority() {
    return this.data.priority;
  }

  public get userId() {
    return this.data.userId;
  }
}
