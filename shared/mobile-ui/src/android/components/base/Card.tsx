// @ai/assisted(Claude Opus 5.6): Ported the author's Card wrapper from the previous app version and made it take the segment shape used by the lists.

import { Shape, Surface } from "@expo/ui/jetpack-compose";
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";
import type { PropsWithChildren } from "react";
import { useColorTheme } from "../../hooks/useColorTheme.ts";
import type { IPaddingModifier } from "../../modifiers/padding.ts";
import { FlexContainer } from "./FlexContainer.tsx";
import type { getSegmentShape } from "./SegmentedList.tsx";

interface ICardProps extends PropsWithChildren, IPaddingModifier {
	shape: ReturnType<typeof getSegmentShape>;
	onClick?: () => void;
}

export function Card({ shape, onClick, children, ...padding }: ICardProps) {
	const colorTheme = useColorTheme();

	return (
		<Surface
			color={colorTheme.surfaceContainerHigh}
			contentColor={colorTheme.onSurface}
			shape={Shape.RoundedCorner({ cornerRadii: shape })}
			modifiers={[fillMaxWidth()]}
			onClick={onClick}
		>
			<FlexContainer direction={"column"} containerFill={"width"} {...padding}>
				{children}
			</FlexContainer>
		</Surface>
	);
}
