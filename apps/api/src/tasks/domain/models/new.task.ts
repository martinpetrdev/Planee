import { TaskValidator } from '../validation/task.validator.ts';
import { BaseTask, IBaseTaskData } from './base.task.ts';

export interface INewTaskData extends IBaseTaskData {
  id?: string;
}

export class NewTask extends BaseTask<INewTaskData> {
  public get id() {
    return this.data.id;
  }

  public static create(data: INewTaskData) {
    TaskValidator.validateTitle(data.title);
    TaskValidator.validateNewTaskDueDate(new Date(data.dueDate));
    TaskValidator.validateExpectedDurationSeconds(data.expectedDurationSeconds);
    TaskValidator.validatePriority(data.priority);

    return new NewTask({
      id: data.id,
      title: data.title.trim(),
      expectedDurationSeconds: Number(data.expectedDurationSeconds),
      dueDate: new Date(data.dueDate),
      priority: data.priority,
      userId: data.userId,
    });
  }
}
