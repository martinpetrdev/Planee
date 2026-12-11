interface ISyncCommandDto {
  baseSeq: bigint;
  userId: string;
}

export class SyncCommand {
  constructor(private readonly dto: ISyncCommandDto) {}

  public get userId() {
    return this.dto.userId;
  }

  public get baseSeq() {
    return this.dto.baseSeq;
  }
}
