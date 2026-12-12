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
			);

			return data;
		},
	};
}
