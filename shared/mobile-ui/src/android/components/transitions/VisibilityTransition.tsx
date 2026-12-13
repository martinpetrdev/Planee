import {
	AnimatedVisibility,
	Box,
	EnterTransition,
	ExitTransition,
} from "@expo/ui/jetpack-compose";
import {
	animateContentSize,
	animated,
	graphicsLayer,
	spring,
} from "@expo/ui/jetpack-compose/modifiers";
import { type PropsWithChildren, useEffect, useState } from "react";
import {
	getPaddingModifier,
	type IPaddingModifier,
} from "../../modifiers/padding.ts";

interface IVisibilityTransitionProps
	extends PropsWithChildren,
		IPaddingModifier {
	isVisible: boolean;
}

const DAMPING = 0.6;
const STIFFNESS = 400;
const bouncy = spring({ dampingRatio: DAMPING, stiffness: STIFFNESS });

// @ai/created(Claude Opus 5.5): Notification-style entrance using bouncy springs on height (animateContentSize) and on translation and scale (animated graphicsLayer), without patching @expo/ui. Padding sits inside the animated content so it collapses with it when hidden.
export function VisibilityTransition(props: IVisibilityTransitionProps) {
	const [isShown, setIsShown] = useState(false);

	useEffect(() => {
		if (!props.isVisible) return setIsShown(false);
		// ponytail: Compose must render the hidden values for one frame first, otherwise the spring has no start point.
		const timeout = setTimeout(() => setIsShown(true), 32);
		return () => clearTimeout(timeout);
	}, [props.isVisible]);

	return (
		<Box modifiers={[animateContentSize(DAMPING, STIFFNESS)]}>
			<AnimatedVisibility
				visible={props.isVisible}
				enterTransition={EnterTransition.fadeIn()}
				exitTransition={ExitTransition.fadeOut()}
			>
				<Box
					modifiers={[
						...getPaddingModifier(props),
						graphicsLayer({
							translationY: animated(isShown ? 0 : -24, bouncy),
							scaleX: animated(isShown ? 1 : 0.9, bouncy),
							scaleY: animated(isShown ? 1 : 0.9, bouncy),
							transformOriginY: 0,
						}),
					]}
				>
					{props.children}
				</Box>
			</AnimatedVisibility>
		</Box>
	);
}
