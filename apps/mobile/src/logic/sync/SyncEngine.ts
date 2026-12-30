import { API } from '@repo-shared/api-client';
import {
  PatchType,
  SyncEntityType,
  SyncMutationType,
  SyncSchema,
} from '@repo-shared/contracts';
import { z } from 'zod';

import { IPatchApplier } from '@/logic/sync/PatchAppliers.ts';
import { SharedSyncMetadataRepository } from '@/repositories/SyncMetadataRepository.ts';
import { SyncPendingMutationRepository } from '@/repositories/SyncPendingMutationRepository.ts';
import { SharedSqliteLocalStorage } from '@/SqliteRepositoryLocalStorage.ts';

type MutationArray = z.input<typeof SyncSchema>['mutations'];

export class SyncEngine {
  private _runningPromise: Promise<void> | null = null;
  private _requestedAgain: boolean = false;

  constructor(
    private readonly api: API,
    private readonly syncPendingMutationRepository: SyncPendingMutationRepository,
    private readonly patchAppliers: Record<SyncEntityType, IPatchApplier>,
  ) {}

  requestSync() {
    if (this._runningPromise) {
      this._requestedAgain = true;
      return;
    }

    this._runningPromise = (async () => {
      do {
        this._requestedAgain = false;
        await this.syncOnce();
      } while (this._requestedAgain);
    })()
      .catch((e) => {
        console.warn('Sync failed.', e, (e as any)?.response?.data);
      })
      .finally(() => (this._runningPromise = null));
  }

  private async syncOnce() {
    await SharedSqliteLocalStorage.applyMigrations(); // To make sure this is done before first sync

    console.log('SyncEngine: syncing...');

    const metadata = await SharedSyncMetadataRepository.readMetadata();

    const mutations = await this.buildMutationsArray();
    const data = await this.sendSyncRequest(
      metadata.seq,
      metadata.clientId,
      mutations,
    );

    await SharedSqliteLocalStorage.transaction(async () => {
      // TODO: Apply
      for (const patch of data.patches) {
        const applier = this.patchAppliers[patch.entityType];

        switch (patch.type) {
          case PatchType.Upsert:
            await applier.upsert(patch.body);
            break;
          case PatchType.Delete:
            await applier.remove(patch.entityId);
            break;
        }
      }

      await SharedSyncMetadataRepository.updateSeq(Number(data.seq));
      await this.syncPendingMutationRepository.removeApplied(
        data.lastMutationId,
      );
    });
  }

  private async buildMutationsArray(): Promise<MutationArray> {
    const output: MutationArray = [];

    const mutationRecords = await this.syncPendingMutationRepository.getAll();
    if (mutationRecords.length === 100) this._requestedAgain = true; // Limited to 100 items per request, request again to continue

    for (const record of mutationRecords) {
      output.push({
        id: record.id!,
        baseSeq: String(record.baseSeq),
        type: record.type as SyncMutationType,
        args: JSON.parse(record.args),
      });
    }

    return output;
  }

  private async sendSyncRequest(
    baseSeq: number,
    clientId: string,
    mutations: MutationArray,
  ) {
    return await this.api.sync.$post({
      baseSeq: String(baseSeq),
      clientId,
      mutations,
    });
  }
}
