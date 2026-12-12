interface ICreateQuickNoteCommandDto {
  id?: string;
  userId: string;
  text: string;
  clientId: string | null;
}

export class CreateQuickNoteCommand {
  constructor(private readonly dto: ICreateQuickNoteCommandDto) {}

  public get id() {
    return this.dto.id;
  }

  public get text() {
    return this.dto.text;
  }

  public get userId() {
    return this.dto.userId;
  }

  public get clientId() {
    return this.dto.clientId;
  }
}
