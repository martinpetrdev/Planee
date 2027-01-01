export type TransactionHandler<T> = () => Promise<T>;

export abstract class LocalStoragePort {
	abstract evaluateRaw(sql: string): Promise<void>;
	abstract evaluate(sql: string, ...args: any[]): Promise<void>;
	abstract evaluateSelect(sql: string, ...args: any[]): Promise<any[]>;
	abstract applyMigrations(): Promise<void>;
	abstract wipe(): Promise<void>;
	abstract transaction<T>(handler: TransactionHandler<T>): Promise<T>;
}
