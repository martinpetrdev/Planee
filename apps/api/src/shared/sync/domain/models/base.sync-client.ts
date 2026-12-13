export interface IBaseSyncClientData {
  id: string;
  userId: string;
}

export abstract class BaseSyncClient<IData extends IBaseSyncClientData> {
  protected constructor(protected readonly data: IData) {}

  public get id() {
    return this.data.id;
  }

  public get userId() {
    return this.data.userId;
  }
}
