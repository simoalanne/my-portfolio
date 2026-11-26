import type { InferClientResponse } from "@rest-rpc/core";

import { queryUtils } from "@/api/client";
import type { router } from "@/api/router";

export type Portfolio = InferClientResponse<typeof router.portfolio>["body"];

export const portfolioQuery = queryUtils.portfolio.queryOptions({
  select: (response) => response.body,
});
