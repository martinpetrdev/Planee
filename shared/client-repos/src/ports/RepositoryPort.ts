import type { ITableDefinition } from "../defineTable.ts";
import type {
	LocalStoragePort,
	TransactionHandler,
} from "./LocalStoragePort.ts";

type LookupObject<EntityType extends object> = Partial<{
	[key in keyof EntityType]: EntityType[key];
}>;

type MutationEventCallback<EntityType extends object> = () => void;

export interface IFindParams<EntityType extends object> {
	where?: LookupObject<EntityType>;
	limit?: number;
	cursor?: any | null;
}

type IFindOneParams<EntityType extends object> = Omit<
	IFindParams<EntityType>,
	"limit"
>;

export abstract class RepositoryPort<EntityType extends object> {
	private readonly _mutationEventListeners = new Set<
		MutationEventCallback<EntityType>
	>();

	protected constructor(
		private readonly options: {
			localStorage: LocalStoragePort;
			tableDefinition: ITableDefinition;
		},
	) {}

	async transaction<T>(handler: TransactionHandler<T>): Promise<T> {
		return this.options.localStorage.transaction<T>(handler);
	}

	async executeSql(sql: string, ...args: any[]): Promise<void> {
		await this.options.localStorage.evaluate(sql, ...args);
	}

	async ensureCreated(): Promise<void> {
		await this.options.localStorage.evaluateRaw(`PRAGMA journal_mode = WAL;`);
		await this.options.localStorage.applyMigrations();
	}

	async insert(entity: EntityType): Promise<void> {
		const cmd = this.options.tableDefinition.insert(entity);

		await this.options.localStorage.evaluate(cmd.sql, ...cmd.params);
		this.fireMutationEvent();
	}

	async remove(entity: EntityType): Promise<void> {
		const cmd = this.options.tableDefinition.remove(entity);

		await this.options.localStorage.evaluate(cmd.sql, ...cmd.params);
		this.fireMutationEvent();
	}

	async update(entity: EntityType): Promise<void> {
		const cmd = this.options.tableDefinition.update(entity);

		await this.options.localStorage.evaluate(cmd.sql, ...cmd.params);
		this.fireMutationEvent();
	}

	async upsert(entity: EntityType): Promise<void> {
		const cmd = this.options.tableDefinition.upsert(entity);

		await this.options.localStorage.evaluate(cmd.sql, ...cmd.params);
		this.fireMutationEvent();
	}

	async findOne(
		params: IFindOneParams<EntityType>,
	): Promise<EntityType | null> {
		const result = await this.find({
			...params,
			limit: 1,
		});

		return result[0] ?? null;
	}

	async find(params: IFindParams<EntityType>): Promise<EntityType[]> {
		const cmd = this.options.tableDefinition.select(
			params.where ?? {},
			params.limit ?? null,
			params.cursor ?? null,
		);

		return await this.options.localStorage.evaluateSelect(
			cmd.sql,
			...cmd.params,
		);
	}

	async dump(): Promise<void> {
		const cmd = this.options.tableDefinition.selectAll();

		const result = await this.options.localStorage.evaluateSelect(
			cmd.sql,
			...cmd.params,
		);

		console.log(result);
	}

	protected fireMutationEvent() {
		this._mutationEventListeners.forEach((cb) => {
			cb();
		});
	}

	onMutation(cb: MutationEventCallback<EntityType>) {
		this._mutationEventListeners.add(cb);

		return () => {
			this._mutationEventListeners.delete(cb);
		};
	}
}
