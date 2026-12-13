import { EventType } from '@repo-shared/contracts';
import { debounce } from '@repo-shared/utils';
import { createContext, PropsWithChildren, useEffect, useMemo } from 'react';

import { useApi } from '@/hooks/useApi.ts';
import { createPatchAppliers } from '@/logic/sync/PatchAppliers.ts';
import { SyncEngine } from '@/logic/sync/SyncEngine.ts';
import { useServerEvent } from '@/providers/ServerEventsProvider.tsx';
import { useQuickNoteRepository } from '@/repositories/QuickNoteRepository.ts';
import { useSyncPendingMutationRepository } from '@/repositories/SyncPendingMutationRepository.ts';

const SyncEngineContext = createContext<SyncEngine | null>(null);

interface ISyncEngineProviderProps extends PropsWithChildren {}

export function SyncEngineProvider(props: ISyncEngineProviderProps) {
  const api = useApi();
  const syncPendingMutationRepository = useSyncPendingMutationRepository();

  const quickNoteRepository = useQuickNoteRepository();

  const engine = useMemo(
    () =>
      new SyncEngine(
        api,
        syncPendingMutationRepository,
        createPatchAppliers({
          quickNote: quickNoteRepository,
        }),
      ),
    [api, syncPendingMutationRepository, quickNoteRepository],
  );

  useServerEvent(EventType.SyncCommitCreated, () => {
    engine.requestSync();
  });

  useEffect(() => {
    engine.requestSync();

    const offMutation = syncPendingMutationRepository.onMutation(
      debounce(() => engine.requestSync(), 500),
    );
    // TODO: Add network state listener

    return () => {
      offMutation();
    };
  }, [engine, syncPendingMutationRepository]);

  return <SyncEngineContext value={engine}>{props.children}</SyncEngineContext>;
}
