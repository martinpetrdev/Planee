import { DomainException } from '../../../shared/exceptions/domain.exception.ts';

export class TaskNotFoundException extends DomainException {
  constructor(taskId: string) {
    super(404, `Task ${taskId} was not found.`);
  }
}
