import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { randomBytes, createHash } from "node:crypto";
const config = JSON.parse(readFileSync("wrangler.jsonc", "utf8"));
const host = config.vars.HOST;
if (
  !/^[a-z0-9.-]+$/.test(host) ||
  host.endsWith(".invalid") ||
  config.routes[0].pattern !== host ||
  !/^[a-f0-9-]{36}$/.test(config.d1_databases[0].database_id)
) {
  throw Error("请先设置自己的域名与 D1 数据库 ID。");
}
mkdirSync(".private", { mode: 0o700, recursive: true });
const code = randomBytes(24).toString("hex");
const digest = createHash("sha256").update(code).digest("hex");
const salt = randomBytes(24).toString("hex");
const sql =
  readFileSync("schema.sql", "utf8") +
  "INSERT OR IGNORE INTO owner(id,salt,setup) VALUES(1,'" +
  salt +
  "','" +
  digest +
  "');\n";
writeFileSync(".private/setup.sql", sql, { flag: "wx", mode: 0o600 });
writeFileSync(".private/code.txt", code, { flag: "wx", mode: 0o600 });
console.log("首次设置文件已写入 .private/。请勿上传或分享该目录。");
