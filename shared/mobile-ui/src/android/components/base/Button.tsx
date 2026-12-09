import {
	Box,
	Icon,
	Button as JCButton,
	LoadingIndicator,
	OutlinedButton,
	TextButton,
} from "@expo/ui/jetpack-compose";
import { align, alpha, size } from "@expo/ui/jetpack-compose/modifiers";
import type { PropsWithChildren } from "react";
import { useColorTheme } from "../../hooks/useColorTheme.ts";
import { getFillModifier, type IFillModifier } from "../../modifiers/fill.ts";

export enum ButtonState {
	Loading = "loading",
	Success = "success",
	Normal = "normal",
}

interface IButtonProps extends PropsWithChildren, IFillModifier {
	variant?: "primary" | "outline" | "text" | "danger";
	onPress?: () => void;
	state?: ButtonState;
}

// @ai/assisted(Claude Opus 5.5): Kept the label in layout during loading/success so the button keeps its width, and kept the variant colors instead of the grey disabled look; danger uses error/onError in every state.
export function Button(props: IButtonProps) {
	const colorTheme = useColorTheme();

	const Element = {
		primary: JCButton,
		outline: OutlinedButton,
		text: TextButton,
		danger: JCButton,
	}[props.variant ?? "primary"];

	const innerColor = {
		primary: colorTheme.onPrimary,
		outline: colorTheme.primary,
		text: colorTheme.primary,
		danger: colorTheme.onError,
	}[props.variant ?? "primary"];

	const filledContainerColor =
		props.variant === "danger"
			? colorTheme.error
			: props.variant === undefined || props.variant === "primary"
				? colorTheme.primary
				: "transparent";

	const isNormalState =
		props.state === undefined || props.state === ButtonState.Normal;

	return (
		<Element
			modifiers={[...getFillModifier(props)]}
			onClick={props.onPress as any}
			enabled={isNormalState}
			colors={
				isNormalState
					? props.variant === "danger"
						? {
								containerColor: colorTheme.error,
								contentColor: colorTheme.onError,
							}
						: {}
					: {
							disabledContainerColor: filledContainerColor,
							disabledContentColor: innerColor,
						}
			}
		>
			<Box>
				<Box modifiers={isNormalState ? [] : [alpha(0)]}>{props.children}</Box>
				{props.state === ButtonState.Loading && (
					<LoadingIndicator
						color={innerColor}
						modifiers={[size(24, 24), align("center")]}
					/>
				)}
				{props.state === ButtonState.Success && (
					<Box modifiers={[size(18, 18), align("center")]}>
						<Icon
							source={require("@expo/material-symbols/check.xml")}
							tint={innerColor}
						/>
					</Box>
				)}
			</Box>
		</Element>
	);
}
