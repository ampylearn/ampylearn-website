// `npm run build:strict`: a production build that stops on anything missing
// for launch, such as NEXT_PUBLIC_SITE_URL (see lib/siteUrl.ts). Vercel
// production builds are strict anyway.
import { spawnSync } from "node:child_process";

const { status } = spawnSync("npx", ["next", "build"], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, AMPY_STRICT_BUILD: "1" },
});
process.exit(status ?? 1);
