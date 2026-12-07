import { LocalStoragePort } from '@repo-shared/client-repos';
import { openDatabaseAsync, SQLiteDatabase } from 'expo-sqlite';

export class SqliteRepositoryLocalStorage extends LocalStoragePort {
  private _db: SQLiteDatabase | null = null;

  private async getDatabase() {
    if (!this._db)
      this._db = await openDatabaseAsync('planee-repository-localstorage');

    return this._db!;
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
}
