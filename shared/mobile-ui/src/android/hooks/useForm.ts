import { type ObservableState, useNativeState } from "@expo/ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { z } from "zod";

// @ai/assisted(Claude Opus 5.5, Claude Opus 5.6): suggested z.input; loosened the schema type so transformed and piped object schemas work too.
type FormSchema = z.ZodType<unknown, Record<string, unknown>>;
type Values<Schema extends FormSchema> = z.input<Schema>;
type States<Schema extends FormSchema> = {
	[Key in keyof Values<Schema>]: ObservableState<Values<Schema>[Key]>;
};
// A piped schema can also report errors on fields that exist only in its output
type Errors<Schema extends FormSchema> = Partial<
	Record<keyof Values<Schema> | keyof z.output<Schema>, string[]>
>;

// @ai/assisted(Claude Opus 5.6): Took the field names from the initial values, since a transformed schema has no shape; made reset use the latest initial values, so a saved form does not go back to the old ones.
export function useForm<Schema extends FormSchema>(
	zodSchema: Schema,
	initial: Values<Schema>,
) {
	const states: States<Schema> = {} as States<Schema>;

	for (const key of Object.keys(initial) as (keyof Values<Schema>)[]) {
		// biome-ignore lint/correctness/useHookAtTopLevel: Fields never change
		states[key] = useNativeState(initial[key]);
	}

	const [errors, setErrors] = useState<Errors<Schema>>({});

	// A reset called from an older render still has to see the current values
	// This prevents resetting to old values when called from useEffect/callback
	const latestInitial = useRef(initial);
	useEffect(() => {
		latestInitial.current = initial;
	});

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
			(state as ObservableState<unknown>).set(latestInitial.current[key]);
		}

		setErrors({});
	}, [states]);

	return {
		states,
		submit,
		errors,
		reset,
	};
}
