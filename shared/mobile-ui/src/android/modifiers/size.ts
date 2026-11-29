import {
	height,
	type ModifierConfig,
	width,
} from "@expo/ui/jetpack-compose/modifiers";

export interface ISizeModifier {
	width?: number;
	height?: number;
}

export function getSizeModifier<T extends ISizeModifier>(
	props: T,
): ModifierConfig[] {
	return [
		...(props.width ? [width(props.width)] : []),
		...(props.height ? [height(props.height)] : []),
	];
}
