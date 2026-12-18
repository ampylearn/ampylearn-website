const TIMEOUT_MS = 5000;
/** Waits before the second and the third try. */
const RETRY_AFTER_MS = [400, 1200];

/** A refusal that trying again will not change. */
class Refused extends Error {}

/**
 * POSTs JSON, trying three times. Errors never contain the address or the body:
 * they end up in logs, and webhook addresses often contain a key.
 */
export async function post(
  url: string,
  body: string,
  headers: Record<string, string> = {},
) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await send(url, body, headers);
    } catch (error) {
      if (error instanceof Refused || attempt >= RETRY_AFTER_MS.length)
        throw error;
      await new Promise((resolve) =>
        setTimeout(resolve, RETRY_AFTER_MS[attempt]),
      );
    }
  }
}

async function send(
  url: string,
  body: string,
  headers: Record<string, string>,
) {
  let status: number;
  let text: string;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    status = response.status;
    text = await response.text();
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    throw new Error(timedOut ? "timed out" : "no connection");
  }

  if (status >= 200 && status < 300) return text;
  const busy = status >= 500 || status === 429 || status === 408;
  throw new (busy ? Error : Refused)(`HTTP ${status}`);
}
