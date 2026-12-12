import { Injectable, OnModuleInit } from '@nestjs/common';
import { SyncEntityType } from '@repo-shared/contracts';

import { SyncEntityMutatorRegistry } from '../../../shared/sync/application/sync-entity-mutator.registry.ts';
import { SyncEntityMutatorPort } from '../../../shared/sync/ports/sync-entity-mutator.port.ts';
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

  async delete(userId: string, entityId: string): Promise<void> {
    await this.handler.handleDelete(
      new DeleteQuickNoteCommand({
        id: entityId,
        userId: userId,
      }),
    );
  }

  async insert(
    userId: string,
    entity: { id: string } & Record<string, any>,
  ): Promise<void> {
    await this.handler.handleCreate(
      new CreateQuickNoteCommand({
        userId: userId,
        ...(entity as {
          id: string;
          text: string;
        }),
      }),
    );
  }

  async update(
    userId: string,
    entity: { id: string } & Record<string, any>,
  ): Promise<void> {
    await this.handler.handleUpdate(
      new UpdateQuickNoteCommand({
        userId: userId,
        ...(entity as {
          id: string;
          text: string;
        }),
      }),
    );
  }
}
