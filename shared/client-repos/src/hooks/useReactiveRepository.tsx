import { useCallback, useEffect, useMemo, useState } from "react";
import type { IFindParams, RepositoryPort } from "../ports/RepositoryPort.ts";
import { useRepositoryManager } from "../providers/RepositoryManagerProvider.tsx";

export function useReactiveRepository<
	EntityType extends object,
	RepositoryClass extends (new () => RepositoryPort<EntityType>) & {
		name: string;
	},
>(
	cls: RepositoryClass,
	options: {
		lookup: IFindParams<EntityType>;
	},
) {
	const manager = useRepositoryManager();
	const instance = useMemo(
		() => manager.getRepository(cls.name),
		[manager, cls],
	);

	const [entities, setEntities] = useState<EntityType[]>([]);
	const [isLoading, setIsLoading] = useState(true);

	const refresh = useCallback(async () => {
		setIsLoading(true);

		const data = await instance?.find(options.lookup);
		setEntities(data ?? []);

		setIsLoading(false);
	}, [instance?.find, options.lookup]);

	// TODO: Load only when the screen is active (native tabs mount all, not only the active one)
	useEffect(() => {
		refresh();
	}, [refresh]);

	return { data: entities, isLoading };
}
