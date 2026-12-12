import { Box, Shape } from "@expo/ui/jetpack-compose";
import {
	background,
	clickable,
	clip,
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
				{props.name.split(" ")[0]![0]!}
				{props.name.split(" ")[1]![0]!}
			</Text>
		</Box>
	);
}
