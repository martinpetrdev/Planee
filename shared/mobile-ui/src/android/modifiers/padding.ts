import {
	type ModifierConfig,
	padding,
} from "@expo/ui/jetpack-compose/modifiers";

export interface IPaddingModifier {
	padding?: number;
	paddingLeft?: number;
	paddingRight?: number;
	paddingTop?: number;
	paddingBottom?: number;
}

export function getPaddingModifier<T extends IPaddingModifier>(
	props: T,
): ModifierConfig[] {
	return [
		padding(
			props.paddingLeft ?? props.padding ?? 0,
			props.paddingTop ?? props.padding ?? 0,
			props.paddingRight ?? props.padding ?? 0,
			props.paddingBottom ?? props.padding ?? 0,
		),
	];
}
