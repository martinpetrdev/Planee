import { Box } from "@expo/ui/jetpack-compose";
import {
	clickable,
	clip,
	padding,
	Shapes,
	size,
} from "@expo/ui/jetpack-compose/modifiers";
import type { ReactNode } from "react";
import { View } from "react-native";
import { FlexContainer } from "./base/FlexContainer.tsx";
import { Spacer } from "./base/Spacer.tsx";
import { Text } from "./base/Text.tsx";
import { ProfileButton } from "./ProfileButton.tsx";

interface IScreenHeaderProps {
	title: string;
	user: {
		name: string;
		onAvatarClick: () => void;
	};
	action?: {
		icon: ReactNode;
		onClick: () => void;
	};
}

// @ai/assisted(Claude Opus 5.5): Made the action icon ignore touches so the whole 48dp button receives the click.
export function ScreenHeader(props: IScreenHeaderProps) {
	return (
		<FlexContainer
			direction={"row"}
			padding={8}
			paddingLeft={16}
			paddingRight={16}
			alignmentY={"center"}
		>
			<Text typography="titleLarge">{props.title}</Text>
			<Spacer />
			{props.action && (
				<Box
					modifiers={[
						padding(0, 0, 8, 0),
						size(48, 48),
						clip(Shapes.RoundedCorner(50)),
						clickable(() => props.action?.onClick()),
					]}
					contentAlignment={"center"}
				>
					<View
						pointerEvents="none"
						style={{
							width: 48,
							alignItems: "center",
						}}
					>
						{props.action.icon}
					</View>
				</Box>
			)}
			<ProfileButton
				name={props.user.name}
				onClick={props.user.onAvatarClick}
			/>
		</FlexContainer>
	);
}
