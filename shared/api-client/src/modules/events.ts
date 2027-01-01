import { ApiVersion } from "@repo-shared/contracts";
import type { AxiosInstance } from "axios";
import { secios } from "secios";
import { buildURL } from "../primitives/url.ts";

const MODULE_PATH = "/events";

export function getEventsApiModule(connection: AxiosInstance) {
	const seciosInstance = secios.create(connection);

	return {
		stream: {
			async $sse() {
				return await seciosInstance.connect(
					buildURL(ApiVersion.v1, [MODULE_PATH, "/stream"]),
				);
			},
		},
	};
}
