import {
	ApiVersion,
	type SyncResponse,
	type SyncSchema,
} from "@repo-shared/contracts";
import type { AxiosInstance } from "axios";
import type { z } from "zod";
import { buildURL } from "../primitives/url.ts";

const MODULE_PATH = "/sync";

export function getSyncApiModule(connection: AxiosInstance) {
	return {
		async $post(body: z.input<typeof SyncSchema>) {
			const { data } = await connection.post<SyncResponse>(
				buildURL(ApiVersion.v1, [MODULE_PATH]),
				body,
				// @ai/created(Claude Opus 5.5): Timeout so a request cut off by a network drop fails instead of hanging the sync loop forever (RN sets no socket timeout).
				{ timeout: 15_000 },
			);

			return data;
		},
	};
}
