import { type Commit, CommitType } from "../commit/Commit.ts";
import { Patch, PatchType } from "./Patch.ts";
import { PatchPack } from "./PatchPack.ts";

type EntitySource = (
	userId: string,
	ids: string[],
) => Promise<({ id: string } & Record<string, any>)[]>;

export class PatchBuilder {
	constructor(
		private readonly userId: string,
		private readonly commits: Commit[],
		private readonly lookupFunctions: Record<string, EntitySource>,
	) {}

	public async generate(newSeq: bigint) {
		const commitsByEntityId = this.sortCommitsByEntityIds(this.commits);
		const commitedEntityIds = commitsByEntityId.keys();

		const patches: Patch[] = [];

		for (const commitedEntityId of commitedEntityIds) {
			const patch = await this.generatePatchForEntity(
				// biome-ignore lint/style/noNonNullAssertion: We loop over the keys, so it must be there
				commitsByEntityId.get(commitedEntityId)!,
			);
			if (patch) patches.push(patch);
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

	// TODO: Remove code duplicity
	private async generatePatchForEntity(commits: Commit[]) {
		if (commits.length === 0) return null;

		const deleteCommit = commits.find(
			(commit) => commit.type === CommitType.Delete,
		);
		const createCommit = commits.find(
			(commit) => commit.type === CommitType.Create,
		);
		const updateCommits = commits.filter(
			(commit) => commit.type === CommitType.Update,
		);
		const oneUpdate = updateCommits[0];

		// If there is create and delete, we don't need to do anything
		if (createCommit && deleteCommit) return null;

		// If there is a delete, we can ignore everything else
		if (deleteCommit) return this.getDeletePatch(deleteCommit);

		// If there is a create, apply all updates and return create
		if (createCommit) {
			const entities = await this.lookupFunctions[createCommit.entityType]?.(
				this.userId,
				[createCommit.entityId],
			);
			if (!entities || entities.length === 0)
				return this.getDeletePatch(createCommit);

			// biome-ignore lint/style/noNonNullAssertion: Already checked that length >= 1
			return this.getCreatePatch(createCommit, entities[0]!);
		}

		if (!oneUpdate) return null;

		// If there are only updates, apply them
		const entities = await this.lookupFunctions[oneUpdate.entityType]?.(
			this.userId,
			[oneUpdate.entityId],
		);
		if (!entities || entities.length === 0)
			return this.getDeletePatch(oneUpdate);

		// biome-ignore lint/style/noNonNullAssertion: Already checked that length >= 1
		return this.getUpdatePatch(oneUpdate, entities[0]!);
	}

	/**
	 * Supports only the depth of 1, nested objects are treated as whole values, not joined
	 *
	 * @param commits
	 * @private
	 */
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

	private getDeletePatch(commit: Commit) {
		return new Patch({
			type: PatchType.Delete,
			entityType: commit.entityType,
			entityId: commit.entityId,
			clientId: commit.clientId,
			body: {},
		});
	}

	private getCreatePatch(
		commit: Commit,
		entity: { id: string } & Record<string, any>,
	) {
		return new Patch({
			type: PatchType.Create,
			entityType: commit.entityType,
			entityId: commit.entityId,
			clientId: commit.clientId,
			body: entity,
		});
	}

	private getUpdatePatch(
		commit: Commit,
		entity: { id: string } & Record<string, any>,
	) {
		return new Patch({
			type: PatchType.Update,
			entityType: commit.entityType,
			entityId: commit.entityId,
			clientId: commit.clientId,
			body: entity,
		});
	}
}
