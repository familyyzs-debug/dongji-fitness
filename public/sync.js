const initialLibrary = library,
  initialPlans = plans;
const localKey = "dongji-community-v1:" + location.pathname;
function localReports() {
  const first = Math.min(
    season(),
    ...data.logs.map((l) => Q.index(l.d)).filter((k) => k >= 8000),
  );
  const saved = JSON.parse(localStorage.getItem(localKey + ":reports") || "{}");
  for (let q = first; q < season(); q++) saved[q] ??= Q.report(data, q);
  reports = Object.values(saved).sort((a, b) => b.q - a.q);
  localStorage.setItem(localKey + ":reports", JSON.stringify(saved));
  archivePeriod = season();
  if (page === 2) seasonPage();
}
function queueSync() {
  localStorage.setItem(localKey, JSON.stringify(data));
  localReports();
}
try {
  const saved = localStorage.getItem(localKey);
  if (saved) data = JSON.parse(saved);
  library = data.personal?.library || initialLibrary;
  plans = data.personal?.plans || initialPlans;
  draft = data.draft;
  localReports();
  $("sync").textContent = "仅本机";
  $("sync").onclick = help;
  render();
} catch {
  $("sync").textContent = "存储不可用";
  $("app").inert = true;
  $("nav").inert = true;
  alert("请检查浏览器存储权限，或通过本地 HTTP 服务打开应用。");
}
