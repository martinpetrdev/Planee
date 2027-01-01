import { SyncEntityType, SyncMutationType } from '@repo-shared/contracts';

interface IRecordSyncCommitCommandDto {
  entityType: SyncEntityType;
  entityId: string;
  userId: string;
  clientId: string | null;
  mutationType: SyncMutationType;
  args: Record<string, any>;
}

export class RecordSyncCommitCommand {
  constructor(private readonly dto: IRecordSyncCommitCommandDto) {}

  public get entityType() {
    return this.dto.entityType;
  }

  public get entityId() {
    return this.dto.entityId;
  }

  public get userId() {
    return this.dto.userId;
  }

  public get clientId() {
    return this.dto.clientId;
  }

  public get mutationType() {
    return this.dto.mutationType;
  }

  public get args() {
    return { ...this.dto.args };
  }
}
