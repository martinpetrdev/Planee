import { RepositoryManagerProvider } from '@repo-shared/client-repos';
import { PropsWithChildren } from 'react';

import { QuickNoteRepository } from '@/repositories/QuickNoteRepository.ts';

export function RepositoriesProvider(props: PropsWithChildren) {
  return (
    <RepositoryManagerProvider
      repositories={{
        QuickNote: QuickNoteRepository,
      }}
    >
      {props.children}
    </RepositoryManagerProvider>
  );
}
