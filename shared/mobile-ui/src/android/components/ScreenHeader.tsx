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
}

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
			<ProfileButton
				name={props.user.name}
				onClick={props.user.onAvatarClick}
			/>
		</FlexContainer>
	);
}
