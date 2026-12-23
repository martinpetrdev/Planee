import {
  defineTable,
  FieldType,
  RepositoryPort,
  useRepositoryManager,
} from '@repo-shared/client-repos';

import { SharedSqliteLocalStorage } from '@/SqliteRepositoryLocalStorage.ts';

const quickNoteTable = defineTable('QuickNote', {
  id: {
    type: FieldType.Text,
    isPrimaryKey: true,
  },
  text: {
    type: FieldType.Text,
  },
  createdAt: {
    type: FieldType.Date,
  },
  updatedAt: {
    type: FieldType.Date,
  },
});

export interface IQuickNoteRepositoryItem {
  id: string;
  text: string;
  createdAt: string;
  updatedAt: string;
}

export class QuickNoteRepository extends RepositoryPort<IQuickNoteRepositoryItem> {
  public static readonly name = 'QuickNote';

  constructor() {
    super({
      localStorage: SharedSqliteLocalStorage,
      tableDefinition: quickNoteTable,
    });
  }

  async removeById(id: string): Promise<void> {
    const entity = await this.findOne({
      where: { id },
    });
    if (!entity) return;

    await this.remove(entity);
  }
}

export function useQuickNoteRepository(): QuickNoteRepository {
  const mgr = useRepositoryManager();

  return mgr.getRepository('QuickNote')! as QuickNoteRepository;
}
