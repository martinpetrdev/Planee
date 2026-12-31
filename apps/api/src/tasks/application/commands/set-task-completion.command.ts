interface ISetTaskCompletionDto {
  id: string;
  completedAt: string | null;
  userId: string;
  clientId: string | null;
}

export class SetTaskCompletionCommand {
  constructor(private readonly dto: ISetTaskCompletionDto) {}

  public get id() {
    return this.dto.id;
  }

  public get completedAt() {
    return this.dto.completedAt;
  }

  public get userId() {
    return this.dto.userId;
  }

  public get clientId() {
    return this.dto.clientId;
  }
}
