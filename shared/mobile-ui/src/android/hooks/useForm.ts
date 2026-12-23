import { type ObservableState, useNativeState } from "@expo/ui";
import { useCallback, useState } from "react";
import { z } from "zod";

// @ai/assisted(Claude Opus 5.5): suggested z.input
type Values<Schema extends z.ZodObject> = z.input<Schema>;
type States<Schema extends z.ZodObject> = {
	[Key in keyof Values<Schema>]: ObservableState<Values<Schema>[Key]>;
};
type Errors<Schema extends z.ZodObject> = Partial<
	Record<keyof Values<Schema>, string[]>
>;

export function useForm<Schema extends z.ZodObject>(
	zodSchema: Schema,
	initial: Values<Schema>,
) {
	const states: States<Schema> = {} as States<Schema>;

	for (const key of Object.keys(zodSchema.shape) as (keyof Values<Schema>)[]) {
		// biome-ignore lint/correctness/useHookAtTopLevel: Schema does never change
		states[key] = useNativeState(initial[key]);
	}

	const [errors, setErrors] = useState<Errors<Schema>>({});

	const submit = useCallback(
		(onValid: (data: z.output<Schema>) => void) => {
			const values = Object.fromEntries(
				Object.entries(states).map(([key, state]) => [
					key,
					(state as ObservableState<unknown>).get(),
				]),
			);

			const result = zodSchema.safeParse(values);
			if (!result.success)
				return setErrors(
					z.flattenError(result.error).fieldErrors as Errors<Schema>,
				);

			setErrors({});
			onValid(result.data);
		},
		[states, zodSchema.safeParse],
	);

	const reset = useCallback(() => {
		for (const [key, state] of Object.entries(states)) {
			(state as ObservableState<unknown>).set(initial[key]);
		}

		setErrors({});
	}, [initial, states]);

	return {
		states,
		submit,
		errors,
		reset,
	};
}
