import { Injectable } from '@nestjs/common';
import { SyncEntityType, SyncMutationType } from '@repo-shared/contracts';
import { Commit, CommitType, PatchBuilder } from '@repo-shared/sync-protocol';

import { NewSyncCommit } from '../../domain/models/new.sync-commit.ts';
import { SyncCommitRepositoryPort } from '../../ports/sync-commit-repository.port.ts';
import { UserSyncSeqRepositoryPort } from '../../ports/user-sync-seq-repository.port.ts';
import { RecordSyncCommitCommand } from '../commands/record-sync-commit.command.ts';
import { SyncCommand } from '../commands/sync.command.ts';
import { SyncEntitySourceRegistry } from '../sync-entity-source.registry.ts';

@Injectable()
export class SyncCommandHandler {
  constructor(
    private readonly userSyncSeqRepository: UserSyncSeqRepositoryPort,
    private readonly syncCommitRepository: SyncCommitRepositoryPort,
    private readonly entitySourceRegistry: SyncEntitySourceRegistry,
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

  async sync(command: SyncCommand) {
    // Get users current seq
    const seq = await this.getSeq(command.userId);
    if (seq === null) throw new Error('No user'); // TODO: Actual error

    // Get all commits between baseSeq and seq
    const commits = await this.syncCommitRepository.findSeqRange(
      command.userId,
      command.baseSeq,
      seq,
    );

    // Create a patch pack
    const pack = new PatchBuilder(
      command.userId,
      commits.map(
        (commit) =>
          new Commit({
            ...commit.toObject(),
            commitType: this.mutationTypeToCommitType(commit.mutationType!),
          }),
      ),
      {
        [SyncEntityType.QuickNote]: (userId: string, ids: string[]) =>
          this.entitySourceRegistry
            .get(SyncEntityType.QuickNote)!
            .findByIds(userId, ids),
      },
    );

    return await pack.generate(seq);
  }

  private mutationTypeToCommitType(mutationType: SyncMutationType) {
    return {
      [SyncMutationType.QuickNoteCreate]: CommitType.Create,
      [SyncMutationType.QuickNoteUpdate]: CommitType.Update,
      [SyncMutationType.QuickNoteDelete]: CommitType.Delete,
    }[mutationType];
  }

  private async getSeq(userId: string) {
    return await this.userSyncSeqRepository.get(userId);
  }

  private async bumpSeq(userId: string) {
    return await this.userSyncSeqRepository.bump(userId);
  }
}
