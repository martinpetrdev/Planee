import { Injectable } from '@nestjs/common';

import { NewSyncCommit } from '../../domain/models/new.sync-commit.ts';
import { SyncCommitRepositoryPort } from '../../ports/sync-commit-repository.port.ts';
import { UserSyncSeqRepositoryPort } from '../../ports/user-sync-seq-repository.port.ts';
import { RecordSyncCommitCommand } from '../commands/record-sync-commit.command.ts';

@Injectable()
export class SyncCommandHandler {
  constructor(
    private readonly userSyncSeqRepository: UserSyncSeqRepositoryPort,
    private readonly syncCommitRepository: SyncCommitRepositoryPort,
  ) {}

  // TODO: Add distributed lock/unit of work with locking (to prevent race conditions)
  async record(command: RecordSyncCommitCommand) {
    const newSeq = await this.bumpSeq(command.userId);

    await this.syncCommitRepository.insert(
      NewSyncCommit.create({
        seq: newSeq,
        entityId: command.entityId,
        entityType: command.entityType,
        clientId: command.clientId,
        userId: command.userId,
        mutationType: command.mutationType,
        args: command.args,
      }),
    );

    return {
      newSeq,
    };
  }

  private async getSeq(userId: string) {
    return await this.userSyncSeqRepository.get(userId);
  }

  private async bumpSeq(userId: string) {
    return await this.userSyncSeqRepository.bump(userId);
  }
}
