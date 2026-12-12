import {
	createContext,
	type PropsWithChildren,
	useContext,
	useEffect,
	useState,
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
	// @ai/assisted(Claude Opus 5.5): Registered repositories on creation instead of in an effect, so children can read them on their first render.
	const [repositoryManager] = useState(() => {
		const manager = new RepositoryManager();
		for (const [name, repo] of Object.entries(props.repositories)) {
			manager.registerRepository(name, new repo());
		}

		return manager;
	});

	useEffect(() => {
		(async () => {
			await repositoryManager.ensureAllCreated();
		})();
	}, [repositoryManager]);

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
