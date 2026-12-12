import { Injectable, Logger } from '@nestjs/common';
import { SyncEntityType, SyncMutationType } from '@repo-shared/contracts';
import { Commit, CommitType, PatchBuilder } from '@repo-shared/sync-protocol';

import { UnitOfWorkPort } from '../../../ports/unit-of-work.port.ts';
import { NewSyncClient } from '../../domain/models/new.sync-client.ts';
import { NewSyncCommit } from '../../domain/models/new.sync-commit.ts';
import { SyncClientRepositoryPort } from '../../ports/sync-client-repository.port.ts';
import { SyncCommitRepositoryPort } from '../../ports/sync-commit-repository.port.ts';
import { IConflict } from '../../ports/sync-entity-mutator.port.ts';
import { UserSyncSeqRepositoryPort } from '../../ports/user-sync-seq-repository.port.ts';
import { RecordSyncCommitCommand } from '../commands/record-sync-commit.command.ts';
import { MutationArray, SyncCommand } from '../commands/sync.command.ts';
import { SyncEntityMutatorRegistry } from '../sync-entity-mutator.registry.ts';
import { SyncEntitySourceRegistry } from '../sync-entity-source.registry.ts';

@Injectable()
export class SyncCommandHandler {
  private readonly logger = new Logger(SyncCommandHandler.name);

  constructor(
    private readonly uow: UnitOfWorkPort,
    private readonly userSyncSeqRepository: UserSyncSeqRepositoryPort,
    private readonly syncCommitRepository: SyncCommitRepositoryPort,
    private readonly syncClientRepository: SyncClientRepositoryPort,
    private readonly entitySourceRegistry: SyncEntitySourceRegistry,
    private readonly entityMutatorRegistry: SyncEntityMutatorRegistry,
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

  // TODO: Make sure mutator's events are not sent until transaction commits
  async sync(command: SyncCommand) {
    // Apply mutations
    const lastMutationId = await this.applyMutations(
      command.clientId,
      command.userId,
      command.mutations,
    );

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

    return { ...(await pack.generate(seq)), lastMutationId };
  }

  // TODO: Add conflict check
  private async applyMutations(
    clientId: string,
    userId: string,
    mutations: MutationArray,
  ) {
    // Upsert client
    const client = await this.syncClientRepository.ensureCreated(
      NewSyncClient.create({
        id: clientId,
        userId: userId,
      }),
    );

    let lastMutationId: number = client.lastMutationId;

    // Apply all mutations that were not yet applied
    for (const mutation of mutations.sort((a, b) => (a.id < b.id ? -1 : 1))) {
      if (mutation.id <= client.lastMutationId) continue; // Already applied

      // @ai/assisted(Claude Opus 5.5): Persisted lastMutationId for failed mutations so they are not resent forever, and fixed it lagging one mutation behind.
      await this.uow
        .execute(async () => {
          const conflict = await this.detectConflict(
            userId,
            clientId,
            mutation,
          );

          await this.applyMutation(userId, clientId, mutation, conflict);

          // Update client last mutation id
          client.lastMutationId = mutation.id;
          await this.syncClientRepository.update(client);
        })
        .catch(async (error) => {
          this.logger.error(`Mutation ${mutation.id} failed`, error);

          client.lastMutationId = mutation.id;
          await this.uow.execute(() =>
            this.syncClientRepository.update(client),
          );
        });

      lastMutationId = mutation.id;
    }

    return lastMutationId;
  }

  private async applyMutation(
    userId: string,
    clientId: string,
    mutation: MutationArray[number],
    conflict: IConflict,
  ) {
    switch (mutation.type) {
      case SyncMutationType.QuickNoteCreate:
        await this.entityMutatorRegistry
          .get(SyncEntityType.QuickNote)
          ?.insert(userId, clientId, mutation.args, conflict);
        break;

      case SyncMutationType.QuickNoteUpdate:
        await this.entityMutatorRegistry
          .get(SyncEntityType.QuickNote)
          ?.update(userId, clientId, mutation.args, conflict);
        break;

      case SyncMutationType.QuickNoteDelete:
        await this.entityMutatorRegistry
          .get(SyncEntityType.QuickNote)
          ?.delete(userId, clientId, mutation.args.id, conflict);
        break;

      default:
        throw new Error('Invalid mutation type');
    }
  }

  private async detectConflict(
    userId: string,
    clientId: string,
    mutation: MutationArray[number],
  ): Promise<IConflict> {
    const commits = await this.syncCommitRepository.findForEntitySinceSeq(
      userId,
      this.mutationToEntityType(mutation.type),
      mutation.args.id,
      mutation.baseSeq,
    );

    const foreignCommits = commits.filter(
      (commit) => commit.clientId !== clientId,
    );

    return {
      conflict: foreignCommits.length !== 0,
      commits: foreignCommits,
    };
  }

  private mutationTypeToCommitType(mutationType: SyncMutationType) {
    return {
      [SyncMutationType.QuickNoteCreate]: CommitType.Create,
      [SyncMutationType.QuickNoteUpdate]: CommitType.Update,
      [SyncMutationType.QuickNoteDelete]: CommitType.Delete,
    }[mutationType];
  }

  private mutationToEntityType(mutationType: SyncMutationType) {
    return {
      [SyncMutationType.QuickNoteCreate]: SyncEntityType.QuickNote,
      [SyncMutationType.QuickNoteUpdate]: SyncEntityType.QuickNote,
      [SyncMutationType.QuickNoteDelete]: SyncEntityType.QuickNote,
    }[mutationType];
  }

  private async getSeq(userId: string) {
    return await this.userSyncSeqRepository.get(userId);
  }

  private async bumpSeq(userId: string) {
    return await this.userSyncSeqRepository.bump(userId);
  }
}
