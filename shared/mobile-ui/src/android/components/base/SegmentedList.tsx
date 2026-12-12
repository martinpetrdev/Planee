import {
	Box,
	Column,
	ListItem,
	Text,
	useMaterialColors,
} from "@expo/ui/jetpack-compose";
import {
	background,
	clickable,
	clip,
	fillMaxWidth,
	paddingAll,
	Shapes,
} from "@expo/ui/jetpack-compose/modifiers";
import {
	Children,
	cloneElement,
	isValidElement,
	type PropsWithChildren,
	type ReactNode,
} from "react";

interface ISegmentedListItemProps extends PropsWithChildren {
	title: string;
	description?: string;
	trailing?: ReactNode;
	leading?: ReactNode;
	onClick?: () => void;
	containerColor?: string;
	// Shape injected by segmented list
	shape?: {
		topStart: number;
		topEnd: number;
		bottomStart: number;
		bottomEnd: number;
	};
}

const OUTER_RADIUS = 16;
const INNER_RADIUS = 4;

export function SegmentedListItem(props: ISegmentedListItemProps) {
	const materialColors = useMaterialColors();

	return (
		<ListItem
			colors={{
				containerColor:
					props.containerColor ?? materialColors.surfaceContainerHigh,
			}}
			modifiers={[
				fillMaxWidth(),
				clip(Shapes.RoundedCorner(props.shape ?? OUTER_RADIUS)),
				props.onClick ? clickable(props.onClick) : null,
			].filter((i) => !!i)}
		>
			{props.leading && (
				<ListItem.LeadingContent>{props.leading}</ListItem.LeadingContent>
			)}
			<ListItem.HeadlineContent>
				<Text>{props.title}</Text>
			</ListItem.HeadlineContent>
			{props.description && (
				<ListItem.SupportingContent>
					<Text>{props.description}</Text>
				</ListItem.SupportingContent>
			)}
			{props.trailing && (
				<ListItem.TrailingContent>{props.trailing}</ListItem.TrailingContent>
			)}
		</ListItem>
	);
}

export function SegmentedList(props: PropsWithChildren) {
	const items = Children.toArray(props.children).filter(isValidElement);

	return (
		<Column verticalArrangement={{ spacedBy: 2 }} modifiers={[fillMaxWidth()]}>
			{items.map((child, i) =>
				cloneElement(child as any, {
					shape: getSegmentShape(i, items.length),
				}),
			)}
		</Column>
	);
}

// @ai/created(Claude Opus 5.5): Extracted the segmented corner shape from SegmentedList so lists that render items themselves, like LazyList, share it.
export function getSegmentShape(index: number, count: number) {
	const top = index === 0 ? OUTER_RADIUS : INNER_RADIUS;
	const bottom = index === count - 1 ? OUTER_RADIUS : INNER_RADIUS;

	return { topStart: top, topEnd: top, bottomStart: bottom, bottomEnd: bottom };
}
