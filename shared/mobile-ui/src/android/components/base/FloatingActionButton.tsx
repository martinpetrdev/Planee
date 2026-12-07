import { FloatingActionButton as FAB } from "@expo/ui/jetpack-compose";
import { align, offset } from "@expo/ui/jetpack-compose/modifiers";
import type { ReactNode } from "react";
import { View } from "react-native";

interface IFloatingActionButtonProps {
	onPress: () => void;
	icon: ReactNode;
}

export function FloatingActionButton(props: IFloatingActionButtonProps) {
	return (
		<FAB onClick={props.onPress}>
			<FAB.Icon>
				<View
					pointerEvents="none"
					style={{
						width: 48,
						alignItems: "center",
					}}
				>
					{props.icon}
				</View>
			</FAB.Icon>
		</FAB>
	);
}
