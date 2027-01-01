import { Injectable } from '@nestjs/common';
import { TaskPriority as DomainTaskPriority } from '@repo-shared/contracts';
import { Prisma, Task, TaskPriority } from '@repo-shared/database';

import { UnitOfWorkPort } from '../../../shared/ports/unit-of-work.port.ts';
import { ExistingTask } from '../../domain/models/existing.task.ts';
import { NewTask } from '../../domain/models/new.task.ts';
import { UpdatedTask } from '../../domain/models/updated.task.ts';
import {
  ITaskRepositoryCompletionSelectors,
  ITaskRepositoryDeletionSelectors,
  ITaskRepositoryFindOneSelectors,
  TaskRepositoryPort,
} from '../../ports/task-repository.port.ts';

@Injectable()
export class DbTaskRepository extends TaskRepositoryPort {
  constructor(private readonly uow: UnitOfWorkPort) {
    super();
  }

  private get db() {
    return this.uow.getClient<Prisma.TransactionClient>();
  }

  async insert(newTask: NewTask): Promise<ExistingTask> {
    const insertedEntity = await this.db.task.create({
      data: {
        id: newTask.id,
        name: newTask.title,
        dueDate: newTask.dueDate,
        expectedDuration: newTask.expectedDurationSeconds,
        priority: this.domainToPrismaTaskPriority(newTask.priority),
        userId: newTask.userId,
      },
    });

    return this.prismaToDomainModel(insertedEntity);
  }

  async update(updatedTask: UpdatedTask): Promise<ExistingTask> {
    const updatedEntity = await this.db.task.update({
      data: {
        name: updatedTask.title,
        dueDate: updatedTask.dueDate,
        expectedDuration: updatedTask.expectedDurationSeconds,
        priority: this.domainToPrismaTaskPriority(updatedTask.priority),
      },
      where: {
        id: updatedTask.id,
        userId: updatedTask.userId,
      },
    });

    return this.prismaToDomainModel(updatedEntity);
  }

  async delete(selectors: ITaskRepositoryDeletionSelectors): Promise<void> {
    await this.db.task.delete({
      where: {
        id: selectors.taskId,
        userId: selectors.userId,
      },
    });
  }

  async findByIds(userId: string, ids: string[]): Promise<ExistingTask[]> {
    const entities = await this.db.task.findMany({
      where: {
        userId: userId,
        id: {
          in: ids,
        },
      },
    });

    return entities.map((entity) => this.prismaToDomainModel(entity));
  }

  async findOne(
    selectors: ITaskRepositoryFindOneSelectors,
  ): Promise<ExistingTask | null> {
    const entity = await this.db.task.findFirst({
      where: {
        id: selectors.taskId,
        userId: selectors.userId,
      },
    });

    return entity ? this.prismaToDomainModel(entity) : null;
  }

  async setCompletion(
    selectors: ITaskRepositoryCompletionSelectors,
    completedAt: string | null,
  ): Promise<ExistingTask> {
    const updatedEntity = await this.db.task.update({
      data: {
        completedAt: completedAt,
      },
      where: {
        id: selectors.taskId,
        userId: selectors.userId,
      },
    });

    return this.prismaToDomainModel(updatedEntity);
  }

  private domainToPrismaTaskPriority(domain: DomainTaskPriority): TaskPriority {
    return {
      [DomainTaskPriority.Low]: TaskPriority.LOW,
      [DomainTaskPriority.Medium]: TaskPriority.MEDIUM,
      [DomainTaskPriority.High]: TaskPriority.HIGH,
    }[domain];
  }

  private prismaToDomainTaskPriority(prisma: TaskPriority): DomainTaskPriority {
    return {
      [TaskPriority.LOW]: DomainTaskPriority.Low,
      [TaskPriority.MEDIUM]: DomainTaskPriority.Medium,
      [TaskPriority.HIGH]: DomainTaskPriority.High,
    }[prisma];
  }

  private prismaToDomainModel(prismaModel: Task): ExistingTask {
    return ExistingTask.fromPersistence({
      ...prismaModel,
      title: prismaModel.name,
      expectedDurationSeconds: prismaModel.expectedDuration,
      priority: this.prismaToDomainTaskPriority(prismaModel.priority),
    });
  }
}
