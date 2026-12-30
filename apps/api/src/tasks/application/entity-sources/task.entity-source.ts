import { Injectable, OnModuleInit } from '@nestjs/common';
import { SyncEntityType } from '@repo-shared/contracts';

import { SyncEntitySourceRegistry } from '../../../shared/sync/application/sync-entity-source.registry.ts';
import { SyncEntitySourcePort } from '../../../shared/sync/ports/sync.entity-source.port.ts';
import { TaskRepositoryPort } from '../../ports/task-repository.port.ts';

@Injectable()
export class TaskEntitySource
  extends SyncEntitySourcePort
  implements OnModuleInit
{
  public entityType: SyncEntityType = SyncEntityType.Task;

  constructor(
    private readonly repository: TaskRepositoryPort,
    private readonly registry: SyncEntitySourceRegistry,
  ) {
    super();
  }

  onModuleInit(): any {
    this.registry.register(this);
  }

  async findByIds(
    userId: string,
    ids: string[],
  ): Promise<({ id: string } & Record<string, any>)[]> {
    const entities = await this.repository.findByIds(userId, ids);

    return entities.map((entity) => entity.toObject());
  }
}
