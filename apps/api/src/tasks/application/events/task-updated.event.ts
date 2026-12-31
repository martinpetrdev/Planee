import { EventType } from '@repo-shared/contracts';

import { UserEvent } from '../../../shared/events/domain/models/user.event.ts';
import { randomUUID } from 'node:crypto';

interface ITaskUpdatedEventPayload {
  id: string;
}

export class TaskUpdatedEvent extends UserEvent<ITaskUpdatedEventPayload> {
  constructor(data: { id: string; userId: string }) {
    super(randomUUID(), {
      type: EventType.TaskCreated,
      payload: { id: data.id },
      userId: data.userId,
    });
  }
}
