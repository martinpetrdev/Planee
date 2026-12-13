import { type MaterialIcon, NativeTabs } from "expo-router/native-tabs";

interface ITab {
	label: string;
	href: string;
	icon: MaterialIcon["md"];
}

interface ITabbarProps {
	tabs: ITab[];
}

export function Tabbar(props: ITabbarProps) {
	return (
		<NativeTabs>
			{props.tabs.map((tab) => (
				<NativeTabs.Trigger name={tab.href} key={tab.href}>
					<NativeTabs.Trigger.Icon md={tab.icon} />
					<NativeTabs.Trigger.Label>{tab.label}</NativeTabs.Trigger.Label>
				</NativeTabs.Trigger>
			))}
		</NativeTabs>
	);
}
