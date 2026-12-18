/** Runs once when a server starts. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { checkBookingEnv } = await import("./lib/bookingEnv");

  try {
    checkBookingEnv(process.env);
  } catch (error) {
    // The site itself still works, and the form tells parents that it failed.
    console.error(`\n⚠ ${(error as Error).message}\n`);
  }
  if (
    process.env.NODE_ENV === "production" &&
    !process.env.UPSTASH_REDIS_REST_URL
  )
    console.warn(
      "⚠ Booking rate limit: no Upstash settings, so each server instance counts separately.",
    );
}
