import vm from "node:vm";
import fs from "node:fs";
import assert from "node:assert/strict";
const els = {},
  storage = new Map();
const document = {
  getElementById: (k) => (els[k] ??= {}),
  addEventListener() {},
};
const sandbox = () =>
  vm.createContext({
    document,
    location: { pathname: "/" },
    localStorage: {
      getItem: (k) => storage.get(k),
      setItem: (k, v) => storage.set(k, v),
    },
    setTimeout() {},
    clearTimeout() {},
    addEventListener() {},
    setInterval() {},
    modal: { close() {}, addEventListener() {}, showModal() {} },
    alert(s) {
      throw Error(s);
    },
  });
function load() {
  const context = sandbox();
  for (const [, file] of fs
    .readFileSync("public/index.html", "utf8")
    .matchAll(/script src="(.*?)"/g))
    vm.runInContext(fs.readFileSync("public/" + file, "utf8"), context);
  return context;
}
const app = load();
assert(els.app.innerHTML.includes("名师模板"));
assert.equal(vm.runInContext("data.logs.length", app), 0);
assert.equal(
  vm.runInContext(
    "Q.report(data,season()).goals.every(g=>g.target===null)",
    app,
  ),
  true,
);
app.render(2);
assert(els.app.innerHTML.includes("待设置"));
app.render(3);
for (let c = 0; c < 3; c++)
  for (let d = 0; d < [3, 3, 4][c]; d++) {
    app.chooseCoach(c, d);
    assert(els.app.innerHTML.includes("教练要点"));
    app.coachStart();
    app.changeSet(0, 0, 1, "9");
    app.tick(0, 0, { setAttribute() {} });
    els.dt.reportValidity = els.minutes.reportValidity = () => true;
    app.finish();
  }
assert.equal(vm.runInContext("data.logs.length", load()), 10);
console.log("Empty start, goals, coach templates and persistence passed");
