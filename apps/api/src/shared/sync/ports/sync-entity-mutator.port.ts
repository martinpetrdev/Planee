import { SyncEntityType } from '@repo-shared/contracts';

import { ExistingSyncCommit } from '../domain/models/existing.sync-commit.ts';

export interface IConflict {
  conflict: boolean;
  commits: ExistingSyncCommit[];
}

export abstract class SyncEntityMutatorPort {
  abstract entityType: SyncEntityType;
  abstract insert(
    userId: string,
    clientId: string,
    entity: { id: string } & Record<string, any>,
    conflict: IConflict,
  ): Promise<void>;
  abstract update(
    userId: string,
    clientId: string,
    entity: { id: string } & Record<string, any>,
    conflict: IConflict,
  ): Promise<void>;
  abstract delete(
    userId: string,
    clientId: string,
    entityId: string,
    conflict: IConflict,
  ): Promise<void>;
}
