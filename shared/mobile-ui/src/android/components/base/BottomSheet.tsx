import { ModalBottomSheet } from "@expo/ui/jetpack-compose";
import { type PropsWithChildren, useRef } from "react";

interface IBottomSheetProps extends PropsWithChildren {
	isOpen: boolean;
	onClose: () => void;
}

export function BottomSheet(props: IBottomSheetProps) {
	return (
		props.isOpen && (
			<ModalBottomSheet onDismissRequest={props.onClose}>
				{props.children}
			</ModalBottomSheet>
		)
	);
}
