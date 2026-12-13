export enum SyncEntityType {
	QuickNote = "quickNote",
}

export enum SyncMutationType {
	QuickNoteCreate = "quickNote.create",
	QuickNoteUpdate = "quickNote.update",
	QuickNoteDelete = "quickNote.delete",
}

export enum PatchType {
	Upsert = "upsert",
	Delete = "delete",
}
