import { Injectable, OnModuleInit } from '@nestjs/common';
import { SyncEntityType } from '@repo-shared/contracts';

import { SyncEntityMutatorRegistry } from '../../../shared/sync/application/sync-entity-mutator.registry.ts';
import {
  IConflict,
  SyncEntityMutatorPort,
} from '../../../shared/sync/ports/sync-entity-mutator.port.ts';
import { CreateTaskCommand } from '../commands/create-task.command.ts';
import { TaskCommandHandler } from '../handlers/task.command-handler.ts';

@Injectable()
export class TaskEntityMutator
  extends SyncEntityMutatorPort
  implements OnModuleInit
{
  entityType: SyncEntityType = SyncEntityType.Task;

  constructor(
    private readonly registry: SyncEntityMutatorRegistry,
    private readonly handler: TaskCommandHandler,
  ) {
    super();
  }

  onModuleInit(): any {
    this.registry.register(this);
  }

  update(
    userId: string,
    clientId: string,
    entity: { id: string } & Record<string, any>,
    conflict: IConflict,
  ): Promise<void> {
    throw new Error('Method not implemented.');
  }
  delete(
    userId: string,
    clientId: string,
    entityId: string,
    conflict: IConflict,
  ): Promise<void> {
    throw new Error('Method not implemented.');
  }

  async insert(
    userId: string,
    clientId: string,
    entity: { id: string } & Record<string, any>,
  ): Promise<void> {
    // Conflicts cannot happen

    await this.handler.handleCreate(
      new CreateTaskCommand({
        userId,
        clientId,
        ...(entity as {
          id: string;
          title: string;
          dueDate: string;
          expectedDurationSeconds: number;
          priority: string;
        }),
      }),
    );
  }
}
