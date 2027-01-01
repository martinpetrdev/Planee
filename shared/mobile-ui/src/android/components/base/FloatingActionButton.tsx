import { FloatingActionButton as FAB } from "@expo/ui/jetpack-compose";
import type { ReactNode } from "react";

interface IFloatingActionButtonProps {
	onPress: () => void;
	icon: ReactNode;
}

export function FloatingActionButton(props: IFloatingActionButtonProps) {
	return (
		<FAB onClick={props.onPress}>
			<FAB.Icon>{props.icon}</FAB.Icon>
		</FAB>
	);
}
