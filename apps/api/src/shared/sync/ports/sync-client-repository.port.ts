import { ExistingSyncClient } from '../domain/models/existing.sync-client.ts';
import { NewSyncClient } from '../domain/models/new.sync-client.ts';

export abstract class SyncClientRepositoryPort {
  abstract ensureCreated(client: NewSyncClient): Promise<ExistingSyncClient>;
  abstract update(client: ExistingSyncClient): Promise<ExistingSyncClient>;
  abstract claimMutation(
    clientId: string,
    userId: string,
    mutationId: number,
  ): Promise<boolean>;
}
