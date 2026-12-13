import { Injectable, Logger } from '@nestjs/common';
import {
  Commit,
  CommitType,
  PatchBuilder,
  syncMutations,
} from '@repo-shared/sync-protocol';

import { EventDispatcher } from '../../../events/application/event.dispatcher.ts';
import { UnitOfWorkPort } from '../../../ports/unit-of-work.port.ts';
import { NewSyncClient } from '../../domain/models/new.sync-client.ts';
import { NewSyncCommit } from '../../domain/models/new.sync-commit.ts';
import { SyncClientRepositoryPort } from '../../ports/sync-client-repository.port.ts';
import { SyncCommitRepositoryPort } from '../../ports/sync-commit-repository.port.ts';
import { IConflict } from '../../ports/sync-entity-mutator.port.ts';
import { UserSyncSeqRepositoryPort } from '../../ports/user-sync-seq-repository.port.ts';
import { RecordSyncCommitCommand } from '../commands/record-sync-commit.command.ts';
import { MutationArray, SyncCommand } from '../commands/sync.command.ts';
import { SyncCommitCreatedEvent } from '../events/sync-commit-created.event.ts';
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
    private readonly events: EventDispatcher,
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

    await this.events.publish(
      new SyncCommitCreatedEvent({
        seq: newSeq,
        userId: command.userId,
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
    // @ai/assisted(Claude Opus 5.5): Resolved entity sources from the registry instead of a hardcoded map.
    const pack = new PatchBuilder(
      commits.map(
        (commit) =>
          new Commit({
            ...commit.toObject(),
            commitType: syncMutations[commit.mutationType!].commitType,
          }),
      ),
      (entityType, ids) => {
        const source = this.entitySourceRegistry.get(entityType);
        if (!source) throw new Error(`No sync entity source for ${entityType}`);

        return source.findByIds(command.userId, ids);
      },
    );

    return { ...(await pack.generate(seq)), lastMutationId };
  }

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

      // @ai/assisted(Claude Opus 5.5): Persisted lastMutationId for failed mutations so they are not resent forever, and claimed each mutation under a row lock so concurrent syncs of one client apply it once.
      await this.uow
        .execute(async () => {
          const claimed = await this.syncClientRepository.claimMutation(
            clientId,
            userId,
            mutation.id,
          );
          if (!claimed) return; // Applied by a concurrent sync

          const conflict = await this.detectConflict(
            userId,
            clientId,
            mutation,
          );

          await this.applyMutation(userId, clientId, mutation, conflict);
        })
        .catch(async (error) => {
          this.logger.error(`Mutation ${mutation.id} failed`, error);

          await this.uow.execute(() =>
            this.syncClientRepository.claimMutation(
              clientId,
              userId,
              mutation.id,
            ),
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
    // @ai/assisted(Claude Opus 5.5): Dispatched by commit type through the registry so new entity types need no handler changes.
    const { entityType, commitType } = syncMutations[mutation.type];

    const mutator = this.entityMutatorRegistry.get(entityType);
    if (!mutator) throw new Error(`No sync entity mutator for ${entityType}`);

    switch (commitType) {
      case CommitType.Create:
        return mutator.insert(userId, clientId, mutation.args, conflict);
      case CommitType.Update:
        return mutator.update(userId, clientId, mutation.args, conflict);
      case CommitType.Delete:
        return mutator.delete(userId, clientId, mutation.args.id, conflict);
    }
  }

  private async detectConflict(
    userId: string,
    clientId: string,
    mutation: MutationArray[number],
  ): Promise<IConflict> {
    const commits = await this.syncCommitRepository.findForEntitySinceSeq(
      userId,
      syncMutations[mutation.type].entityType,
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

  private async getSeq(userId: string) {
    return await this.userSyncSeqRepository.get(userId);
  }

  private async bumpSeq(userId: string) {
    return await this.userSyncSeqRepository.bump(userId);
  }
}
