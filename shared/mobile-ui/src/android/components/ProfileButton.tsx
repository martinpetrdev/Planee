import { Box, Shape } from "@expo/ui/jetpack-compose";
import {
	background,
	clickable,
	clip,
	padding,
	Shapes,
	size,
} from "@expo/ui/jetpack-compose/modifiers";
import { useColorTheme } from "../hooks/useColorTheme.ts";
import { FlexContainer } from "./base/FlexContainer.tsx";
import { Text } from "./base/Text.tsx";

interface IProfileButtonProps {
	name: string;
	onClick?: () => void;
}

export function ProfileButton(props: IProfileButtonProps) {
	const colorTheme = useColorTheme();

	return (
		<Box
			modifiers={[
				padding(12, 0, 0, 0),
				size(48, 48),
				clip(Shapes.RoundedCorner(50)),
				background(colorTheme.primaryContainer),
				clickable(() => {
					props.onClick?.();
				}),
			]}
			contentAlignment={"center"}
		>
			<Text typography={"bodyLarge"} color={colorTheme.onPrimaryContainer}>
				{/* @ai/assisted(Claude Opus 5.5): Made initials safe for empty and single-word names (crashed on logout). */}
				{props.name
					.split(" ")
					.filter(Boolean)
					.slice(0, 2)
					.map((word) => word[0])
					.join("")}
			</Text>
		</Box>
	);
}
