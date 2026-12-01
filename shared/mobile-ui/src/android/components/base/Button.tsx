import {
	Button as JCButton,
	OutlinedButton,
	TextButton,
} from "@expo/ui/jetpack-compose";
import type { PropsWithChildren } from "react";
import { getFillModifier, type IFillModifier } from "../../modifiers/fill.ts";

interface IButtonProps extends PropsWithChildren, IFillModifier {
	variant?: "primary" | "outline" | "text";
	onPress?: () => void;
}

export function Button(props: IButtonProps) {
	const Element = {
		primary: JCButton,
		outline: OutlinedButton,
		text: TextButton,
	}[props.variant ?? "primary"];

	return (
		<Element
			modifiers={[...getFillModifier(props)]}
			onClick={props.onPress as any}
		>
			{props.children}
		</Element>
	);
}
