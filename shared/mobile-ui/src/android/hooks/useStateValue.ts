// @ai/created(Claude Opus 5.6): Wrote the hook that lets components drawn from React follow a native form state through its onChange worklet.

import type { ObservableState } from "@expo/ui";
import type { ObservableState as NativeState } from "@expo/ui/jetpack-compose";
import { useEffect, useState } from "react";
import { scheduleOnRN } from "react-native-worklets";

/** Re-renders on every change of the state. A state has a single onChange slot, so only one component can follow it */
export function useStateValue<T>(state: ObservableState<T>): T {
	const [value, setValue] = useState<T>(() => state.get());

	useEffect(() => {
		// The same object at runtime, the @expo/ui type only leaves onChange out
		const nativeState = state as unknown as NativeState<T>;

		nativeState.onChange = (next) => {
			"worklet";
			scheduleOnRN(setValue, next);
		};

		return () => {
			nativeState.onChange = null;
		};
	}, [state]);

	return value;
}
