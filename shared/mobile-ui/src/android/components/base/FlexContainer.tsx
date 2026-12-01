import { Column, Row } from "@expo/ui/jetpack-compose";
import type { PropsWithChildren } from "react";
import { getFillModifier, type IFillModifier } from "../../modifiers/fill.ts";
import {
	getPaddingModifier,
	type IPaddingModifier,
} from "../../modifiers/padding.ts";

interface IFlexContainerProps
	extends PropsWithChildren,
		IFillModifier,
		IPaddingModifier {
	direction: "row" | "column";
	alignmentX?: "start" | "center" | "end";
	alignmentY?: "bottom" | "center" | "top";
	gap?: number;
}

export function FlexContainer(props: IFlexContainerProps) {
	const Container = props.direction === "row" ? Row : Column;

	const arrangementProps = props.gap
		? {
				row: { horizontalArrangement: { spacedBy: props.gap } },
				column: { verticalArrangement: { spacedBy: props.gap } },
			}[props.direction]
		: undefined;

	return (
		<Container
			modifiers={[...getFillModifier(props), ...getPaddingModifier(props)]}
			horizontalAlignment={props.alignmentX ?? "start"}
			verticalAlignment={props.alignmentY ?? "top"}
			{...arrangementProps}
		>
			{props.children}
		</Container>
	);
}
