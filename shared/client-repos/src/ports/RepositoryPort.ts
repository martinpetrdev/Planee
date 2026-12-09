import type { ITableDefinition } from "../defineTable.ts";
import type { LocalStoragePort } from "./LocalStoragePort.ts";

type LookupObject<EntityType extends object> = Partial<{
	[key in keyof EntityType]: EntityType[key];
}>;

export interface IFindParams<EntityType extends object> {
	where?: LookupObject<EntityType>;
	limit: number;
	cursor?: any | null;
}

type IFindOneParams<EntityType extends object> = Omit<
	IFindParams<EntityType>,
	"limit"
>;

export abstract class RepositoryPort<EntityType extends object> {
	protected constructor(
		private readonly options: {
			localStorage: LocalStoragePort;
			tableDefinition: ITableDefinition;
		},
	) {}

	async ensureCreated(): Promise<void> {
		await this.options.localStorage.evaluateRaw(`
PRAGMA journal_mode = WAL;

${this.options.tableDefinition.dropTable().sql /* TODO: Remove after adding migrations */};
${this.options.tableDefinition.createTable().sql};
`);
	}

	async insert(entity: EntityType): Promise<void> {
		const cmd = this.options.tableDefinition.insert(entity);

		await this.options.localStorage.evaluate(cmd.sql, ...cmd.params);
	}

	async remove(entity: EntityType): Promise<void> {
		const cmd = this.options.tableDefinition.remove(entity);

		await this.options.localStorage.evaluate(cmd.sql, ...cmd.params);
	}

	async update(entity: EntityType): Promise<void> {
		const cmd = this.options.tableDefinition.update(entity);

		await this.options.localStorage.evaluate(cmd.sql, ...cmd.params);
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
			params.limit,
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
}
