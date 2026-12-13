import { BaseSyncCommit, IBaseSyncCommitData } from './base.sync-commit.ts';

export interface IExistingSyncCommitData extends IBaseSyncCommitData {
  createdAt: Date;
}

export class ExistingSyncCommit extends BaseSyncCommit<IExistingSyncCommitData> {
  public get createdAt() {
    return this.data.createdAt;
  }

  public toObject() {
    return {
      seq: this.data.seq,
      ...super.toObject(),
      createdAt: new Date(this.data.createdAt),
    };
  }

  public static fromPersistence(data: IExistingSyncCommitData) {
    return new ExistingSyncCommit(data);
  }
}
