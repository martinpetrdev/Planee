import { createContext, PropsWithChildren, useEffect, useMemo } from 'react';

import { useApi } from '@/hooks/useApi.ts';
import { createPatchAppliers } from '@/logic/sync/PatchAppliers.ts';
import { SyncEngine } from '@/logic/sync/SyncEngine.ts';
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
    [api, syncPendingMutationRepository],
  );

  useEffect(() => {
    engine.requestSync();

    const offMutation = syncPendingMutationRepository.onMutation(() =>
      engine.requestSync(),
    ); // TODO: Debounce (500ms)
    // TODO: Add network state listener

    return () => {
      offMutation();
    };
  }, [engine, syncPendingMutationRepository]);

  return <SyncEngineContext value={engine}>{props.children}</SyncEngineContext>;
}
