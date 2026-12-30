export const SqliteMigrations: string[] = [
  `CREATE TABLE IF NOT EXISTS QuickNote(
    id TEXT PRIMARY KEY NOT NULL,
    text TEXT NOT NULL,
    createdAt DATE NOT NULL,
    updatedAt DATE NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS SyncMetadata(
    id INTEGER PRIMARY KEY NOT NULL CHECK (id = 1),
    clientId TEXT NOT NULL,
    seq INTEGER NOT NULL DEFAULT 0
   )`,
  `CREATE TABLE IF NOT EXISTS SyncPendingMutation(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    args TEXT NOT NULL,
    baseSeq INTEGER NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS Task(
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    expectedDurationSeconds INTEGER NOT NULL,
    dueDate DATE NOT NULL,
    priority TEXT NOT NULL,
    completedAt DATE NULL,  
    createdAt DATE NOT NULL,
    updatedAt DATE NOT NULL
   )`
];