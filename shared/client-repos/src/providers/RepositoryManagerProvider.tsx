import {
	createContext,
	type PropsWithChildren,
	useContext,
	useEffect,
	useMemo,
} from "react";
import { RepositoryManager } from "../classes/RepositoryManager.ts";
import type { RepositoryPort } from "../ports/RepositoryPort.ts";

const RepositoryManagerContext = createContext<RepositoryManager | null>(null);

interface IRepositoryManagerProviderProps extends PropsWithChildren {
	repositories: Record<string, new () => RepositoryPort<any>>;
}

export function RepositoryManagerProvider(
	props: IRepositoryManagerProviderProps,
) {
	const repositoryManager = useMemo(() => new RepositoryManager(), []);

	useEffect(() => {
		for (const [name, repo] of Object.entries(props.repositories)) {
			const repoInstance = new repo();

			repositoryManager.registerRepository(name, repoInstance);
		}

		(async () => {
			await repositoryManager.ensureAllCreated();
		})();
	}, [repositoryManager, props.repositories]);

	return (
		<RepositoryManagerContext.Provider value={repositoryManager}>
			{props.children}
		</RepositoryManagerContext.Provider>
	);
}

export function useRepositoryManager() {
	const ctx = useContext(RepositoryManagerContext);
	if (!ctx)
		throw new Error(
			"useRepositoryManager must be used within the RepositoryManagerProvider",
		);

	return ctx;
}
