// @ai/assisted(Claude Opus 5.6): Ported the author's SegmentedButton wrapper from the previous app version and bound it to a useForm state with an error message, like Input.

import type { ObservableState } from "@expo/ui";
import {
	SegmentedButton as JCSegmentedButton,
	SingleChoiceSegmentedButtonRow,
} from "@expo/ui/jetpack-compose";
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";
import { useColorTheme } from "../../hooks/useColorTheme.ts";
import { useStateValue } from "../../hooks/useStateValue.ts";
import { FlexContainer } from "./FlexContainer.tsx";
import { Text } from "./Text.tsx";

interface ISegmentedButtonItem<T> {
	label: string;
	value: T;
}

interface ISegmentedButtonProps<T> {
	label?: string;
	items: ISegmentedButtonItem<T>[];
	state: ObservableState<T>;
	error?: string;
}

export function SegmentedButton<T extends string>(
	props: ISegmentedButtonProps<T>,
) {
	const colorTheme = useColorTheme();
	const value = useStateValue(props.state);

	return (
		<FlexContainer direction={"column"} gap={8}>
			{props.label && <Text typography={"labelLarge"}>{props.label}</Text>}
			<SingleChoiceSegmentedButtonRow modifiers={[fillMaxWidth()]}>
				{props.items.map((item) => (
					<JCSegmentedButton
						key={item.value}
						selected={value === item.value}
						onClick={() => props.state.set(item.value)}
					>
						<JCSegmentedButton.Label>
							<Text>{item.label}</Text>
						</JCSegmentedButton.Label>
					</JCSegmentedButton>
				))}
			</SingleChoiceSegmentedButtonRow>
			{props.error && <Text color={colorTheme.error}>{props.error}</Text>}
		</FlexContainer>
	);
}
