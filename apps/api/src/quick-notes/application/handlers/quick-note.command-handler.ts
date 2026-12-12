import { Injectable } from '@nestjs/common';
import { SyncEntityType, SyncMutationType } from '@repo-shared/contracts';

import { EventDispatcher } from '../../../shared/events/application/event.dispatcher.ts';
import { UnitOfWorkPort } from '../../../shared/ports/unit-of-work.port.ts';
import { RecordSyncCommitCommand } from '../../../shared/sync/application/commands/record-sync-commit.command.ts';
import { SyncCommandHandler } from '../../../shared/sync/application/handlers/sync.command-handler.ts';
import { QuickNoteNotFoundException } from '../../domain/exceptions/quick-note-not-found.exception.ts';
import { NewQuickNote } from '../../domain/models/new.quick-note.ts';
import { UpdatedQuickNote } from '../../domain/models/updated.quick-note.ts';
import { QuickNoteRepositoryPort } from '../../ports/quick-note-repository.port.ts';
import { CreateQuickNoteCommand } from '../commands/create-quick-note.command.ts';
import { DeleteQuickNoteCommand } from '../commands/delete-quick-note.command.ts';
import { ListQuickNoteCommand } from '../commands/list-quick-note.command.ts';
import { UpdateQuickNoteCommand } from '../commands/update-quick-note.command.ts';
import { QuickNoteCreatedEvent } from '../events/quick-note-created.event.ts';
import { QuickNoteDeletedEvent } from '../events/quick-note-deleted.event.ts';
import { QuickNoteUpdatedEvent } from '../events/quick-note-updated.event.ts';

@Injectable()
export class QuickNoteCommandHandler {
  constructor(
    private readonly uow: UnitOfWorkPort,
    private readonly repository: QuickNoteRepositoryPort,
    private readonly events: EventDispatcher,
    private readonly sync: SyncCommandHandler,
  ) {}

  public async handleCreate(command: CreateQuickNoteCommand) {
    const insertedEntity = await this.uow.execute(async () => {
      const insertedEntity = await this.repository.insert(
        NewQuickNote.create({
          id: command.id,
          text: command.text,
          userId: command.userId,
        }),
      );

      await this.sync.record(
        new RecordSyncCommitCommand({
          userId: command.userId,
          entityId: insertedEntity.id,
          entityType: SyncEntityType.QuickNote,
          mutationType: SyncMutationType.QuickNoteCreate,
          clientId: command.clientId,
          args: insertedEntity.toObject(),
        }),
      );

      return insertedEntity;
    });

    await this.events.publish(
      new QuickNoteCreatedEvent({
        id: insertedEntity.id,
        userId: insertedEntity.userId,
      }),
    );

    return insertedEntity;
  }

  public async handleList(command: ListQuickNoteCommand) {
    return await this.repository.list(command.userId);
  }

  public async handleUpdate(command: UpdateQuickNoteCommand) {
    // Conflict resolution: last write wins
    // TODO: Update conflict resolution to ask the user which version is correct

    const updatedEntity = await this.uow.execute(async () => {
      const updatedEntity = await this.repository
        .update(
          UpdatedQuickNote.create({
            id: command.id,
            userId: command.userId,
            text: command.text,
          }),
        )
        .catch(() => {
          throw new QuickNoteNotFoundException(command.id);
        });

      await this.sync.record(
        new RecordSyncCommitCommand({
          userId: command.userId,
          entityId: updatedEntity.id,
          entityType: SyncEntityType.QuickNote,
          mutationType: SyncMutationType.QuickNoteUpdate,
          clientId: command.clientId,
          args: {
            text: updatedEntity.text,
            updatedAt: updatedEntity.updatedAt,
          },
        }),
      );

      return updatedEntity;
    });

    await this.events.publish(
      new QuickNoteUpdatedEvent({
        id: updatedEntity.id,
        userId: updatedEntity.userId,
      }),
    );

    return updatedEntity;
  }

  public async handleDelete(command: DeleteQuickNoteCommand) {
    await this.uow.execute(async () => {
      await this.repository
        .delete({
          quickNoteId: command.id,
          userId: command.userId,
        })
        .catch(() => {
          throw new QuickNoteNotFoundException(command.id);
        });

      await this.sync.record(
        new RecordSyncCommitCommand({
          userId: command.userId,
          entityId: command.id,
          entityType: SyncEntityType.QuickNote,
          mutationType: SyncMutationType.QuickNoteDelete,
          clientId: command.clientId,
          args: {},
        }),
      );
    });

    await this.events.publish(
      new QuickNoteDeletedEvent({
        id: command.id,
        userId: command.userId,
      }),
    );
  }
}
