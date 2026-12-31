import { EventType } from '@repo-shared/contracts';

import { UserEvent } from '../../../shared/events/domain/models/user.event.ts';
import { randomUUID } from 'node:crypto';

interface ITaskDeletedEventPayload {
  id: string;
}

export class TaskDeletedEvent extends UserEvent<ITaskDeletedEventPayload> {
  constructor(data: { id: string; userId: string }) {
    super(randomUUID(), {
      type: EventType.TaskDeleted,
      payload: { id: data.id },
      userId: data.userId,
    });
  }
}
