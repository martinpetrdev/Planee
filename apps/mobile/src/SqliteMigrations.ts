export const SqliteMigrations: string[] = [
  `CREATE TABLE IF NOT EXISTS QuickNote(
    id TEXT PRIMARY KEY NOT NULL,
    text TEXT NOT NULL,
    createdAt DATE NOT NULL,
    updatedAt DATE NOT NULL
   )`,
];
