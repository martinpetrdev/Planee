import {
  LocalStoragePort,
  TransactionHandler,
} from '@repo-shared/client-repos';
import { openDatabaseAsync, SQLiteDatabase } from 'expo-sqlite';

import { SqliteMigrations } from '@/SqliteMigrations.ts';

export class SqliteRepositoryLocalStorage extends LocalStoragePort {
  private _db: Promise<SQLiteDatabase> | null = null;
  private _migrationPromise: Promise<void> | null = null;
  private _transactionQueue: Promise<unknown> = Promise.resolve();

  // @ai/assisted(Claude Opus 5.5): Cached the open promise so concurrent callers share one connection.
  private async getDatabase() {
    this._db ??= openDatabaseAsync('planee-repository-localstorage');

    return await this._db;
  }

  // @ai/assisted(Claude Opus 5.5): Wipe drops every table instead of deleting the file, which native refuses while a reload still holds a connection.
  async wipe() {
    const db = await this.getDatabase();
    const tables = await db.getAllAsync<{ name: string }>(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'",
    );

    await db.withTransactionAsync(async () => {
      for (const { name } of tables) await db.execAsync(`DROP TABLE "${name}"`);
      await db.execAsync('PRAGMA user_version = 0');
    });

    this._migrationPromise = null;

    await this.applyMigrations();
  }

  async applyMigrations() {
    this._migrationPromise ??= this.migrate();

    return await this._migrationPromise;
  }

  // @ai/assisted(Claude Opus 5.5): Moved migrations out of a Promise constructor so errors reject instead of hanging.
  private async migrate() {
    const db = await this.getDatabase();
    const { user_version } = (await db.getFirstAsync<{
      user_version: number;
    }>('PRAGMA user_version'))!;
    if (user_version >= SqliteMigrations.length) return; // Everything applied

    let version = user_version;
    for (const migration of SqliteMigrations.slice(
      user_version,
      SqliteMigrations.length,
    )) {
      console.log(`Sqlite migrate: ${version + 1}`);

      await db.withTransactionAsync(async () => {
        await db.execAsync(migration);
        await db.runAsync(`PRAGMA user_version = ${++version}`);
      });
    }
  }

  async evaluate(sql: string, ...args: any[]): Promise<void> {
    const db = await this.getDatabase();

    await db.runAsync(sql, ...args);
  }

  async evaluateRaw(sql: string): Promise<void> {
    const db = await this.getDatabase();

    await db.execAsync(sql);
  }

  async evaluateSelect(sql: string, ...args: any[]): Promise<any[]> {
    const db = await this.getDatabase();

    return await db.getAllAsync(sql, ...args);
  }

  // @ai/assisted(Claude Opus 5.5): Queued transactions, because expo-sqlite cannot run two at once on one connection.
  transaction<T>(handler: TransactionHandler<T>): Promise<T> {
    const run = this._transactionQueue.then(() => this.runTransaction(handler));
    this._transactionQueue = run.catch(() => {});

    return run;
  }

  private async runTransaction<T>(handler: TransactionHandler<T>): Promise<T> {
    const db = await this.getDatabase();

    let result: T | null = null;
    await db.withTransactionAsync(async () => {
      result = await handler();
    });

    return result!;
  }
}

export const SharedSqliteLocalStorage = new SqliteRepositoryLocalStorage();
