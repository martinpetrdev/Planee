import { Module } from '@nestjs/common';

import { SyncEntitySourcePort } from '../shared/sync/ports/sync.entity-source.port.ts';
import { SyncEntityMutatorPort } from '../shared/sync/ports/sync-entity-mutator.port.ts';
import { TaskEntityMutator } from './application/entity-mutators/task.entity-mutator.ts';
import { TaskEntitySource } from './application/entity-sources/task.entity-source.ts';
import { TaskCommandHandler } from './application/handlers/task.command-handler.ts';
import { DbTaskRepository } from './infrastructure/persistence/db-task.repository.ts';
import { TaskRepositoryPort } from './ports/task-repository.port.ts';
import { TaskController } from './presentation/task.controller.ts';

@Module({
  providers: [
    TaskCommandHandler,
    {
      provide: TaskRepositoryPort,
      useClass: DbTaskRepository,
    },
    {
      provide: SyncEntitySourcePort,
      useClass: TaskEntitySource,
    },
    {
      provide: SyncEntityMutatorPort,
      useClass: TaskEntityMutator,
    },
  ],
  controllers: [TaskController],
})
export class TasksModule {}
