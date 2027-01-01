import { BaseSyncCommit, IBaseSyncCommitData } from './base.sync-commit.ts';

export interface INewSyncCommitData extends IBaseSyncCommitData {}

export class NewSyncCommit extends BaseSyncCommit<INewSyncCommitData> {
  public static create(data: INewSyncCommitData) {
    // no validation needed
    // TODO: Cap data.args json size to prevent users from using this as data storage

    return new NewSyncCommit(data);
  }
}
