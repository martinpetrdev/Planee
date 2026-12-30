// @ai/assisted(Claude Opus 5.6): Ported the date and time picker fields from the author's previous Input and bound them to a useForm state, like Input.

import { type ObservableState, useNativeState } from "@expo/ui";
import {
	DatePickerDialog,
	OutlinedTextField,
	Text,
	type TextFieldRef,
	TimePickerDialog,
} from "@expo/ui/jetpack-compose";
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";
import { useEffect, useRef, useState } from "react";
import { useColorTheme } from "../../hooks/useColorTheme.ts";
import { useStateValue } from "../../hooks/useStateValue.ts";
import { FlexContainer } from "./FlexContainer.tsx";

interface IDateTimeInputProps {
	type: "date" | "time";
	label?: string;
	/** Local "2026-09-19" for a date, "14:30" for a time, empty when not picked */
	state: ObservableState<string>;
	error?: string;
	weight?: number;
}

export function DateTimeInput(props: IDateTimeInputProps) {
	const colorTheme = useColorTheme();

	const value = useStateValue(props.state);
	const formatted = formatValue(props.type, value);
	const display = useNativeState(formatted);

	const ref = useRef<TextFieldRef>(null);
	const [isPickerOpen, setIsPickerOpen] = useState(false);

	useEffect(() => {
		display.set(formatted);
	}, [display, formatted]);

	const close = () => {
		setIsPickerOpen(false);
		ref.current?.blur();
	};

	return (
		<FlexContainer direction={"column"} gap={5} weight={props.weight}>
			<OutlinedTextField
				ref={ref}
				modifiers={[fillMaxWidth()]}
				readOnly
				singleLine
				isError={!!props.error}
				// @ts-expect-error: different library bundles
				value={display}
				onFocusChanged={(isFocused) => isFocused && setIsPickerOpen(true)}
			>
				{props.label && (
					<OutlinedTextField.Label>
						<Text>{props.label}</Text>
					</OutlinedTextField.Label>
				)}
			</OutlinedTextField>
			{props.error && <Text color={colorTheme.error}>{props.error}</Text>}
			{isPickerOpen && props.type === "date" && (
				<DatePickerDialog
					// The picker works in UTC, which is also how a date-only string is parsed
					initialDate={value || null}
					onDismissRequest={close}
					onDateSelected={(date) => {
						props.state.set(date.toISOString().slice(0, 10));
						close();
					}}
				/>
			)}
			{isPickerOpen && props.type === "time" && (
				<TimePickerDialog
					initialDate={value ? parseTime(value).toISOString() : null}
					onDismissRequest={close}
					onDateSelected={(date) => {
						props.state.set(date.toTimeString().slice(0, 5));
						close();
					}}
				/>
			)}
		</FlexContainer>
	);
}

function formatValue(type: IDateTimeInputProps["type"], value: string) {
	if (!value) return "";

	return type === "date"
		? new Date(`${value}T00:00`).toLocaleDateString()
		: parseTime(value).toLocaleTimeString(undefined, {
				hour: "2-digit",
				minute: "2-digit",
			});
}

/** "14:30" as a local time, the day does not matter */
function parseTime(time: string) {
	return new Date(`2000-01-01T${time}`);
}
