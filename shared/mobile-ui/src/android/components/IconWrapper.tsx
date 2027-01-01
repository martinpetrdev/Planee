import { RNHostView } from "@expo/ui/jetpack-compose";
import { size } from "@expo/ui/jetpack-compose/modifiers";
import type { FC } from "react";
import { View } from "react-native";

interface IIconWrapperProps {
	icon: FC<{
		color: string | undefined;
		size?: number | undefined;
	}>;
	color?: string;
	size?: number;
}

// @ai/assisted(Claude Opus 5.6): Hosted the icon in RNHostView instead of a bare View in a Box
export function IconWrapper(props: IIconWrapperProps) {
	return (
		<RNHostView modifiers={[size(props.size ?? 16, props.size ?? 16)]}>
			<View
				pointerEvents="none"
				style={{
					width: props.size ?? 16,
					alignItems: "center",
				}}
			>
				<props.icon color={props.color} size={props.size ?? 16} />
			</View>
		</RNHostView>
	);
}
