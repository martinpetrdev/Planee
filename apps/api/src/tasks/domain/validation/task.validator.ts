import { TaskPriority } from '@repo-shared/contracts';

import { ValidationException } from '../../../shared/exceptions/validation.exception.ts';

export class TaskValidator {
  static validateTitle(title: string) {
    if (title.trim().length === 0)
      throw new ValidationException({
        title: 'Title must be at least one character long',
      });
  }

  static validateExpectedDurationSeconds(duration: number) {
    if (duration <= 0)
      throw new ValidationException({
        expectedDurationSeconds:
          'Expected duration must be greater than 0 seconds',
      });
  }

  static validateNewTaskDueDate(dueDate: Date) {
    if (dueDate <= new Date())
      throw new ValidationException({
        dueDate: 'Due date must be in the future',
      });
  }

  static validatePriority(priority: string) {
    if (
      !Object.values(TaskPriority).includes(priority as unknown as TaskPriority)
    )
      throw new ValidationException({
        priority: 'Priority must be of type TaskPriority',
      });
  }
}
