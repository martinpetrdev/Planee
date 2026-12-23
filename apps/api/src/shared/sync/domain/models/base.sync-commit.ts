import { SyncEntityType, SyncMutationType } from '@repo-shared/contracts';

export interface IBaseSyncCommitData {
  seq: bigint;
  entityType: SyncEntityType;
  mutationType: SyncMutationType | null;
  args: Record<string, any>;
  userId: string;
  entityId: string;
  clientId: string | null; // null for CRUD over REST
}

export abstract class BaseSyncCommit<IData extends IBaseSyncCommitData> {
  protected constructor(protected readonly data: IData) {}

  public get seq(): bigint {
    return this.data.seq;
  }

  public get entityType() {
    return this.data.entityType;
  }

  public get mutationType() {
    return this.data.mutationType;
  }

  public get args() {
    return { ...this.data.args };
  }

  public get userId() {
    return this.data.userId;
  }

  public get entityId() {
    return this.data.entityId;
  }

  public get clientId() {
    return this.data.clientId;
  }

  public toObject() {
    return {
      entityType: this.data.entityType,
      mutationType: this.data.mutationType,
      args: this.args,
      userId: this.data.userId,
      entityId: this.data.entityId,
      clientId: this.data.clientId,
    };
  }
}
