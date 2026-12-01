import { deleteItemAsync, getItemAsync, setItemAsync } from "expo-secure-store";

interface ISession {
	accessToken: string;
	refreshToken: string;
	idToken: string;
	expiresAt: string;
}

export class SessionStore {
	constructor(private readonly key: string) {}

	async save(session: ISession): Promise<void> {
		await setItemAsync(this.key, JSON.stringify(session));
	}

	async get(): Promise<ISession | null> {
		return JSON.parse(
			(await getItemAsync(this.key)) ?? "null",
		) as ISession | null;
	}

	async clear(): Promise<void> {
		await deleteItemAsync(this.key);
	}
}
