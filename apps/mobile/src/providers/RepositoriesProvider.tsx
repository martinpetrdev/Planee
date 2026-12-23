import { RepositoryManagerProvider } from '@repo-shared/client-repos';
import { PropsWithChildren } from 'react';

import { QuickNoteRepository } from '@/repositories/QuickNoteRepository.ts';
import { SyncPendingMutationRepository } from '@/repositories/SyncPendingMutationRepository.ts';

export function RepositoriesProvider(props: PropsWithChildren) {
  return (
    <RepositoryManagerProvider
      repositories={{
        QuickNote: QuickNoteRepository,
        SyncPendingMutation: SyncPendingMutationRepository,
      }}
    >
      {props.children}
    </RepositoryManagerProvider>
  );
}
