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

// @ai/assisted(Claude Opus 5.5): Mapped main-axis alignment to arrangement, since Compose Column/Row ignore it as alignment.
export function FlexContainer(props: IFlexContainerProps) {
	const Container = props.direction === "row" ? Row : Column;

	// ponytail: Compose spacedBy cannot be combined with main-axis alignment, gap wins
	const arrangementProps = {
		row: {
			horizontalArrangement: props.gap
				? { spacedBy: props.gap }
				: (props.alignmentX ?? "start"),
		},
		column: {
			verticalArrangement: props.gap
				? { spacedBy: props.gap }
				: (props.alignmentY ?? "top"),
		},
	}[props.direction];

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
