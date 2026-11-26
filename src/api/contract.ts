import { extractContract } from "@rest-rpc/core";

import { router } from "./router.ts";

export function getContract() {
  return extractContract(router);
}
