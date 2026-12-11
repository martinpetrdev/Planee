import { Global, Module } from '@nestjs/common';

import { SyncCommandHandler } from './application/handlers/sync.command-handler.ts';
import { SyncEntitySourceRegistry } from './application/sync-entity-source.registry.ts';
import { DbSyncCommitRepository } from './infrastructure/db-sync-commit.repository.ts';
import { DbUserSyncSeqRepository } from './infrastructure/db-user-sync-seq.repository.ts';
import { SyncCommitRepositoryPort } from './ports/sync-commit-repository.port.ts';
import { UserSyncSeqRepositoryPort } from './ports/user-sync-seq-repository.port.ts';
import { SyncController } from './presentation/sync.controller.ts';

@Global()
@Module({
  providers: [
    SyncCommandHandler,
    {
      provide: UserSyncSeqRepositoryPort,
      useClass: DbUserSyncSeqRepository,
    },
    {
      provide: SyncCommitRepositoryPort,
      useClass: DbSyncCommitRepository,
    },
    SyncEntitySourceRegistry,
  ],
  controllers: [SyncController],
  exports: [SyncCommandHandler, SyncEntitySourceRegistry],
})
export class SyncModule {}
