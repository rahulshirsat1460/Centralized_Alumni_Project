import dotenv from "dotenv";

dotenv.config();

const toNumber = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const config = {
  port: toNumber(process.env.PORT, 4000),
  monitorIntervalMs: toNumber(process.env.MONITOR_INTERVAL_MS, 10_000),
  defaultChainId: toNumber(process.env.DEFAULT_CHAIN_ID, 11155111),
  databasePath: process.env.DATABASE_PATH || "./data/monitor.db",
  rpcUrl: process.env.RPC_URL || "",
  adminUsername: process.env.ADMIN_USERNAME || "admin",
  adminPassword: process.env.ADMIN_PASSWORD || "change-this-password",
  authTokenSecret: process.env.AUTH_TOKEN_SECRET || "replace-with-a-long-random-string"
};
