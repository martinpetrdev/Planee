import { type ObservableState, TextInput, useNativeState } from "@expo/ui";
import { OutlinedTextField, Text } from "@expo/ui/jetpack-compose";
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";
import { useColorTheme } from "../../hooks/useColorTheme.ts";
import { FlexContainer } from "./FlexContainer.tsx";

interface IInputProps {
	label?: string;
	state: ObservableState<string>;
	error?: string;
}

export function Input(props: IInputProps) {
	const colorTheme = useColorTheme();

	return (
		<FlexContainer direction={"column"} gap={5}>
			<OutlinedTextField
				modifiers={[fillMaxWidth()]}
				isError={!!props.error}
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
