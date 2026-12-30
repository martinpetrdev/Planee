// @ai/assisted(Claude Opus 5.6): Ported the author's Badge wrapper from the previous app version, reduced to the two colors in use.

import { Box } from "@expo/ui/jetpack-compose";
import {
	background,
	clip,
	padding,
	Shapes,
} from "@expo/ui/jetpack-compose/modifiers";
import { useColorScheme } from "react-native";
import { useColorTheme } from "../../hooks/useColorTheme.ts";
import { Text } from "./Text.tsx";

interface IBadgeProps {
	label: string;
	color: "secondary" | "red";
}

export function Badge(props: IBadgeProps) {
	const colorTheme = useColorTheme();
	const red = useColorScheme() === "dark" ? "#f87171" : "#b91c1c";

	const { container, content } = {
		secondary: {
			container: colorTheme.secondaryContainer,
			content: colorTheme.onSecondaryContainer,
		},
		// Same color at 20% alpha
		red: { container: `${red}33`, content: red },
	}[props.color];

	return (
		<Box
			modifiers={[
				clip(Shapes.RoundedCorner(8)),
				background(container),
				padding(8, 2, 8, 2),
			]}
		>
			<Text typography={"labelSmall"} color={content}>
				{props.label}
			</Text>
		</Box>
	);
}
