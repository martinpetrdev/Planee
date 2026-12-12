import type { SyncEntityType } from "@repo-shared/contracts";
import { type Commit, CommitType } from "../commit/Commit.ts";
import { Patch, PatchType } from "./Patch.ts";
import { PatchPack } from "./PatchPack.ts";

type EntityLookup = (
	entityType: SyncEntityType,
	ids: string[],
) => Promise<({ id: string } & Record<string, any>)[]>;

export class PatchBuilder {
	constructor(
		private readonly commits: Commit[],
		private readonly lookup: EntityLookup,
	) {}

	public async generate(newSeq: bigint) {
		const commitsByEntityId = this.sortCommitsByEntityIds(this.commits);
		const commitedEntityIds = commitsByEntityId.keys();

		const lookedUpEntities = await this.lookupEntities(this.commits);

		const patches: Patch[] = [];
		for (const commitedEntityId of commitedEntityIds) {
			const ownCommits = commitsByEntityId.get(commitedEntityId);
			if (!ownCommits) continue;

			// biome-ignore lint/style/noNonNullAssertion: First item must be there, we just checked there is at least one
			const firstCommit = ownCommits[0]!;
			// biome-ignore lint/style/noNonNullAssertion: Last item must be there, because there is at least one
			const lastCommit = ownCommits[ownCommits.length - 1]!;
			const entityRow =
				lookedUpEntities[firstCommit.entityType]?.[firstCommit.entityId];

			// We don't need to check for create, because create yields
			// the same upsert as update. Create + delete in the same diff
			// yields delete, because it's harmless when it's useless, but
			// can prevent duplicate entities on client
			const hasDelete = ownCommits.some(
				(commit) => commit.type === CommitType.Delete,
			);
			if (hasDelete || !entityRow)
				patches.push(
					new Patch({
						type: PatchType.Delete,
						entityType: firstCommit.entityType,
						entityId: firstCommit.entityId,
						clientId: lastCommit.clientId,
						body: {},
					}),
				);
			else
				patches.push(
					new Patch({
						type: PatchType.Upsert,
						entityType: firstCommit.entityType,
						entityId: firstCommit.entityId,
						clientId: lastCommit.clientId,
						body: entityRow,
					}),
				);
		}

		const pack = new PatchPack({
			patches: patches,
			seq: newSeq,
		});

		return pack.toJson();
	}

	private sortCommitsByEntityIds(commits: Commit[]) {
		const output = new Map<string, Commit[]>();

		for (const commit of commits) {
			if (!output.has(commit.entityId)) output.set(commit.entityId, []);

			// biome-ignore lint/style/noNonNullAssertion: We just made sure it's there
			output.set(commit.entityId, [...output.get(commit.entityId)!, commit]);
		}

		return output;
	}

	private async lookupEntities(commits: Commit[]) {
		const uniqueTypes = [...new Set(commits.map((c) => c.entityType))];

		const output: Partial<
			Record<SyncEntityType, Record<string, Record<string, any>>>
		> = {};
		for (const type of uniqueTypes) {
			const uniqueIds = [
				...new Set(
					commits.filter((c) => c.entityType === type).map((c) => c.entityId),
				),
			];

			const entities = await this.lookup(type, uniqueIds);
			output[type] = Object.fromEntries(entities.map((e) => [e.id, e]));
		}

		return output;
	}

	/**
	 * Supports only the depth of 1, nested objects are treated as whole values, not joined
	 *
	 * @param commits
	 * @private
	 */
	// TODO: Remove, this is dead code
	private joinUpdateCommits(commits: Commit[]) {
		const result: Record<string, any> = {};
		const sortedCommits = commits.sort((a, b) => (a.seq < b.seq ? -1 : 1));

		for (const commit of sortedCommits) {
			Object.keys(commit.args).forEach((key) => {
				result[key] = commit.args[key];
			});
		}

		return result;
	}
}
