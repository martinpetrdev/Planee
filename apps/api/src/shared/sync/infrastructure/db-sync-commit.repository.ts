import { Injectable } from '@nestjs/common';
import { SyncEntityType, SyncMutationType } from '@repo-shared/contracts';
import {
  Prisma,
  SyncEntityType as PrismaSyncEntityType,
  SyncCommit,
} from '@repo-shared/database';

import { UnitOfWorkPort } from '../../ports/unit-of-work.port.ts';
import { ExistingSyncCommit } from '../domain/models/existing.sync-commit.ts';
import { NewSyncCommit } from '../domain/models/new.sync-commit.ts';
import { SyncCommitRepositoryPort } from '../ports/sync-commit-repository.port.ts';

@Injectable()
export class DbSyncCommitRepository extends SyncCommitRepositoryPort {
  constructor(private readonly uow: UnitOfWorkPort) {
    super();
  }

  private get db() {
    return this.uow.getClient<Prisma.TransactionClient>();
  }

  async insert(commit: NewSyncCommit): Promise<ExistingSyncCommit> {
    const entity = await this.db.syncCommit.create({
      data: {
        seq: commit.seq,
        entityType: this.domainToPrismaEntityType(commit.entityType),
        entityId: commit.entityId,
        clientId: commit.clientId,
        userId: commit.userId,
        mutationType: commit.mutationType,
        args: commit.args,
      },
    });

    return this.prismaToDomainModel(entity);
  }

  async findSeqRange(
    userId: string,
    startSeq: bigint,
    endSeq: bigint,
  ): Promise<ExistingSyncCommit[]> {
    const entities = await this.db.syncCommit.findMany({
      where: {
        userId,
        seq: {
          gt: startSeq,
          lte: endSeq,
        },
      },
      orderBy: {
        seq: 'asc',
      },
    });

    return entities.map((entity) => this.prismaToDomainModel(entity));
  }

  async findForEntitySinceSeq(
    userId: string,
    entityType: SyncEntityType,
    entityId: string,
    startSeq: bigint,
  ): Promise<ExistingSyncCommit[]> {
    const entities = await this.db.syncCommit.findMany({
      where: {
        userId,
        entityId,
        entityType: this.domainToPrismaEntityType(entityType),
        seq: {
          gt: startSeq,
        },
      },
    });

    return entities.map((entity) => this.prismaToDomainModel(entity));
  }

  private prismaToDomainModel(model: SyncCommit) {
    return ExistingSyncCommit.fromPersistence({
      ...model,
      entityType: this.prismaToDomainEntityType(model.entityType),
      mutationType: this.prismaToDomainMutationType(model.mutationType),
      args: model.args as Record<string, any>,
    });
  }

  private domainToPrismaEntityType(type: SyncEntityType) {
    return {
      [SyncEntityType.QuickNote]: PrismaSyncEntityType.QuickNote,
      [SyncEntityType.Task]: PrismaSyncEntityType.Task,
    }[type];
  }

  private prismaToDomainEntityType(type: PrismaSyncEntityType) {
    return {
      [PrismaSyncEntityType.QuickNote]: SyncEntityType.QuickNote,
      [PrismaSyncEntityType.Task]: SyncEntityType.Task,
    }[type];
  }

  private prismaToDomainMutationType(type: string | null) {
    if (type === null) return null;

    return type as SyncMutationType;
  }
}
