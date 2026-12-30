import {
	fillMaxHeight,
	fillMaxSize,
	fillMaxWidth,
	type ModifierConfig,
	weight,
} from "@expo/ui/jetpack-compose/modifiers";

export interface IFillModifier {
	containerFill?: "none" | "width" | "height" | "both";
	/** Share of the free space in the parent row or column */
	weight?: number;
}

// @ai/assisted(Claude Opus 5.6): Added weight so containers can share the width of a row.
export function getFillModifier<T extends IFillModifier>(
	props: T,
): ModifierConfig[] {
	return [
		...{
			none: [],
			width: [fillMaxWidth()],
			height: [fillMaxHeight()],
			both: [fillMaxSize()],
		}[props.containerFill ?? "none"],
		...(props.weight ? [weight(props.weight)] : []),
	];
}
