import { Box } from "@expo/ui/jetpack-compose";
import {
	clickable,
	clip,
	padding,
	Shapes,
	size,
} from "@expo/ui/jetpack-compose/modifiers";
import type { ReactNode } from "react";
import { FlexContainer } from "./base/FlexContainer.tsx";
import { Spacer } from "./base/Spacer.tsx";
import { Text } from "./base/Text.tsx";
import { ProfileButton } from "./ProfileButton.tsx";

export interface IScreenHeaderAction {
	icon: ReactNode;
	onClick: () => void;
}

interface IScreenHeaderProps {
	title: string;
	user?: {
		name: string;
		onAvatarClick: () => void;
	};
	trailingActions?: IScreenHeaderAction[];
	leadingActions?: IScreenHeaderAction[];
}

interface IActionButtonProps {
	icon: ReactNode;
	onClick: () => void;
}

function ActionButton(props: IActionButtonProps) {
	return (
		<Box
			modifiers={[
				padding(0, 0, 8, 0),
				size(48, 48),
				clip(Shapes.RoundedCorner(50)),
				clickable(() => props.onClick()),
			]}
			contentAlignment={"center"}
		>
			{props.icon}
		</Box>
	);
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
			{props.leadingActions?.map((action, i) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: this is not a problem here
				<ActionButton key={i} {...action} />
			))}
			<Text typography="titleLarge">{props.title}</Text>
			<Spacer />
			{props.trailingActions?.map((action, i) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: this is not a problem here
				<ActionButton key={i} {...action} />
			))}
			{props.user && (
				<ProfileButton
					name={props.user.name}
					onClick={props.user.onAvatarClick}
				/>
			)}
		</FlexContainer>
	);
}
