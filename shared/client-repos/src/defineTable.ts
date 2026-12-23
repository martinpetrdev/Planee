export enum FieldType {
	Text = "TEXT",
	Integer = "INTEGER",
	Date = "DATE",
}

interface IFieldDefinition {
	isPrimaryKey?: boolean;
	type: FieldType;
	nullable?: boolean;
}

interface IExecutableSQL {
	sql: string;
	params: string[];
}

type ITableLookupParams<EntityType extends object> = {
	[key in keyof EntityType]: any;
};

export interface ITableDefinition {
	dropTable(): IExecutableSQL;
	insert(entity: any): IExecutableSQL;
	select(
		lookup: ITableLookupParams<any>,
		limit: number | null,
		cursor: string | null,
	): IExecutableSQL;
	selectAll(): IExecutableSQL;
	update(entity: any): IExecutableSQL;
	remove(entity: any): IExecutableSQL;
	upsert(entity: any): IExecutableSQL;
}

/**
 * **WARNING: VULNERABLE TO SQL INJECTION!
 * THIS MUST NEVER BE CALLED WITH ARGS FROM THE USER!** Except for individual closures returned by this function
 *
 * @param name
 * @param fieldDefs
 */
export function defineTable<EntityType extends object>(
	name: string,
	fieldDefs: Record<string, IFieldDefinition>,
): ITableDefinition {
	return {
		dropTable: () => ({
			sql: `DROP TABLE ${name}`,
			params: [],
		}),
		insert: (entity: EntityType) => ({
			sql: `INSERT INTO ${name}(${Object.keys(fieldDefs).join(", ")}) VALUES (${Object.keys(
				fieldDefs,
			)
				.map(() => "?")
				.join(", ")})`,
			params: Object.keys(fieldDefs).map(
				(key) => (entity as Record<string, any>)[key],
			),
		}),
		// @ai/assisted(Claude Opus 5.5): Fixed the dangling AND in the WHERE clause when lookup is empty and there is no cursor.
		select: (
			lookup: ITableLookupParams<EntityType>,
			limit: number,
			cursor: string | null,
		) => {
			const primaryKey = getPrimaryKey(fieldDefs);

			return {
				sql: `SELECT * FROM ${name} WHERE ${[
					"1=1",
					...Object.keys(lookup).map((k) => `${k} = ?`),
					cursor ? `${primaryKey} > ?` : null,
				]
					.filter((s) => s !== null)
					.join(
						" AND ",
					)} ORDER BY ${primaryKey} ${limit !== null ? "LIMIT ?" : ""}`,
				params: [
					...(Object.values(lookup) as string[]),
					cursor,
					...(limit !== null ? [limit] : []),
				]
					.filter((s) => s !== null)
					.map((s) => s.toString()),
			};
		},
		selectAll: () => ({
			sql: `SELECT * FROM ${name}`,
			params: [],
		}),
		update: (entity: any) => {
			const where = buildWhereId(fieldDefs, entity);

			return {
				sql: `UPDATE ${name} SET ${Object.keys(entity).map((k) => `${k} = ?`)} WHERE ${where.sql}`,
				params: [...(Object.values(entity) as string[]), ...where.params],
			};
		},
		upsert: (entity: any) => {
			const where = buildWhereId(fieldDefs, entity);

			return {
				sql: `INSERT OR REPLACE INTO ${name}(${Object.keys(fieldDefs).join(", ")}) VALUES(${Object.keys(
					fieldDefs,
				)
					.map(() => "?")
					.join(", ")})`,
				params: Object.keys(fieldDefs).map(
					(key) => (entity as Record<string, any>)[key],
				),
			};
		},
		remove: (entity: any) => {
			const where = buildWhereId(fieldDefs, entity);

			return {
				sql: `DELETE FROM ${name} WHERE ${where.sql}`,
				params: where.params,
			};
		},
	};
}

function getPrimaryKey(defs: Record<string, IFieldDefinition>): string {
	// biome-ignore lint/style/noNonNullAssertion: There must always be one
	return Object.keys(defs).find((k) => defs[k]?.isPrimaryKey)!;
}

function buildWhereId(defs: Record<string, IFieldDefinition>, entity: any) {
	const primaryKey = getPrimaryKey(defs);
	const primaryKeyValue = entity[primaryKey];

	return {
		sql: `${primaryKey} = ?`,
		params: [primaryKeyValue] as string[],
	};
}
