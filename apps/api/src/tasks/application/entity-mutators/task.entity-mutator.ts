import { Injectable, OnModuleInit } from '@nestjs/common';
import { SyncEntityType, SyncMutationType } from '@repo-shared/contracts';

import { SyncEntityMutatorRegistry } from '../../../shared/sync/application/sync-entity-mutator.registry.ts';
import {
  IConflict,
  SyncEntityMutatorPort,
} from '../../../shared/sync/ports/sync-entity-mutator.port.ts';
import { CreateTaskCommand } from '../commands/create-task.command.ts';
import { DeleteTaskCommand } from '../commands/delete-task.command.ts';
import { GetTaskCommand } from '../commands/get-task.command.ts';
import { SetTaskCompletionCommand } from '../commands/set-task-completion.command.ts';
import { UpdateTaskCommand } from '../commands/update-task.command.ts';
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

  async update(
    userId: string,
    clientId: string,
    entity: { id: string } & Record<string, any>,
    conflict: IConflict,
  ): Promise<void> {
    // Deleted by another client, we don't need to update anything
    if (
      conflict.commits.some(
        (c) => c.mutationType === SyncMutationType.TaskDelete,
      )
    )
      return;

    const current = await this.handler.handleGet(
      new GetTaskCommand({
        id: entity.id,
        userId,
      }),
    );

    if ('completedAt' in entity && entity.completedAt !== current.completedAt)
      await this.handler.handleSetCompletion(
        new SetTaskCompletionCommand({
          id: entity.id,
          userId,
          clientId,
          completedAt: entity.completedAt,
        }),
      );

    await this.handler.handleUpdate(
      new UpdateTaskCommand({
        userId,
        clientId,
        ...(entity as {
          id: string;
          title: string;
          dueDate: string;
          expectedDurationSeconds: number;
          priority: string;
          createdAt: string;
          updatedAt: string;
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
      new DeleteTaskCommand({
        id: entityId,
        userId,
        clientId,
      }),
    );
  }
}
