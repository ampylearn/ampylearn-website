import "server-only";

import { parseLeadsConfig } from "./config";
import { deliverTo } from "./deliver";
import type { Lead } from "./types";

export { toLead } from "./toLead";

/** Throws if the lead could not be delivered, or the settings are wrong. */
export async function deliverLead(lead: Lead) {
  const { drivers } = parseLeadsConfig(process.env);
  await deliverTo(drivers, lead);
}
