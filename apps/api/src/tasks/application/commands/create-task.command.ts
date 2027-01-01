interface ICreateTaskDto {
  id?: string;
  title: string;
  priority: string;
  dueDate: string;
  expectedDurationSeconds: number;
  userId: string;
  clientId: string | null;
}

export class CreateTaskCommand {
  constructor(private readonly dto: ICreateTaskDto) {}

  public get id() {
    return this.dto.id;
  }

  public get title() {
    return this.dto.title;
  }

  public get priority() {
    return this.dto.priority;
  }

  public get dueDate() {
    return this.dto.dueDate;
  }

  public get expectedDurationSeconds() {
    return this.dto.expectedDurationSeconds;
  }

  public get userId() {
    return this.dto.userId;
  }

  public get clientId() {
    return this.dto.clientId;
  }
}
