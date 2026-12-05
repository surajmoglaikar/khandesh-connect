import path from "node:path";
import { DataSource } from "typeorm";
import { DATABASE } from "../config/env";
import { entities } from "../database/entities";

const isProd = process.env.NODE_ENV === "production";

if (!DATABASE.HOST) {
  throw new Error("DATABASE.HOST is not set");
}
if (!DATABASE.PORT) {
  throw new Error("DATABASE.PORT is not set");
}
if (!DATABASE.USERNAME) {
  throw new Error("DATABASE.USERNAME is not set");
}
if (!DATABASE.MAX_CONNECTIONS || DATABASE.MAX_CONNECTIONS <= 0) {
  throw new Error("DATABASE.MAX_CONNECTIONS is not set");
}
if (
  !DATABASE.IDLE_TIMEOUT_MS ||
  DATABASE.IDLE_TIMEOUT_MS <= 0
) {
  throw new Error("DATABASE.IDLE_TIMEOUT_MS is not set");
}
if (
  !DATABASE.CONNECT_TIMEOUT_MS ||
  DATABASE.CONNECT_TIMEOUT_MS <= 0
) {
  throw new Error("DATABASE.CONNECT_TIMEOUT_MS is not set");
}

export const AppDataSource = new DataSource({
  type: "postgres",
  host: DATABASE.HOST,
  port: DATABASE.PORT,
  username: DATABASE.USERNAME,
  password: DATABASE.PASSWORD,
  database: DATABASE.NAME,

  entities: isProd
    ? [path.join(process.cwd(), "dist", "models", "**", "*.js")]
    : entities,

  migrations: [
    isProd
      ? path.join(process.cwd(), "dist", "database", "migrations", "*.js")
      : path.join(process.cwd(), "src", "database", "migrations", "*.ts"),
  ],
  extra: {
    max: DATABASE.MAX_CONNECTIONS,
    min: 1,
    idleTimeoutMillis: DATABASE.IDLE_TIMEOUT_MS,
    connectionTimeoutMillis: DATABASE.CONNECT_TIMEOUT_MS,
  },

  synchronize: false,
  logging: false,
});