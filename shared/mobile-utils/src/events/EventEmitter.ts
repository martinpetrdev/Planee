export class EventEmitter<T> {
	private readonly listeners: Map<T, ((...args: any[]) => void)[]> = new Map();

	protected emit(eventName: T, ...args: any[]) {
		if (!this.listeners.has(eventName)) return;

		this.listeners.get(eventName)?.forEach((listener) => {
			listener(...args);
		});
	}

	public on(eventName: T, handler: (...args: any[]) => void) {
		if (!this.listeners.has(eventName)) this.listeners.set(eventName, []);

		const listeners = this.listeners.get(eventName);
		listeners?.push(handler);
		this.listeners.set(eventName, listeners ?? []);
	}
}
