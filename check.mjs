import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { createHash, timingSafeEqual } from "node:crypto";
import assert from "node:assert/strict";
import app from "./worker.js";
crypto.subtle.timingSafeEqual = timingSafeEqual;
const sql = new DatabaseSync(":memory:");
sql.exec(readFileSync("schema.sql", "utf8"));
const env = {
  HOST: "fitness.example.invalid",
  DB: {
    prepare(q) {
      let s = sql.prepare(q);
      return {
        args: [],
        bind(...args) {
          this.args = args;
          return this;
        },
        all() {
          return { results: s.all(...this.args) };
        },
        first() {
          return s.get(...this.args);
        },
        run() {
          return s.run(...this.args);
        },
      };
    },
    batch: (a) => a.map((x) => x.run()),
  },
  ASSETS: { fetch: () => new Response("ok") },
};
sql
  .prepare("insert into owner(id,salt,setup) values(1,?,?)")
  .run("salt", createHash("sha256").update("demo").digest("hex"));
const origin = "https://" + env.HOST;
let cookie = "";
const req = (path, method = "GET", body) =>
  app.fetch(
    new Request(origin + path, {
      method,
      headers: { origin, cookie, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
    env,
  );
assert.equal((await req("/api/state")).status, 401);
let proof = "a".repeat(64);
assert.equal(
  (await req("/login", "POST", { proof, code: "wrong" })).status,
  403,
);
let r = await req("/login", "POST", { proof, code: "demo" });
assert.equal(r.status, 204);
cookie = r.headers.get("set-cookie").split(";")[0];
assert.equal((await req("/")).status, 200);
let data = { logs: [], r: {}, goal: 3 };
assert.equal((await req("/api/state", "PUT", { rev: 0, data })).status, 200);
assert.equal((await req("/api/state", "PUT", { rev: 0, data })).status, 409);
assert.deepEqual(await (await req("/api/state")).json(), { rev: 1, data });
assert.equal((await req("/logout", "POST")).status, 204);
assert.equal((await req("/api/state")).status, 401);
assert.equal(
  (await req("/login", "POST", { proof: "b".repeat(64) })).status,
  403,
);
assert.equal((await req("/login", "POST", { proof })).status, 204);
console.log("Auth, sync, conflict, logout checks passed");
const { archive } = await import("./archive.js");
const { today, index, report } = globalThis.DongjiQuarter;
for (const [month, h] of [
  ["01", "00"],
  ["04", "00"],
  ["07", "00"],
  ["10", "00"],
]) {
  const day = "2027-" + month + "-01",
    t = Date.parse(day + "T" + h + ":00:00Z");
  assert.equal(today(t), day);
  assert.equal(index(today(t - 1)), index(day) - 1);
}
const q = index("2026-10-01"),
  log = (n, r, w = 10, name = "卧推") => ({
    d: "2026-10-04",
    ex: [
      { name, u: "kg", rows: Array.from({ length: n }, () => [w, r, true]) },
    ],
  });
const quarterTargets = { [q]: { 0: 10, 5: 10 } };
for (const [logs, n] of [
  [[log(1, 8)], 1],
  [[log(1, 10), log(1, 10)], 1],
  [[log(2, 10)], 2],
  [[log(3, 12)], 3],
  [[log(3, 12, 9)], 0],
  [[log(3, 4)], 0],
]) {
  assert.equal(report({ logs, quarterTargets }, q).goals[0].stars, n);
}
assert.equal(
  report({ quarterTargets, logs: [log(3, 12, -9, "助力引体")] }, q).goals[5]
    .stars,
  3,
);
assert.equal(
  report({ quarterTargets, logs: [log(3, 12, -11, "助力引体")] }, q).goals[5]
    .stars,
  0,
);
let old = { quarterTargets, logs: [log(3, 12)] };
sql.prepare("UPDATE fitness SET payload=?").run(JSON.stringify(old));
const t = Date.parse("2027-01-01T00:00:00Z");
assert.equal((await archive(env.DB, t - 1)).length, 0);
assert.equal((await archive(env.DB, t))[0].stars, 3);
assert.equal(report(old, q + 1).stars, 0);
sql.prepare("UPDATE fitness SET payload=?").run(JSON.stringify(data));
assert.equal((await archive(env.DB, t))[0].stars, 3);
assert.equal((await req("/api/reports")).status, 401);
console.log(
  "UTC, 4 quarter boundaries, 3 star levels, assistance, immutable archive passed",
);
