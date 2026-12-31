import { Injectable, OnModuleInit } from '@nestjs/common';
import { SyncEntityType, SyncMutationType } from '@repo-shared/contracts';

import { SyncEntityMutatorRegistry } from '../../../shared/sync/application/sync-entity-mutator.registry.ts';
import {
  IConflict,
  SyncEntityMutatorPort,
} from '../../../shared/sync/ports/sync-entity-mutator.port.ts';
import { CreateQuickNoteCommand } from '../commands/create-quick-note.command.ts';
import { DeleteQuickNoteCommand } from '../commands/delete-quick-note.command.ts';
import { UpdateQuickNoteCommand } from '../commands/update-quick-note.command.ts';
import { QuickNoteCommandHandler } from '../handlers/quick-note.command-handler.ts';

@Injectable()
export class QuickNoteEntityMutator
  extends SyncEntityMutatorPort
  implements OnModuleInit
{
  entityType: SyncEntityType = SyncEntityType.QuickNote;

  constructor(
    private readonly registry: SyncEntityMutatorRegistry,
    private readonly handler: QuickNoteCommandHandler,
  ) {
    super();
  }

  onModuleInit(): any {
    this.registry.register(this);
  }

  async insert(
    userId: string,
    clientId: string,
    entity: { id: string } & Record<string, any>,
  ): Promise<void> {
    // Conflicts cannot happen

    await this.handler.handleCreate(
      new CreateQuickNoteCommand({
        userId,
        clientId,
        ...(entity as {
          id: string;
          text: string;
        }),
      }),
    );
  }

  async update(
    userId: string,
    clientId: string,
    entity: { id: string } & Record<string, any>,
    conflict: IConflict,
  ): Promise<void> {
    // Deleted by another client, we don't need to update anything
    if (
      conflict.commits.some(
        (c) => c.mutationType === SyncMutationType.QuickNoteDelete,
      )
    )
      return;

    await this.handler.handleUpdate(
      new UpdateQuickNoteCommand({
        userId,
        clientId,
        ...(entity as {
          id: string;
          text: string;
        }),
      }),
    );
  }

  async delete(
    userId: string,
    clientId: string,
    entityId: string,
  ): Promise<void> {
    // Conflict resolution not needed

    await this.handler.handleDelete(
      new DeleteQuickNoteCommand({
        id: entityId,
        userId,
        clientId,
      }),
    );
  }
}
