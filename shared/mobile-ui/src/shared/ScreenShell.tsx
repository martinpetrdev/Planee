import type { Children } from "@repo-shared/mobile-utils";
import { StyleSheet, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, {
	Defs,
	Image,
	Pattern,
	RadialGradient,
	Rect,
	Stop,
} from "react-native-svg";
import { ComponentHost, useColorTheme } from "../android/index.ts";

interface IScreenShellProps {
	children?: Children;
	gradient?: boolean;
}

// @ai/assisted(Claude Opus 5.5, Claude Opus 5.6): Added the optional Material You radial glows and a tiled turbulence grain behind the Compose host, sized from the window so the glow is the same on every screen.
export function ScreenShell(props: IScreenShellProps) {
	const theme = useColorTheme();

	const { width, height } = useWindowDimensions();

	return (
		<SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
			{props.gradient && (
				// @ts-expect-error
				<Svg style={StyleSheet.absoluteFill}>
					<Defs>
						<RadialGradient
							id="glowPrimary"
							cx="10%"
							cy="0%"
							rx="120%"
							ry="60%"
						>
							<Stop offset="0" stopColor={theme.primary} stopOpacity={0.3} />
							<Stop
								offset="0.35"
								stopColor={theme.primary}
								stopOpacity={0.15}
							/>
							<Stop
								offset="0.7"
								stopColor={theme.primary}
								stopOpacity={0.036}
							/>
							<Stop offset="1" stopColor={theme.primary} stopOpacity={0} />
						</RadialGradient>
						<RadialGradient
							id="glowSecondary"
							cx="100%"
							cy="10%"
							rx="70%"
							ry="35%"
						>
							<Stop offset="0" stopColor={theme.secondary} stopOpacity={0.15} />
							<Stop
								offset="0.5"
								stopColor={theme.secondary}
								stopOpacity={0.048}
							/>
							<Stop offset="1" stopColor={theme.secondary} stopOpacity={0} />
						</RadialGradient>
						<Pattern
							id="grain"
							patternUnits="userSpaceOnUse"
							width={96}
							height={96}
						>
							<Image
								href={require("../assets/noise.png")}
								width={96}
								height={96}
							/>
						</Pattern>
					</Defs>

					{/* Not "100%", but width/height: on Android react-native-svg keeps percent sizes from the first paint, before the tab bar inset arrives */}
					<Rect width={width} height={height} fill="url(#glowPrimary)" />
					<Rect width={width} height={height} fill="url(#glowSecondary)" />
					<Rect
						width={width}
						height={height}
						fill="url(#grain)"
						opacity={0.06}
					/>
				</Svg>
			)}
			<ComponentHost>{props.children}</ComponentHost>
		</SafeAreaView>
	);
}
