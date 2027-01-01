import { Injectable } from '@nestjs/common';
import {
  SyncEntityType,
  SyncMutationType,
  TaskPriority,
} from '@repo-shared/contracts';

import { EventDispatcher } from '../../../shared/events/application/event.dispatcher.ts';
import { UnitOfWorkPort } from '../../../shared/ports/unit-of-work.port.ts';
import { RecordSyncCommitCommand } from '../../../shared/sync/application/commands/record-sync-commit.command.ts';
import { SyncCommandHandler } from '../../../shared/sync/application/handlers/sync.command-handler.ts';
import { TaskNotFoundException } from '../../domain/exceptions/task-not-found.exception.ts';
import { NewTask } from '../../domain/models/new.task.ts';
import { UpdatedTask } from '../../domain/models/updated.task.ts';
import { TaskRepositoryPort } from '../../ports/task-repository.port.ts';
import { CreateTaskCommand } from '../commands/create-task.command.ts';
import { DeleteTaskCommand } from '../commands/delete-task.command.ts';
import { GetTaskCommand } from '../commands/get-task.command.ts';
import { SetTaskCompletionCommand } from '../commands/set-task-completion.command.ts';
import { UpdateTaskCommand } from '../commands/update-task.command.ts';
import { TaskCreatedEvent } from '../events/task-created.event.ts';
import { TaskDeletedEvent } from '../events/task-deleted.event.ts';
import { TaskUpdatedEvent } from '../events/task-updated.event.ts';

@Injectable()
export class TaskCommandHandler {
  constructor(
    private readonly uow: UnitOfWorkPort,
    private readonly events: EventDispatcher,
    private readonly sync: SyncCommandHandler,
    private readonly repository: TaskRepositoryPort,
  ) {}

  public async handleCreate(command: CreateTaskCommand) {
    const insertedEntity = await this.uow.execute(async () => {
      const insertedEntity = await this.repository.insert(
        NewTask.create({
          id: command.id,
          title: command.title,
          dueDate: new Date(command.dueDate),
          expectedDurationSeconds: command.expectedDurationSeconds,
          priority: command.priority as TaskPriority,
          userId: command.userId,
        }),
      );

      await this.sync.record(
        new RecordSyncCommitCommand({
          userId: command.userId,
          entityId: insertedEntity.id,
          entityType: SyncEntityType.Task,
          mutationType: SyncMutationType.TaskCreate,
          clientId: command.clientId,
          args: insertedEntity.toObject(),
        }),
      );

      return insertedEntity;
    });

    await this.events.publish(
      new TaskCreatedEvent({
        id: insertedEntity.id,
        userId: insertedEntity.userId,
      }),
    );

    return insertedEntity;
  }

  // Task completion is set in setCompletion, this does not modify it.
  public async handleUpdate(command: UpdateTaskCommand) {
    // Conflict resolution: last write wins
    // TODO: Update conflict resolution to ask the user which version is correct

    const updatedEntity = await this.uow.execute(async () => {
      const updatedEntity = await this.repository
        .update(
          UpdatedTask.create({
            id: command.id,
            title: command.title,
            dueDate: new Date(command.dueDate),
            expectedDurationSeconds: command.expectedDurationSeconds,
            priority: command.priority as TaskPriority,
            userId: command.userId,
          }),
        )
        .catch(() => {
          throw new TaskNotFoundException(command.id);
        });

      await this.sync.record(
        new RecordSyncCommitCommand({
          userId: command.userId,
          entityId: updatedEntity.id,
          entityType: SyncEntityType.Task,
          mutationType: SyncMutationType.TaskUpdate,
          clientId: command.clientId,
          args: updatedEntity.toObject(), // TODO: Switch to partial diffs
        }),
      );

      return updatedEntity;
    });

    await this.events.publish(
      new TaskUpdatedEvent({
        id: updatedEntity.id,
        userId: updatedEntity.userId,
      }),
    );

    return updatedEntity;
  }

  // IMPORTANT: Add anti-tampering protection if this ever needs to guarantee "task overdue" duration
  public async handleSetCompletion(command: SetTaskCompletionCommand) {
    // Conflict resolution: last write wins
    // TODO: Update conflict resolution to take the last unchanged value

    const updatedEntity = await this.uow.execute(async () => {
      const updatedEntity = await this.repository
        .setCompletion(
          {
            taskId: command.id,
            userId: command.userId,
          },
          command.completedAt,
        )
        .catch(() => {
          throw new TaskNotFoundException(command.id);
        });

      await this.sync.record(
        new RecordSyncCommitCommand({
          userId: command.userId,
          entityId: updatedEntity.id,
          entityType: SyncEntityType.Task,
          mutationType: SyncMutationType.TaskUpdate,
          clientId: command.clientId,
          args: {
            completedAt: updatedEntity.completedAt,
          },
        }),
      );

      return updatedEntity;
    });

    await this.events.publish(
      new TaskUpdatedEvent({
        id: updatedEntity.id,
        userId: updatedEntity.userId,
      }),
    );

    return updatedEntity;
  }

  public async handleDelete(command: DeleteTaskCommand) {
    await this.uow.execute(async () => {
      await this.repository
        .delete({
          taskId: command.id,
          userId: command.userId,
        })
        .catch(() => {
          throw new TaskNotFoundException(command.id);
        });

      await this.sync.record(
        new RecordSyncCommitCommand({
          userId: command.userId,
          entityId: command.id,
          entityType: SyncEntityType.Task,
          mutationType: SyncMutationType.TaskDelete,
          clientId: command.clientId,
          args: {},
        }),
      );
    });

    await this.events.publish(
      new TaskDeletedEvent({
        id: command.id,
        userId: command.userId,
      }),
    );
  }

  public async handleGet(command: GetTaskCommand) {
    const entity = await this.repository.findOne({
      taskId: command.id,
      userId: command.userId,
    });
    if (!entity) throw new TaskNotFoundException(command.id);

    return entity;
  }
}
