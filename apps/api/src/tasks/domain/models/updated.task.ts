import { TaskValidator } from '../validation/task.validator.ts';
import { BaseTask, IBaseTaskData } from './base.task.ts';

export interface IUpdatedTaskData extends IBaseTaskData {
  id: string;
}

export class UpdatedTask extends BaseTask<IUpdatedTaskData> {
  public get id() {
    return this.data.id;
  }

  public static create(data: IUpdatedTaskData) {
    TaskValidator.validateTitle(data.title);
    TaskValidator.validateExpectedDurationSeconds(data.expectedDurationSeconds);
    TaskValidator.validatePriority(data.priority);

    return new UpdatedTask({
      id: data.id,
      title: data.title.trim(),
      expectedDurationSeconds: Number(data.expectedDurationSeconds),
      dueDate: new Date(data.dueDate),
      priority: data.priority,
      userId: data.userId,
    });
  }
}
