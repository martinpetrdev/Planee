import { AlertDialog } from "@expo/ui/jetpack-compose";
import {
	type PropsWithChildren,
	type ReactNode,
	useCallback,
	useState,
} from "react";
import { Button } from "./Button.tsx";
import { Text } from "./Text.tsx";

interface IDialogProps {
	title: string;
	body: ReactNode;
	dismissButton: (close: () => void) => ReactNode;
	confirmButton: (close: () => void) => ReactNode;
	trigger: (open: () => void) => ReactNode;
}

export function Dialog(props: IDialogProps) {
	const [isOpen, setIsOpen] = useState(false);

	const open = useCallback(() => setIsOpen(true), []);

	return (
		<>
			{props.trigger(open)}
			{isOpen && (
				<AlertDialog onDismissRequest={() => setIsOpen(false)}>
					<AlertDialog.Title>
						<Text>{props.title}</Text>
					</AlertDialog.Title>
					<AlertDialog.Text>{props.body}</AlertDialog.Text>
					<AlertDialog.ConfirmButton>
						{props.confirmButton(() => setIsOpen(false))}
					</AlertDialog.ConfirmButton>
					<AlertDialog.DismissButton>
						{props.dismissButton(() => setIsOpen(false))}
					</AlertDialog.DismissButton>
				</AlertDialog>
			)}
		</>
	);
}
