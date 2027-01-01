import { Injectable } from '@nestjs/common';
import { Prisma } from '@repo-shared/database';

import { UnitOfWorkPort } from '../../ports/unit-of-work.port.ts';
import { UserSyncSeqRepositoryPort } from '../ports/user-sync-seq-repository.port.ts';

@Injectable()
export class DbUserSyncSeqRepository extends UserSyncSeqRepositoryPort {
  constructor(private readonly uow: UnitOfWorkPort) {
    super();
  }

  private get db() {
    return this.uow.getClient<Prisma.TransactionClient>();
  }

  async get(userId: string): Promise<bigint | null> {
    const entity = await this.db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        syncSeq: true,
      },
    });
    if (!entity) return null;

    return entity.syncSeq;
  }

  async bump(userId: string): Promise<bigint> {
    const entity = await this.db.user.update({
      where: { id: userId },
      data: {
        syncSeq: {
          increment: 1,
        },
      },
      select: {
        id: true,
        syncSeq: true,
      },
    });
    if (!entity) throw new Error('User not found');

    return entity.syncSeq;
  }
}
