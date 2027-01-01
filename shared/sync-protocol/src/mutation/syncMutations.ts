// @ai/created(Claude Opus 5.5): Mapped each mutation type to its entity type and commit type in one place.

import { SyncEntityType, SyncMutationType } from "@repo-shared/contracts";

import { CommitType } from "../commit/Commit.ts";

export const syncMutations: Record<
	SyncMutationType,
	{ entityType: SyncEntityType; commitType: CommitType }
> = {
	[SyncMutationType.QuickNoteCreate]: {
		entityType: SyncEntityType.QuickNote,
		commitType: CommitType.Create,
	},
	[SyncMutationType.QuickNoteUpdate]: {
		entityType: SyncEntityType.QuickNote,
		commitType: CommitType.Update,
	},
	[SyncMutationType.QuickNoteDelete]: {
		entityType: SyncEntityType.QuickNote,
		commitType: CommitType.Delete,
	},
	[SyncMutationType.TaskCreate]: {
		entityType: SyncEntityType.Task,
		commitType: CommitType.Create,
	},
	[SyncMutationType.TaskUpdate]: {
		entityType: SyncEntityType.Task,
		commitType: CommitType.Update,
	},
	[SyncMutationType.TaskDelete]: {
		entityType: SyncEntityType.Task,
		commitType: CommitType.Delete,
	},
};
