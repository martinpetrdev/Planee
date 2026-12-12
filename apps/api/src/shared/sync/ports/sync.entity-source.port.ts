import { SyncEntityType } from '@repo-shared/contracts';

export abstract class SyncEntitySourcePort {
  abstract entityType: SyncEntityType;
  abstract findByIds(
    userId: string,
    ids: string[],
  ): Promise<({ id: string } & Record<string, any>)[]>;
}
