import { Module } from '@nestjs/common';

import { SyncEntitySourcePort } from '../shared/sync/ports/sync.entity-source.port.ts';
import { SyncEntityMutatorPort } from '../shared/sync/ports/sync-entity-mutator.port.ts';
import { QuickNoteEntityMutator } from './application/entity-mutators/quick-note.entity-mutator.ts';
import { QuickNoteEntitySource } from './application/entity-sources/quick-note.entity-source.ts';
import { QuickNoteCommandHandler } from './application/handlers/quick-note.command-handler.ts';
import { DbQuickNoteRepository } from './infrastructure/persistence/db-quick-note.repository.ts';
import { QuickNoteRepositoryPort } from './ports/quick-note-repository.port.ts';
import { QuickNoteController } from './presentation/quick-note.controller.ts';
import { QuickNoteMcp } from './presentation/quick-note.mcp.ts';

@Module({
  providers: [
    QuickNoteCommandHandler,
    {
      provide: QuickNoteRepositoryPort,
      useClass: DbQuickNoteRepository,
    },
    {
      provide: SyncEntitySourcePort,
      useClass: QuickNoteEntitySource,
    },
    {
      provide: SyncEntityMutatorPort,
      useClass: QuickNoteEntityMutator,
    },
    QuickNoteMcp,
  ],
  controllers: [QuickNoteController],
})
export class QuickNotesModule {}
