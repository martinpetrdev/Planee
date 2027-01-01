import {
	align,
	fillMaxHeight,
	fillMaxSize,
	fillMaxWidth,
	type ModifierConfig,
	offset,
} from "@expo/ui/jetpack-compose/modifiers";

export interface IOffsetModifier {
	offsetX?: number;
	offsetY?: number;
}

export function getOffsetModifier<T extends IOffsetModifier>(
	props: T,
): ModifierConfig[] {
	return [
		...(props.offsetX || props.offsetY
			? [offset(props.offsetX ?? 0, props.offsetY ?? 0)]
			: []),
	];
}
