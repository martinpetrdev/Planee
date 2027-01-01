import { ModalBottomSheet } from "@expo/ui/jetpack-compose";
import { type PropsWithChildren, useRef } from "react";

interface IBottomSheetProps extends PropsWithChildren {
	isOpen: boolean;
	onClose: () => void;
}

// @ai/assisted(Claude Opus 5.6): Made sheets open fully expanded instead of stopping at half height.
export function BottomSheet(props: IBottomSheetProps) {
	return (
		props.isOpen && (
			<ModalBottomSheet skipPartiallyExpanded onDismissRequest={props.onClose}>
				{props.children}
			</ModalBottomSheet>
		)
	);
}
