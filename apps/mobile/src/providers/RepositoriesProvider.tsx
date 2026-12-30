import { RepositoryManagerProvider } from '@repo-shared/client-repos';
import { PropsWithChildren } from 'react';

import { QuickNoteRepository } from '@/repositories/QuickNoteRepository.ts';
import { SyncPendingMutationRepository } from '@/repositories/SyncPendingMutationRepository.ts';
import {TaskRepository} from "@/repositories/TaskRepository.ts";

export function RepositoriesProvider(props: PropsWithChildren) {
  return (
    <RepositoryManagerProvider
      repositories={{
        QuickNote: QuickNoteRepository,
        Task: TaskRepository,
        SyncPendingMutation: SyncPendingMutationRepository,
      }}
    >
      {props.children}
    </RepositoryManagerProvider>
  );
}
