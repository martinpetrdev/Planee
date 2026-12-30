import { EventType } from '@repo-shared/contracts';
import { debounce } from '@repo-shared/utils';
import { useNetworkState } from 'expo-network';
import { createContext, PropsWithChildren, useEffect, useMemo } from 'react';

import { useApi } from '@/hooks/useApi.ts';
import { createPatchAppliers } from '@/logic/sync/PatchAppliers.ts';
import { SyncEngine } from '@/logic/sync/SyncEngine.ts';
import { useServerEvent } from '@/providers/ServerEventsProvider.tsx';
import { useQuickNoteRepository } from '@/repositories/QuickNoteRepository.ts';
import { useSyncPendingMutationRepository } from '@/repositories/SyncPendingMutationRepository.ts';
import {useTaskRepository} from "@/repositories/TaskRepository.ts";

const SyncEngineContext = createContext<SyncEngine | null>(null);

interface ISyncEngineProviderProps extends PropsWithChildren {}

export function SyncEngineProvider(props: ISyncEngineProviderProps) {
  const api = useApi();
  const syncPendingMutationRepository = useSyncPendingMutationRepository();

  const quickNoteRepository = useQuickNoteRepository();
  const taskRepository = useTaskRepository();
  const online = useNetworkState().isInternetReachable !== false;

  const engine = useMemo(
    () =>
      new SyncEngine(
        api,
        syncPendingMutationRepository,
        createPatchAppliers({
          quickNote: quickNoteRepository,
          task: taskRepository
        }),
      ),
    [api, syncPendingMutationRepository, quickNoteRepository, taskRepository],
  );

  useServerEvent(EventType.SyncCommitCreated, () => {
    engine.requestSync();
  });

  // @ai/created(Claude Opus 5.5): Syncs on mount and whenever the internet becomes reachable again, not on the first connectivity event when requests still fail.
  useEffect(() => {
    if (online) engine.requestSync();
  }, [engine, online]);

  useEffect(() => {
    const offMutation = syncPendingMutationRepository.onMutation(
      debounce(() => engine.requestSync(), 500),
    );

    return () => {
      offMutation();
    };
  }, [engine, syncPendingMutationRepository]);

  return <SyncEngineContext value={engine}>{props.children}</SyncEngineContext>;
}
