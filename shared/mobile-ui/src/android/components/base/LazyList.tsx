// @ai/created(Claude Opus 5.5): Wrapped the Compose LazyColumn so long lists scroll and only render visible rows, with an optional rounded viewport and a bottom fade that hints at more rows and slides away at the end. Rows are keyed so recycled rows do not keep another item's state.

import { Box, LazyColumn, RNHostView } from "@expo/ui/jetpack-compose";
import {
	clip,
	fillMaxSize,
	fillMaxWidth,
	height,
	onGloballyPositioned,
	Shapes,
} from "@expo/ui/jetpack-compose/modifiers";
import {
	Fragment,
	type ReactElement,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import { Animated } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { useColorTheme } from "../../hooks/useColorTheme.ts";

interface ILazyListProps<T> {
	data: readonly T[];
	/** Keep stable (module level or useCallback), otherwise every row re-renders on each parent render */
	keyExtractor: (item: T, index: number) => string;
	renderItem: (item: T, index: number) => ReactElement;
	padding?: number;
	gap?: number;
	cornerRadius?: number;
	fadeBottom?: boolean;
}

export function LazyList<T>(props: ILazyListProps<T>) {
	const padding = props.padding ?? 0;
	const { renderItem, keyExtractor, fadeBottom } = props;
	const count = props.data.length;

	const scroll = useIsScrolledToEnd(count);
	const { onLastRowPositioned } = scroll;

	const renderRow = useCallback(
		({ item, index }: { item: T; index: number }) => (
			<Fragment key={keyExtractor(item, index)}>
				{fadeBottom && index === count - 1 ? (
					<Box
						modifiers={[
							fillMaxWidth(),
							onGloballyPositioned(onLastRowPositioned),
						]}
					>
						{renderItem(item, index)}
					</Box>
				) : (
					renderItem(item, index)
				)}
			</Fragment>
		),
		[renderItem, keyExtractor, count, fadeBottom, onLastRowPositioned],
	);

	return (
		<Box
			contentAlignment={"bottomCenter"}
			modifiers={[
				fillMaxSize(),
				clip(Shapes.RoundedCorner(props.cornerRadius ?? 0)),
				...(fadeBottom
					? [onGloballyPositioned(scroll.onViewportPositioned)]
					: []),
			]}
		>
			<LazyColumn
				verticalArrangement={{ spacedBy: props.gap ?? 0 }}
				contentPadding={{
					start: padding,
					top: padding,
					end: padding,
					bottom: padding,
				}}
				modifiers={[fillMaxSize()]}
			>
				<LazyColumn.Items data={props.data} keyExtractor={keyExtractor}>
					{renderRow}
				</LazyColumn.Items>
			</LazyColumn>
			{fadeBottom && <BottomFade isVisible={!scroll.isAtEnd} />}
		</Box>
	);
}

interface IPositionedLayout {
	y: number;
	height: number;
}

// Rounding between the two window positions can leave a fully visible last row a fraction of a dp below the viewport
const POSITION_TOLERANCE = 1;

function useIsScrolledToEnd(count: number) {
	const [viewportBottom, setViewportBottom] = useState(0);
	const [lastRow, setLastRow] = useState({ count: 0, bottom: 0 });

	const onViewportPositioned = useCallback(
		(layout: IPositionedLayout) => setViewportBottom(layout.y + layout.height),
		[],
	);
	const onLastRowPositioned = useCallback(
		(layout: IPositionedLayout) =>
			setLastRow({ count, bottom: layout.y + layout.height }),
		[count],
	);

	const isAtEnd =
		count === 0 ||
		(lastRow.count === count &&
			lastRow.bottom <= viewportBottom + POSITION_TOLERANCE);

	return { isAtEnd, onViewportPositioned, onLastRowPositioned };
}

const FADE_HEIGHT = 48;
const FADE_DURATION = 250;

function BottomFade(props: { isVisible: boolean }) {
	const colorTheme = useColorTheme();

	// Starts hidden so short lists do not flash the fade before they are measured
	const offset = useRef(new Animated.Value(FADE_HEIGHT)).current;

	useEffect(() => {
		Animated.timing(offset, {
			toValue: props.isVisible ? 0 : FADE_HEIGHT,
			duration: FADE_DURATION,
			useNativeDriver: true,
		}).start();
	}, [props.isVisible, offset]);

	return (
		<RNHostView modifiers={[fillMaxWidth(), height(FADE_HEIGHT)]}>
			<Animated.View
				pointerEvents="none"
				style={{ flex: 1, transform: [{ translateY: offset }] }}
			>
				<Svg width="100%" height="100%">
					<Defs>
						<LinearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
							<Stop
								offset="0"
								stopColor={colorTheme.background}
								stopOpacity={0}
							/>
							<Stop
								offset="1"
								stopColor={colorTheme.background}
								stopOpacity={1}
							/>
						</LinearGradient>
					</Defs>
					<Rect width="100%" height="100%" fill="url(#fade)" />
				</Svg>
			</Animated.View>
		</RNHostView>
	);
}
