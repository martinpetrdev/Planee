export enum SyncEntityType {
	QuickNote = "quickNote",
	Task = "task"
}

export enum SyncMutationType {
	QuickNoteCreate = "quickNote.create",
	QuickNoteUpdate = "quickNote.update",
	QuickNoteDelete = "quickNote.delete",

	TaskCreate = "task.create"
}

export enum PatchType {
	Upsert = "upsert",
	Delete = "delete",
}
