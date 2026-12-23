import {
  defineTable,
  FieldType,
  RepositoryPort,
} from '@repo-shared/client-repos';

import { SharedSqliteLocalStorage } from '@/SqliteRepositoryLocalStorage.ts';
import { generateULID } from '@/utils/ulid.ts';

const syncMetadataTable = defineTable('SyncMetadata', {
  id: {
    type: FieldType.Integer,
    isPrimaryKey: true,
  },
  clientId: {
    type: FieldType.Text,
  },
  seq: {
    type: FieldType.Integer,
  },
});

export interface ISyncMetadataRepositoryItem {
  id: number;
  clientId: string;
  seq: number;
}

export class SyncMetadataRepository extends RepositoryPort<ISyncMetadataRepositoryItem> {
  public static readonly name = 'SyncMetadata';

  constructor() {
    super({
      localStorage: SharedSqliteLocalStorage,
      tableDefinition: syncMetadataTable,
    });
  }

  async readMetadata() {
    return await this.findOrCreate();
  }

  async updateSeq(seq: number) {
    const entity = await this.readMetadata();
    entity.seq = seq;

    await this.update(entity);
  }

  private async findOrCreate() {
    const existing = await this.findOne({
      where: {
        id: 1,
      },
    });
    if (existing) return existing;

    const newItem: ISyncMetadataRepositoryItem = {
      id: 1,
      clientId: generateULID(),
      seq: 0,
    };

    await this.insert(newItem);

    return newItem;
  }
}

export const SharedSyncMetadataRepository = new SyncMetadataRepository();
