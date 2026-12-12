import {
	fillMaxHeight,
	fillMaxSize,
	fillMaxWidth,
	type ModifierConfig,
} from "@expo/ui/jetpack-compose/modifiers";

export interface IFillModifier {
	containerFill?: "none" | "width" | "height" | "both";
}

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
	];
}
