import { Injectable } from '@nestjs/common';
import { Prisma } from '@repo-shared/database';

import { UnitOfWorkPort } from '../../ports/unit-of-work.port.ts';
import { ExistingSyncClient } from '../domain/models/existing.sync-client.ts';
import { NewSyncClient } from '../domain/models/new.sync-client.ts';
import { SyncClientRepositoryPort } from '../ports/sync-client-repository.port.ts';

@Injectable()
export class DbSyncClientRepository extends SyncClientRepositoryPort {
  constructor(private readonly uow: UnitOfWorkPort) {
    super();
  }

  private get db() {
    return this.uow.getClient<Prisma.TransactionClient>();
  }

  // TODO: A client id owned by another user fails the create with P2002 (500); map it to ForbiddenException.
  async ensureCreated(client: NewSyncClient): Promise<ExistingSyncClient> {
    const entity = await this.db.syncClient.upsert({
      where: {
        id: client.id,
        userId: client.userId,
      },
      create: {
        id: client.id,
        lastMutationId: 0,
        userId: client.userId,
      },
      update: {},
    });

    return ExistingSyncClient.fromPersistence(entity);
  }

  async update(client: ExistingSyncClient): Promise<ExistingSyncClient> {
    const updatedEntity = await this.db.syncClient.update({
      where: {
        id: client.id,
        userId: client.userId,
      },
      data: {
        lastMutationId: client.lastMutationId,
      },
    });

    return ExistingSyncClient.fromPersistence(updatedEntity);
  }

  // @ai/created(Claude Opus 5.5): Advanced lastMutationId only if it is lower, which row-locks the client so concurrent syncs apply each mutation once.
  async claimMutation(
    clientId: string,
    userId: string,
    mutationId: number,
  ): Promise<boolean> {
    const { count } = await this.db.syncClient.updateMany({
      where: {
        id: clientId,
        userId,
        lastMutationId: { lt: mutationId },
      },
      data: {
        lastMutationId: mutationId,
      },
    });

    return count === 1;
  }
}
