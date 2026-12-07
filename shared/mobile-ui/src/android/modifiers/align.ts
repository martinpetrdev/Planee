import {
	align,
	fillMaxHeight,
	fillMaxSize,
	fillMaxWidth,
	type ModifierConfig,
} from "@expo/ui/jetpack-compose/modifiers";

export interface IAlignModifier {
	align?: "bottomStart" | "bottomCenter" | "bottomEnd";
}

export function getAlignModifier<T extends IAlignModifier>(
	props: T,
): ModifierConfig[] {
	return [...(props.align ? [align(props.align)] : [])];
}
