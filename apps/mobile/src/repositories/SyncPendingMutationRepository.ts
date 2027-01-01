import {
  defineTable,
  FieldType,
  RepositoryPort,
  useRepositoryManager,
} from '@repo-shared/client-repos';
import { SyncMutationType } from '@repo-shared/contracts';

import { SharedSyncMetadataRepository } from '@/repositories/SyncMetadataRepository.ts';
import { SharedSqliteLocalStorage } from '@/SqliteRepositoryLocalStorage.ts';

const syncPendingMutationTable = defineTable('SyncPendingMutation', {
  id: {
    type: FieldType.Integer,
    isPrimaryKey: true,
  },
  type: {
    type: FieldType.Text,
  },
  args: {
    type: FieldType.Text,
  },
  baseSeq: {
    type: FieldType.Integer,
  },
});

export interface ISyncPendingMutationRepositoryItem {
  id: number | null;
  type: string;
  args: string;
  baseSeq: number;
}

export class SyncPendingMutationRepository extends RepositoryPort<ISyncPendingMutationRepositoryItem> {
  public static readonly name = 'SyncPendingMutation';

  constructor() {
    super({
      localStorage: SharedSqliteLocalStorage,
      tableDefinition: syncPendingMutationTable,
    });
  }

  async enqueue(
    type: SyncMutationType,
    args: { id: string } & Record<string, any>,
  ): Promise<void> {
    const syncMetadata = await SharedSyncMetadataRepository.readMetadata();

    await this.insert({
      id: null,
      type,
      args: JSON.stringify(args),
      baseSeq: syncMetadata.seq,
    });
  }

  async getAll(): Promise<ISyncPendingMutationRepositoryItem[]> {
    return await this.find({
      limit: 100,
    });
  }

  async removeApplied(lastMutationId: number): Promise<void> {
    await this.executeSql(
      'DELETE FROM SyncPendingMutation WHERE id <= ?',
      lastMutationId,
    );
  }
}

export function useSyncPendingMutationRepository(): SyncPendingMutationRepository {
  const mgr = useRepositoryManager();

  // @ts-expect-error
  return mgr.getRepository('SyncPendingMutation')!;
}
