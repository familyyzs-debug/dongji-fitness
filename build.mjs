// Only copy application assets. Local config and bootstrap files stay outside the asset directory.
import { mkdirSync, copyFileSync, writeFileSync } from "node:fs";
mkdirSync("dist", { recursive: true });
for (const file of [
  "index.html",
  "icon.png",
  "icon.svg",
  "lake.svg",
  "app.js",
  "training.js",
  "coaches.css",
  "coaches.js",
  "season.css",
  "season.js",
  "quarters.js",
]) {
  copyFileSync("public/" + file, "dist/" + file);
}
writeFileSync(
  "dist/mode.js",
  "globalThis.DONGJI_CLOUD=true;globalThis.DONGJI_ZONE='UTC';\n",
);
copyFileSync("sync.js", "dist/sync.js");
