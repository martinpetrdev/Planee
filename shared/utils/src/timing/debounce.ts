export function debounce(func: (...args: any[]) => any, wait: number) {
	let timeout: number | null = null;

	return (...args: any[]) => {
		if (timeout) {
			clearTimeout(timeout);
			timeout = null;
		}

		timeout = setTimeout(() => {
			func(...args);
			timeout = null;
		}, wait);
	};
}
