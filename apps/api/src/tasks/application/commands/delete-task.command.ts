interface IDeleteTaskDto {
  id: string;
  userId: string;
  clientId: string | null;
}

export class DeleteTaskCommand {
  constructor(private readonly dto: IDeleteTaskDto) {}

  public get id() {
    return this.dto.id;
  }

  public get userId() {
    return this.dto.userId;
  }

  public get clientId() {
    return this.dto.clientId;
  }
}
