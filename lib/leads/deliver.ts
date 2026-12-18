import type { LeadDriver } from "./config";
import { send } from "./drivers";
import { maskLead } from "./mask";
import type { Lead } from "./types";

/**
 * Sends the lead to every driver at once. One success is enough; failures are
 * logged. Throws if the lead arrived nowhere. Neither says who the lead is about.
 */
export async function deliverTo(drivers: LeadDriver[], lead: Lead) {
  const results = await Promise.allSettled(
    drivers.map((driver) => send(lead, driver)),
  );
  const failures = results.flatMap((result, index) =>
    result.status === "rejected"
      ? [`${drivers[index].name}: ${(result.reason as Error).message}`]
      : [],
  );
  if (failures.length === 0) return;

  const summary = `(${failures.join("; ")}) ${JSON.stringify(maskLead(lead))}`;
  if (failures.length === drivers.length)
    throw new Error(`NOT DELIVERED ${summary}`);
  console.error(`[lead] partly delivered ${summary}`);
}
