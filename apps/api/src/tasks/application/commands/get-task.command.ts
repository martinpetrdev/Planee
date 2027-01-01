interface IGetTaskDto {
  id: string;
  userId: string;
}

export class GetTaskCommand {
  constructor(private readonly dto: IGetTaskDto) {}

  public get id() {
    return this.dto.id;
  }

  public get userId() {
    return this.dto.userId;
  }
}
