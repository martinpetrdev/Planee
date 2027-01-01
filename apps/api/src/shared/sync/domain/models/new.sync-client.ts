import { BaseSyncClient, IBaseSyncClientData } from './base.sync-client.ts';

interface INewSyncClientData extends IBaseSyncClientData {}

export class NewSyncClient extends BaseSyncClient<INewSyncClientData> {
  public static create(data: INewSyncClientData) {
    return new NewSyncClient(data);
  }
}
