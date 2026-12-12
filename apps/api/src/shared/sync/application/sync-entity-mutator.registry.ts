import { Injectable } from '@nestjs/common';
import { SyncEntityType } from '@repo-shared/contracts';

import { SyncEntityMutatorPort } from '../ports/sync-entity-mutator.port.ts';

@Injectable()
export class SyncEntityMutatorRegistry {
  private readonly mutators: Map<SyncEntityType, SyncEntityMutatorPort> =
    new Map();

  public register(cls: SyncEntityMutatorPort) {
    this.mutators.set(cls.entityType, cls);
  }

  public get(mutationType: SyncEntityType) {
    return this.mutators.get(mutationType) ?? null;
  }
}
