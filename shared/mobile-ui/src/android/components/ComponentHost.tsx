import { Box, Host } from "@expo/ui/jetpack-compose";
import { fillMaxSize } from "@expo/ui/jetpack-compose/modifiers";
import type { Children } from "@repo-shared/mobile-utils";

interface IComponentHostProps {
	children: Children;
}

// @ai/assisted(Claude Opus 5.5): Made the host transparent so the ScreenShell gradient shows through.
export function ComponentHost(props: IComponentHostProps) {
	return (
		<Host
			style={{
				width: "100%",
				height: "100%",
				flex: 1,
			}}
		>
			<Box modifiers={[fillMaxSize()]}>{props.children}</Box>
		</Host>
	);
}
