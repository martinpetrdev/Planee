import { QuickNoteValidator } from '../validation/quick-note.validator.ts';
import { BaseQuickNote, IBaseQuickNoteData } from './base.quick-note.ts';

export interface INewQuickNoteData extends IBaseQuickNoteData {
  id?: string;
}

export class NewQuickNote extends BaseQuickNote<INewQuickNoteData> {
  public get id() {
    return this.data.id;
  }

  public static create(data: INewQuickNoteData) {
    QuickNoteValidator.validateText(data.text);

    return new NewQuickNote({
      id: data.id,
      text: data.text.trim(),
      userId: data.userId,
    });
  }
}
