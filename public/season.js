const Q = globalThis.DongjiQuarter,
  season = () => Q.index(Q.today());
let reports = [],
  archivePeriod = null,
  archiveError = false,
  requesting = false,
  selectedQuarter = null;
function homeCoaches() {
  return `<section class="faculty"><div class="row"><h2>名师模板</h2><button class="link" onclick="render(3);scrollTo(0,0)">全部 10 节</button></div><div class="coachGrid">${coaches.map((c, i) => `<button onclick="chooseCoach(${i});render(3);scrollTo(0,0)"><span class="mark">${["谭", "JE", "SS"][i]}</span><span><b>${c.short}</b><small>${["推 · 拉 · 腿", "全身训练", "上下肢交替"][i]}</small></span></button>`).join("")}</div></section>`;
}
async function getReports(force = false) {
  if (!globalThis.DONGJI_CLOUD) return localReports();
  if (requesting || (!force && archivePeriod === season())) return;
  requesting = true;
  archiveError = false;
  try {
    const response = await fetch("/api/reports", {
      cache: "no-store",
      redirect: "error",
    });
    if (!response.ok) throw Error();
    const items = await response.json();
    if (!Array.isArray(items)) throw Error();
    reports = items;
    archivePeriod = season();
  } catch {
    archiveError = true;
  } finally {
    requesting = false;
    if (page === 2) seasonPage();
  }
}
function changePeriod(q) {
  selectedQuarter = q;
  seasonPage();
  scrollTo(0, 0);
}
const starsHTML = (n) =>
  '<span class="stars" aria-label="' +
  n +
  ' 星">' +
  "★".repeat(n) +
  "<span>" +
  "☆".repeat(3 - n) +
  "</span></span>";
function goalTile(g, i, history) {
  const n = g.stars;
  const label = g.assist ? "助力不超过 " : "";
  const value = g.max === null ? "暂无" : g.max + " kg";
  return `<details class="lift" ${!i ? "open" : ""}><summary><div class="row"><b>${esc(g.name)}</b>${starsHTML(n)}</div><div class="row"><span>${g.target == null ? "待设置" : label + g.target + " kg"}</span><small>${g.assist ? "最少助力" : "最佳重量"}　${value}</small></div></summary>
 ${g.levels.map(([sets, reps], k) => `<div class="threshold"><span>${k + 1} 星</span><b>${sets} 组 × ${reps} 次</b><small>${n > k ? "已达成" : (g.top[k] || 0) + " / " + sets + " 组"}</small></div>`).join("")}
 <div class="row"><small>${g.earned ? "最高星达成于 " + g.earned : g.baseline != null ? "上季参考 " + g.baseline + " kg" : "按单次训练统计"}</small>${history ? "" : `<button class="link" onclick="editTarget(${i})">调整目标</button>`}</div></details>`;
}
function editTarget(i) {
  const q = season(),
    g = Q.report(data, q).goals[i];
  show(
    g.name,
    '<form id="weightForm"><label for="targetKg">本季度' +
      (g.assist ? "助力上限" : "目标重量") +
      '（kg）</label><input id="targetKg" type="number" min="0.01" max="1000" step="0.01" inputmode="decimal" required value="' +
      (g.target ?? "") +
      '"><br><p>保存后按新目标重新计算本季度星级。往季报告保持原样。</p><button class="primary">保存本季目标</button></form>',
  );
  $("weightForm").onsubmit = (e) => {
    e.preventDefault();
    if (season() !== q) {
      modal.close();
      return render(2);
    }
    data.quarterTargets ??= {};
    data.quarterTargets[q] ??= {};
    data.quarterTargets[q][i] = Number($("targetKg").value);
    save("本季目标已更新");
  };
}
function seasonPage() {
  const q = season(),
    previous = reports.find((r) => r.q === selectedQuarter),
    r = previous || Q.report(data, q);
  const diff = r.days - r.priorDays;
  const m = (r.q % 4) * 3 + 1;
  $("app").innerHTML =
    `<div class="season"><div class="row"><h2>${previous ? "季度报告" : "季度成就"}</h2><button class="link" onclick="document.getElementById('past').scrollIntoView()">往季报告 · ${reports.length}</button></div>
 <div class="seasonTop"><div class="row"><b>${Q.tag(r.q)}</b><span>${m}–${m + 2} 月</span></div>
 <div class="points">${r.stars} <span>★ / ${3 * r.goals.length} 星</span></div>
 <div class="quarterMetrics">${[
   [r.days, "训练日"],
   [r.sessions, "次训练"],
   [r.sets, "动作组"],
   [r.km, "公里跑步"],
 ]
   .map(([n, t]) => `<div><b>${n}</b><small>${t}</small></div>`)
   .join("")}</div></div>
 <p class="caption">统计时区 ${Q.zone} · ${previous ? "已归档，保留结算时的数据。" : "下次重置 " + Q.start(q + 1) + " 00:00，历史记录保留。"}</p>
 ${previous ? '<button class="soft" onclick="changePeriod(null)">返回本季度</button>' : ""}
 <section><h2>训练回顾</h2><p class="caption">${r.priorDays ? "较上一季度" + (diff === 0 ? "训练天数相同" : (diff > 0 ? "多" : "少") + Math.abs(diff) + " 天") : "上季无训练记录"} · 已填时长 ${r.minutes} 分钟</p>
 ${r.months.map((n, i) => `<div class="month"><span>${m + i} 月</span><i><em style="width:${(n / Math.max(1, ...r.months)) * 100}%"></em></i><b>${n} 天</b></div>`).join("")}
 <p class="caption">${r.frequent.length ? "常练动作　" + r.frequent.map(([name, n]) => esc(name) + " " + n + " 组").join("、") : "没有已勾选的力量动作"}</p></section>
 <section><h2>力量星级</h2><p class="caption">同一次训练内，达到目标重量及次数的已勾选组才计星。最佳重量取至少 5 次的一组。助力越少难度越高。星级仅作记录，不要求一次冲星。</p>
 ${r.goals.map((g, i) => goalTile(g, i, !!previous)).join("")}
 <p class="caption">新季度星级清零。目标优先参考上季最佳重量，没有记录时请自行设置。历史季度按相同规则回算。</p></section>
 <section id="past"><h2>往季报告</h2>${archiveError ? '<button class="link" onclick="getReports(true)">未读取到报告，点击重试</button>' : ""}
 ${reports.map((a) => `<button class="row entry" onclick="changePeriod(${a.q})"><b>${Q.tag(a.q)}</b><small>${a.days} 天 · ${a.stars} 星</small></button>`).join("") || '<p class="caption">' + (archivePeriod === q ? "首个季度结束后会在这里归档。" : "正在读取归档…") + "</p>"}
 ${reports.length ? '<button class="soft" onclick="downloadReports()">导出全部季度报告</button>' : ""}</section></div>`;
}
function downloadReports() {
  const a = document.createElement("a");
  a.download = "动迹-季度报告.json";
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(reports, null, 2)], { type: "application/json" }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
