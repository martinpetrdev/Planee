import { EventType } from '@repo-shared/contracts';

import { UserEvent } from '../../../events/domain/models/user.event.ts';
import { randomUUID } from 'node:crypto';

interface ISyncCommitCreatedEventPayload {
  seq: string;
}

export class SyncCommitCreatedEvent extends UserEvent<ISyncCommitCreatedEventPayload> {
  constructor(data: { seq: bigint; userId: string }) {
    super(randomUUID(), {
      type: EventType.SyncCommitCreated,
      payload: { seq: String(data.seq) },
      userId: data.userId,
    });
  }
}
