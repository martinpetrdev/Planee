import { IConflict } from '../../../shared/sync/ports/sync-entity-mutator.port.ts';

interface IUpdateQuickNoteCommandDto {
  id: string;
  userId: string;
  text: string;
  clientId: string | null;
  syncConflict?: IConflict;
}

export class UpdateQuickNoteCommand {
  constructor(private readonly dto: IUpdateQuickNoteCommandDto) {}

  public get id() {
    return this.dto.id;
  }

  public get userId(): string {
    return this.dto.userId;
  }

  public get text() {
    return this.dto.text;
  }

  public get clientId() {
    return this.dto.clientId;
  }

  public get syncConflict() {
    return this.dto.syncConflict;
  }
}
