// @ai/created(Claude Opus 5.5): Wrapped the Compose LazyColumn so long lists scroll and only render visible rows.

import { LazyColumn } from "@expo/ui/jetpack-compose";
import { fillMaxSize } from "@expo/ui/jetpack-compose/modifiers";
import { type ReactElement, useCallback } from "react";

interface ILazyListProps<T> {
	data: readonly T[];
	keyExtractor: (item: T, index: number) => string;
	/** Wrap in useCallback, otherwise every row re-renders on each parent render */
	renderItem: (item: T, index: number) => ReactElement;
	padding?: number;
	gap?: number;
}

export function LazyList<T>(props: ILazyListProps<T>) {
	const padding = props.padding ?? 0;
	const { renderItem } = props;

	const renderRow = useCallback(
		({ item, index }: { item: T; index: number }) => renderItem(item, index),
		[renderItem],
	);

	return (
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
			<LazyColumn.Items data={props.data} keyExtractor={props.keyExtractor}>
				{renderRow}
			</LazyColumn.Items>
		</LazyColumn>
	);
}
