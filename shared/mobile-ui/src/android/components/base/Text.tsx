import { Text as JText, type TextProps } from "@expo/ui/jetpack-compose";
import {
	getPaddingModifier,
	type IPaddingModifier,
} from "../../modifiers/padding.ts";

type Typography = NonNullable<TextProps["style"]>["typography"];

interface ITextProps extends IPaddingModifier {
	children: string | string[];
	typography?: Typography;
	secondaryFont?: boolean;
	color?: string;
}

// @ai/assisted(Claude Opus 5.5): Typed the typography prop from TextProps and passed it to the Compose Text style.
export function Text(props: ITextProps) {
	return (
		<JText
			modifiers={[...getPaddingModifier(props)]}
			style={{
				typography: props.typography as any,
				fontFamily: props.secondaryFont ? "BricolageGrotesque" : "default",
			}}
			color={props.color as any}
		>
			{props.children}
		</JText>
	);
}
