import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { AdaptersConfig } from "@milacart/core";
import { AdaptersConfigSchema } from "@milacart/core";
import { parseCorsOrigins } from "./cors.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

export interface AppConfig {
  port: number;
  host: string;
  corsOrigins: string[];
  adapters: AdaptersConfig;
}

export function loadConfig(): AppConfig {
  const configPath = join(__dirname, "..", "adapters.config.json");
  const raw = JSON.parse(readFileSync(configPath, "utf-8")) as unknown;
  const adapters = AdaptersConfigSchema.parse(raw);

  return {
    port: Number(process.env.PORT ?? 3001),
    host: process.env.HOST ?? "0.0.0.0",
    corsOrigins: parseCorsOrigins(process.env.CORS_ORIGIN),
    adapters,
  };
}
