import { SyncEntityType } from '@repo-shared/contracts';

export abstract class SyncEntityMutatorPort {
  abstract entityType: SyncEntityType;
  abstract insert(
    userId: string,
    entity: { id: string } & Record<string, any>,
  ): Promise<void>;
  abstract update(
    userId: string,
    entity: { id: string } & Record<string, any>,
  ): Promise<void>;
  abstract delete(userId: string, entityId: string): Promise<void>;
}
