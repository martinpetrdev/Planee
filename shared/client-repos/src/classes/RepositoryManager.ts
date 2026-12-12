import type { RepositoryPort } from "../ports/RepositoryPort.ts";

export class RepositoryManager {
	private readonly repositories: Map<string, RepositoryPort<any>> = new Map();

	registerRepository(name: string, repository: RepositoryPort<any>) {
		this.repositories.set(name, repository);
	}

	async ensureAllCreated(): Promise<void> {
		for (const repository of this.repositories.values()) {
			await repository.ensureCreated();
		}
	}

	getRepository(name: string) {
		return this.repositories.get(name);
	}
}
