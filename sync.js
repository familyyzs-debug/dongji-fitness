const syncLabel = $("sync"),
  cacheKey = "dongji-pending-v1";
let rev = 0,
  busy = false,
  conflict = false,
  queued = false,
  wait,
  ready = false;
function statusText(s) {
  syncLabel.textContent = s;
}
function queueSync() {
  localStorage.setItem(cacheKey, JSON.stringify({ rev, data }));
  queued = true;
  statusText(conflict ? "版本冲突 · 点此处理" : "等待同步");
  clearTimeout(wait);
  wait = setTimeout(syncNow, 600);
}
async function remote(options = {}) {
  let res = await fetch("/api/state", {
    cache: "no-store",
    redirect: "error",
    ...options,
  });
  if (res.status === 409) {
    conflict = true;
    throw Error("版本冲突 · 点此处理");
  }
  if (res.status === 401) throw Error("登录到期 · 点击重新登录");
  if (!res.ok)
    throw Error(
      res.status === 413 ? "文件太大 · 请导出备份" : "同步失败 · 点此重试",
    );
  return res.json();
}
function applyRemote(r) {
  rev = r.rev;
  if (r.data) data = r.data;
  library = data.personal?.library || initialLibrary;
  plans = data.personal?.plans || initialPlans;
  draft = data.draft;
  render();
}
const initialLibrary = library,
  initialPlans = plans;
async function syncNow() {
  if (busy || conflict) return;
  busy = true;
  try {
    if (!ready) {
      let r = await remote(),
        pending = JSON.parse(localStorage.getItem(cacheKey) || "null");
      applyRemote(pending || r);
      ready = true;
      getReports();
      $("app").inert = false;
      $("nav").inert = false;
      $("info").disabled = false;
      if (pending) {
        queued = true;
        if (pending.rev !== r.rev) {
          conflict = true;
          throw Error("版本冲突 · 点此处理");
        }
      }
    }
    if (!queued && !modal.open) {
      let r = await remote();
      if (!queued && !modal.open && r.rev > rev) applyRemote(r);
    }
    while (queued) {
      statusText("同步中…");
      const body = JSON.stringify({ rev, data });
      let r = await remote({
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body,
      });
      rev = r.rev;
      queued = JSON.stringify({ rev: rev - 1, data }) !== body;
      if (queued) localStorage.setItem(cacheKey, JSON.stringify({ rev, data }));
      else localStorage.removeItem(cacheKey);
    }
    statusText("云端已同步");
  } catch (e) {
    statusText(e.message.includes("·") ? e.message : "连接失败 · 点击重新登录");
  } finally {
    busy = false;
  }
}
syncLabel.onclick = () => {
  if (conflict) {
    show(
      "两台设备有不同版本",
      '<p>已停止自动覆盖。请先下载本机备份，再选择要保留的版本。</p><button class="soft" onclick="backup()">下载本机备份</button><button class="soft" id="useRemote">载入云端版本</button><button class="soft" id="useLocal">用本机版本替换云端</button>',
    );
    $("useRemote").onclick = () => {
      if (confirm("放弃本机未同步的修改？")) {
        localStorage.removeItem(cacheKey);
        location.reload();
      }
    };
    $("useLocal").onclick = async () => {
      if (confirm("覆盖云端及其他设备的记录？")) {
        try {
          let r = await remote();
          rev = r.rev;
          conflict = false;
          modal.close();
          queueSync();
        } catch {
          alert("连接失败，请先备份并重新登录");
        }
      }
    };
  } else if (syncLabel.textContent.includes("登录")) location.reload();
  else syncNow();
};
$("app").inert = true;
$("nav").inert = true;
$("info").disabled = true;
syncNow();
setInterval(() => {
  if (!document.hidden) syncNow();
}, 15000);
addEventListener("online", syncNow);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden || queued) syncNow();
  if (!document.hidden && ready && archivePeriod !== season()) {
    render();
    getReports();
  }
});
addEventListener("beforeunload", (e) => {
  if (queued) {
    e.preventDefault();
    e.returnValue = true;
  }
});
async function logout() {
  if (queued || busy) {
    alert("请先等待同步完成");
    return;
  }
  const r = await fetch("/logout", { method: "POST" });
  if (r.status === 204) location.replace("/");
}
addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
