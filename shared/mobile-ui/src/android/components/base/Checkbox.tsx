// @ai/assisted(Claude Opus 5.6): Ported the author's Checkbox wrapper from the previous app version and gave it a fixed 48dp box, so it keeps its size when it has no handler.

import { Box, Checkbox as JCCheckbox } from "@expo/ui/jetpack-compose";
import { size } from "@expo/ui/jetpack-compose/modifiers";

interface ICheckboxProps {
	checked: boolean;
	/** Without a handler the checkbox only displays its state */
	onCheckedChange?: (checked: boolean) => void;
}

export function Checkbox(props: ICheckboxProps) {
	return (
		<Box modifiers={[size(48, 48)]} contentAlignment={"center"}>
			<JCCheckbox
				value={props.checked}
				onCheckedChange={props.onCheckedChange}
			/>
		</Box>
	);
}
