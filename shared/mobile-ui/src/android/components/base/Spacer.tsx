import { Spacer as JCSpacer } from "@expo/ui/jetpack-compose";
import { weight } from "@expo/ui/jetpack-compose/modifiers";

interface ISpacerProps {
	weight?: number;
}

export function Spacer(props: ISpacerProps) {
	return <JCSpacer modifiers={[weight(props.weight ?? 1)]} />;
}
