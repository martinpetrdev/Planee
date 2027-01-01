import { BaseSyncClient, IBaseSyncClientData } from './base.sync-client.ts';

interface IExistingSyncClientData extends IBaseSyncClientData {
  lastMutationId: number;

  createdAt: Date;
  updatedAt: Date;
}

export class ExistingSyncClient extends BaseSyncClient<IExistingSyncClientData> {
  public get createdAt(): Date {
    return new Date(this.data.createdAt);
  }

  public get updatedAt(): Date {
    return new Date(this.data.updatedAt);
  }

  public get lastMutationId(): number {
    return this.data.lastMutationId;
  }

  public set lastMutationId(value: number) {
    this.data.lastMutationId = value;
  }

  public static fromPersistence(data: IExistingSyncClientData) {
    return new ExistingSyncClient(data);
  }
}
