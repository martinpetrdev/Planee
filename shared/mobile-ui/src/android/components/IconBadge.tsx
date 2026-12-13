// @ai/created(Claude Opus 5.5): Wrote the tilted Material cookie-shaped icon badge used in empty states.

import { Box } from "@expo/ui/jetpack-compose";
import {
	background,
	clip,
	rotate,
	Shapes,
	size,
} from "@expo/ui/jetpack-compose/modifiers";
import type { ComponentProps } from "react";
import { useColorTheme } from "../hooks/useColorTheme.ts";
import { IconWrapper } from "./IconWrapper.tsx";

interface IIconBadgeProps {
	icon: ComponentProps<typeof IconWrapper>["icon"];
	size?: number;
}

export function IconBadge(props: IIconBadgeProps) {
	const colorTheme = useColorTheme();
	const badgeSize = props.size ?? 136;

	return (
		<Box modifiers={[size(badgeSize, badgeSize)]} contentAlignment={"center"}>
			<Box
				modifiers={[
					size(badgeSize, badgeSize),
					rotate(-12),
					clip(Shapes.Material.Cookie9Sided),
					background(colorTheme.primaryContainer),
				]}
			/>
			<IconWrapper
				icon={props.icon}
				color={colorTheme.onPrimaryContainer}
				size={Math.round(badgeSize * 0.38)}
			/>
		</Box>
	);
}
