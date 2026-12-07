import { DropdownMenu as DM, DropdownMenuItem } from "@expo/ui/jetpack-compose";
import { type ReactNode, useState } from "react";
import { View } from "react-native";
import {
	getAlignModifier,
	type IAlignModifier,
} from "../../modifiers/align.ts";
import {
	getOffsetModifier,
	type IOffsetModifier,
} from "../../modifiers/offset.ts";
import { Text } from "./Text.tsx";

interface IDropdownMenuItem {
	label: string;
	icon: ReactNode;
	onPress: () => void;
}

interface IDropdownMenuProps extends IAlignModifier, IOffsetModifier {
	items: IDropdownMenuItem[];
	trigger: (expand: () => void) => ReactNode;
}

export function DropdownMenu(props: IDropdownMenuProps) {
	const [expanded, setExpanded] = useState(false);

	return (
		<DM
			expanded={expanded}
			onDismissRequest={() => setExpanded(false)}
			modifiers={[...getAlignModifier(props), ...getOffsetModifier(props)]}
		>
			<DM.Trigger>{props.trigger(() => setExpanded(true))}</DM.Trigger>
			<DM.Items>
				{props.items.map((i, n) => (
					<DropdownMenuItem
						onClick={() => {
							setExpanded(false);
							i.onPress();
						}}
						// biome-ignore lint/suspicious/noArrayIndexKey: Does not matter here
						key={n}
					>
						<DropdownMenuItem.LeadingIcon>
							<View
								pointerEvents="none"
								style={{
									width: 24,
									alignItems: "center",
								}}
							>
								{i.icon}
							</View>
						</DropdownMenuItem.LeadingIcon>
						<DropdownMenuItem.Text>
							<Text>{i.label}</Text>
						</DropdownMenuItem.Text>
					</DropdownMenuItem>
				))}
			</DM.Items>
		</DM>
	);
}
