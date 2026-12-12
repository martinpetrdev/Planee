import { SyncEntityType } from '@repo-shared/contracts';

import { ExistingSyncCommit } from '../domain/models/existing.sync-commit.ts';
import { NewSyncCommit } from '../domain/models/new.sync-commit.ts';

export abstract class SyncCommitRepositoryPort {
  abstract insert(commit: NewSyncCommit): Promise<ExistingSyncCommit>;
  abstract findSeqRange(
    userId: string,
    startSeq: bigint,
    endSeq: bigint,
  ): Promise<ExistingSyncCommit[]>;
  abstract findForEntitySinceSeq(
    userId: string,
    entityType: SyncEntityType,
    entityId: string,
    startSeq: bigint,
  ): Promise<ExistingSyncCommit[]>;
}
