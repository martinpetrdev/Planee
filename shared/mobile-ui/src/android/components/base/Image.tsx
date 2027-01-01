import { type ImageSource, Image as JCImage } from "@expo/ui/jetpack-compose";
import {
	getPaddingModifier,
	type IPaddingModifier,
} from "../../modifiers/padding.ts";
import { getSizeModifier, type ISizeModifier } from "../../modifiers/size.ts";

interface IImageProps extends ISizeModifier, IPaddingModifier {
	src: ImageSource;
}

export function Image(props: IImageProps) {
	return (
		<JCImage
			modifiers={[...getSizeModifier(props), ...getPaddingModifier(props)]}
			source={props.src}
		/>
	);
}
