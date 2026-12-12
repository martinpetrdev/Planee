import { Injectable } from '@nestjs/common';
import { SyncEntityType } from '@repo-shared/contracts';

import { SyncEntitySourcePort } from '../ports/sync.entity-source.port.ts';

@Injectable()
export class SyncEntitySourceRegistry {
  private readonly sources: Map<SyncEntityType, SyncEntitySourcePort> =
    new Map();

  public register(cls: SyncEntitySourcePort) {
    this.sources.set(cls.entityType, cls);
  }

  public get(type: SyncEntityType) {
    return this.sources.get(type) ?? null;
  }
}
