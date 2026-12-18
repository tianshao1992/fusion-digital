import vinext from "vinext";
import { defineConfig } from "vite";
import hostingConfig from "./.openai/hosting.json";
import sitesStaticOffloadLock from "./assets/sites-static-offload.lock.json" with { type: "json" };
import { sites } from "./build/sites-vite-plugin";
import { fusionDataPreview } from "./build/fusion-data-preview";
import { localAgentPreview } from "./build/local-agent-preview";

const SITE_CREATOR_PLACEHOLDER_DATABASE_ID =
  "00000000-0000-4000-8000-000000000000";

const { d1, r2 } = hostingConfig;

// macOS Seatbelt blocks FSEvents, so Codex previews need polling for HMR.
const isCodexSeatbeltSandbox = process.env.CODEX_SANDBOX === "seatbelt";
const sitesStaticOffloadWorkerFirst = [
  ...sitesStaticOffloadLock.files
    .filter(({ sourcePath }) => !sourcePath.includes("/"))
    .map(({ route }) => route),
  ...new Set(sitesStaticOffloadLock.files
    .filter(({ sourcePath }) => sourcePath.startsWith("models/"))
    .map(({ route }) => `${route.split("/").slice(0, -1).join("/")}/*`)),
];

const localBindingConfig = {
  main: "./worker/index.ts",
  compatibility_flags: ["nodejs_compat"],
  assets: {
    binding: "ASSETS",
    run_worker_first: [
      ...sitesStaticOffloadWorkerFirst,
      "/device-assets/iter-high-detail/v1/*",
      "/device-data/exl50u-efit",
      "/device-data/exl50u-efit/*",
      "/data/exl50u-efit",
      "/data/exl50u-efit/*",
      "/device-data/exl50u-efit-v2",
      "/device-data/exl50u-efit-v2/*",
      "/data/exl50u-efit-v2",
      "/data/exl50u-efit-v2/*",
      "/device-data/exl50u-efit-measured-v1",
      "/device-data/exl50u-efit-measured-v1/*",
      "/data/exl50u-efit-measured-v1",
      "/data/exl50u-efit-measured-v1/*",
      "/device-data/exl50u-fieldlines-v1",
      "/device-data/exl50u-fieldlines-v1/*",
      "/data/exl50u-fieldlines-v1",
      "/data/exl50u-fieldlines-v1/*",
    ],
  },
  d1_databases: d1
    ? [
        {
          binding: d1,
          database_name: "site-creator-d1",
          database_id: SITE_CREATOR_PLACEHOLDER_DATABASE_ID,
        },
      ]
    : [],
  r2_buckets: r2
    ? [
        {
          binding: r2,
          bucket_name: "site-creator-r2",
        },
      ]
    : [],
};

export default defineConfig(async () => {
  // Keep Wrangler and Miniflare state project-local. These are non-secret tool
  // settings; application environment belongs in ignored `.env*` files.
  process.env.WRANGLER_WRITE_LOGS ??= "false";
  process.env.WRANGLER_LOG_PATH ??= ".wrangler/logs";
  process.env.MINIFLARE_REGISTRY_PATH ??= ".wrangler/registry";

  // Wrangler snapshots its log path while the Cloudflare plugin is imported.
  const { cloudflare } = await import("@cloudflare/vite-plugin");

  return {
    // Compact SSR output and local bindings; do not rewrite expressions.
    // RSC stays unminified for the existing embedded-search integrity gate.
    environments: {
      ssr: { build: { rolldownOptions: { output: {
        minify: { compress: false, mangle: true, codegen: { removeWhitespace: true } },
        comments: { legal: true },
      } } } },
    },
    server: isCodexSeatbeltSandbox
      ? { watch: { useFsEvents: false, usePolling: true } }
      : undefined,
    plugins: [
      localAgentPreview(),
      fusionDataPreview(),
      vinext(),
      sites(),
      cloudflare({
        viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
        config: localBindingConfig,
      }),
    ],
  };
});
