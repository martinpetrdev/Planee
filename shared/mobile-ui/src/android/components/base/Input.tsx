import { type ObservableState, TextInput, useNativeState } from "@expo/ui";
import {
	OutlinedTextField,
	Text,
	type TextFieldKeyboardType,
} from "@expo/ui/jetpack-compose";
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";
import { useColorTheme } from "../../hooks/useColorTheme.ts";
import { FlexContainer } from "./FlexContainer.tsx";

interface IInputProps {
	label?: string;
	state: ObservableState<string>;
	error?: string;
	/** Picks the keyboard, password formats also hide the text. Defaults to text */
	format?: TextFieldKeyboardType;
	weight?: number;
}

// @ai/assisted(Claude Opus 5.6): Added the weight and the format, which sets the keyboard type and masks passwords.
export function Input(props: IInputProps) {
	const colorTheme = useColorTheme();

	const format = props.format ?? "text";
	const isPassword = format === "password" || format === "numberPassword";

	return (
		<FlexContainer direction={"column"} gap={5} weight={props.weight}>
			<OutlinedTextField
				modifiers={[fillMaxWidth()]}
				isError={!!props.error}
				singleLine={format !== "text"}
				keyboardOptions={{
					keyboardType: format,
					autoCorrectEnabled: !isPassword,
				}}
				visualTransformation={isPassword ? "password" : "none"}
				// @ts-expect-error: different library bundles
				value={props.state}
			>
				{props.label && (
					<OutlinedTextField.Label>
						<Text>{props.label}</Text>
					</OutlinedTextField.Label>
				)}
			</OutlinedTextField>
			{props.error && <Text color={colorTheme.error}>{props.error}</Text>}
		</FlexContainer>
	);
}
