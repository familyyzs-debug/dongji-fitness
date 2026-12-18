let library = data.personal?.library || [
    ["卧推", "", ""],
    ["划船", "", ""],
    ["深蹲", "", ""],
    ["肩推", "", ""],
    ["跑步", "", "", "公里", "分钟"],
  ],
  plans = data.personal?.plans || [
    ["胸部", "", 0],
    ["背部", "", 1],
    ["腿部", "", 2],
    ["肩部", "", 3],
    ["上肢综合", "", 0, 1],
    ["跑步", "", 4],
  ];
function buttons() {
  return (
    '<div class="planbar">' +
    plans
      .map(([n], i) => '<button onclick="start(' + i + ')">' + n + "</button>")
      .join("") +
    "</div>"
  );
}
function panel() {
  return (
    '<section class="plans"><div class="row"><h2>我的训练</h2><button class="link" onclick="logForm()">快速补记</button></div>' +
    buttons() +
    (data.personal
      ? ""
      : '<button class="soft" onclick="importPlans()">导入我的训练模板</button>') +
    "</section>"
  );
}
let draft = data.draft,
  editing;
function remember() {
  data.draft = draft;
  queueSync();
}
function exercise(i) {
  let [name, w, reps, u = "kg", v = "次数"] = library[i],
    last = data.logs.flatMap((l) => l.ex || []).find((x) => x.name === name),
    weights = String(w).split(" ");
  return {
    name,
    u,
    v,
    rows: last
      ? last.rows.map(([a, b]) => [a, b, false])
      : (reps ?? "12 12 12 12")
          .split(" ")
          .map((b, j) => [weights[j] ?? weights[0], b, false]),
  };
}
function start(i) {
  if (data.draft) {
    draft = data.draft;
    if (i != null && plans[i][0] !== draft.t) {
      if (!confirm("要放弃未完成的「" + draft.t + "」训练并重新开始吗？"))
        return;
      draft = null;
    } else return openSession();
  }
  if (i == null)
    return show(
      "选择训练",
      "<p>按动作逐组记录，勾选后才计入训练。</p>" +
        buttons() +
        '<button class="soft" onclick="logForm()">仅记录时长</button>',
    );
  let [t, ref, ...ids] = plans[i];
  let previous = data.logs.find((l) => l.t === t && l.ex),
    ex = ids.map(exercise);
  for (let x of previous?.ex || [])
    if (!ex.some((a) => a.name === x.name))
      ex.push({ ...x, rows: x.rows.map(([a, b]) => [a, b, false]) });
  draft = { t, ref, d: Q.today(), m: "", note: "", ex };
  remember();
  openSession();
}
function edit(i) {
  let l = data.logs[i];
  if (!l.ex) return logForm(i);
  draft = structuredClone(l);
  openSession(i);
}
function openSession(i) {
  editing = i;
  modal.className = "workout";
  modal.addEventListener(
    "close",
    () => {
      modal.className = "";
      render();
    },
    { once: true },
  );
  show(
    esc(draft.t) + "训练",
    '<p class="muted">' +
      (i == null
        ? draft.coach
          ? "填写实际重量和次数，做完再勾选。关闭可续记。"
          : "优先沿用上次记录。只保存勾选的组，关闭可续记。"
        : "修改后请保存。取消勾选可移除该组。") +
      '</p><div id="ex"></div><button class="soft" onclick="picker()">＋ 添加动作</button><div id="picker"></div><div class="row"><label>日期<input type="date" id="dt" max="' +
      Q.today() +
      '" value="' +
      draft.d +
      '"></label><label>总分钟（选填）<input type="number" inputmode="numeric" id="minutes" min="1" max="1440" placeholder="未计时" value="' +
      draft.m +
      '"></label></div><textarea id="memo" maxlength="200" placeholder="训练备注">' +
      esc(draft.note) +
      '</textarea><button class="danger" onclick="discard()">' +
      (i == null ? "放弃本次训练" : "删除记录") +
      '</button><div class="bottom"><button class="primary" id="finish" onclick="finish()"></button></div>',
  );
  for (let [id, k] of [
    ["dt", "d"],
    ["minutes", "m"],
    ["memo", "note"],
  ])
    $(id).oninput = (e) => {
      draft[k] = e.target.value;
      persist();
    };
  draw(0);
  modal.scrollTop = 0;
}
function persist() {
  if (editing == null) remember();
}
function rowHTML(x, i, j) {
  let [a, b, ok] = x.rows[j];
  return (
    '<div class="set"><small>' +
    (j + 1) +
    "</small>" +
    [a, b]
      .map(
        (v, k) =>
          '<input aria-label="' +
          (k ? x.v : x.u) +
          '" maxlength="22" inputmode="' +
          (k
            ? "numeric"
            : x.u.includes("×") || a === "自重" || x.u.includes("助力")
              ? "text"
              : "decimal") +
          '" value="' +
          esc(String(v)).replaceAll('"', "&quot;") +
          '" oninput="changeSet(' +
          i +
          "," +
          j +
          "," +
          k +
          ',this.value)">',
      )
      .join("") +
    '<button aria-label="完成第' +
    (j + 1) +
    '组" aria-pressed="' +
    ok +
    '" class="' +
    (ok ? "done" : "") +
    '" onclick="tick(' +
    i +
    "," +
    j +
    ',this)">' +
    icon("check") +
    "</button></div>"
  );
}
function draw(open) {
  $("ex").innerHTML = draft.ex
    .map(
      (x, i) =>
        "<details " +
        (i === open ? "open" : "") +
        "><summary>" +
        esc(x.name) +
        '<small id="count' +
        i +
        '"></small></summary>' +
        (x.range
          ? '<p class="target">参考 · ' +
            esc(String(x.range)) +
            " " +
            (x.v === "秒" ? "秒" : x.v === "每侧次数" ? "次 / 侧" : "次") +
            "</p>"
          : "") +
        '<div class="set muted"><span>组</span><span>' +
        x.u +
        "</span><span>" +
        x.v +
        "</span><span>完成</span></div>" +
        x.rows.map((_, j) => rowHTML(x, i, j)).join("") +
        '<div class="row"><button class="link" onclick="more(' +
        i +
        ')">＋ 加一组</button><button class="muted" onclick="removeEx(' +
        i +
        ')">移除动作</button></div></details>',
    )
    .join("");
  counts();
  persist();
}
function counts() {
  let total = 0;
  draft.ex.forEach((x, i) => {
    let n = x.rows.filter((r) => r[2]).length;
    total += n;
    $("count" + i).textContent = n + " / " + x.rows.length;
  });
  $("finish").textContent = "保存训练 · 已完成 " + total + " 组";
}
function changeSet(i, j, k, v) {
  draft.ex[i].rows[j][k] = v;
  persist();
}
function tick(i, j, b) {
  let r = draft.ex[i].rows[j];
  r[2] = !r[2];
  b.className = r[2] ? "done" : "";
  b.setAttribute("aria-pressed", r[2]);
  counts();
  persist();
}
function more(i) {
  let x = draft.ex[i],
    r = x.rows.at(-1);
  x.rows.push([r[0], r[1], false]);
  draw(i);
}
function removeEx(i) {
  if (confirm("移除此动作及其组数？")) {
    draft.ex.splice(i, 1);
    draw(i);
  }
}
function picker() {
  $("picker").innerHTML =
    '<div class="planbar"><button onclick="appendEx(-1)">自定义动作</button>' +
    library
      .map(
        ([n], i) => '<button onclick="appendEx(' + i + ')">' + n + "</button>",
      )
      .join("") +
    "</div>";
}
function appendEx(i) {
  let x;
  if (i < 0) {
    let name = prompt("动作名称（可带单位）")?.trim();
    if (!name) return;
    x = { name, u: "重量", v: "次数", rows: [["", "", false]] };
  } else x = exercise(i);
  draft.ex.push(x);
  $("picker").innerHTML = "";
  draw(draft.ex.length - 1);
  $("ex").lastChild.scrollIntoView({ block: "center" });
}
function discard() {
  if (!confirm("确定删除本次训练吗？")) return;
  if (editing == null) delete data.draft;
  else data.logs.splice(editing, 1);
  save("已删除");
}
function finish() {
  if (
    draft.coach &&
    draft.ex.some((x) => x.rows.some((r) => r[2] && !(Number(r[1]) > 0)))
  )
    return alert("请填写已勾选组的实际次数或秒数。");
  if (!draft.d || !$("dt").reportValidity() || !$("minutes").reportValidity())
    return;
  let ex = draft.ex
    .map((x) => ({ ...x, rows: x.rows.filter((r) => r[2]) }))
    .filter((x) => x.rows.length);
  if (!ex.length) return alert("请先勾选完成的组");
  let l = {
    ...draft,
    ex,
    m:
      +draft.m ||
      ex
        .filter((x) => x.v === "分钟")
        .flatMap((x) => x.rows)
        .reduce((s, r) => s + (Number(r[1]) || 0), 0),
  };
  if (editing == null) {
    data.logs.unshift(l);
    delete data.draft;
  } else data.logs[editing] = l;
  data.logs.sort((a, b) => b.d.localeCompare(a.d));
  save("已记录 " + ex.length + " 个动作，今天辛苦了！");
}
render();
function importPlans() {
  show(
    "导入训练模板",
    '<p>选择已保存到「文件」的训练模板 JSON。请仅导入可信来源的文件。</p><label>选择模板文件<input type="file" accept=".json,application/json" onchange="readPlans(this)"></label>',
  );
}
function validPlans(p) {
  let clean = (v) => typeof v === "string" && !/[<>&"']/.test(v);
  return (
    Array.isArray(p.library) &&
    Array.isArray(p.plans) &&
    p.library.length > 0 &&
    p.plans.length > 0 &&
    p.library.every(
      (a) =>
        Array.isArray(a) &&
        clean(a[0]) &&
        a
          .slice(1)
          .every((v) => v == null || typeof v === "number" || clean(v)) &&
        (a[2] == null || clean(a[2])),
    ) &&
    p.plans.every(
      ([t, r, ...ids]) =>
        clean(t) &&
        clean(r) &&
        ids.length &&
        ids.every((i) => Number.isInteger(i) && p.library[i]),
    )
  );
}
async function readPlans(input) {
  if (!input.files[0]) return;
  try {
    let p = JSON.parse(await input.files[0].text());
    if (!validPlans(p)) throw Error();
    data.personal = p;
    library = p.library;
    plans = p.plans;
    save("已导入 " + plans.length + " 个模板和 " + library.length + " 个动作");
  } catch {
    alert("请使用训练模板 JSON 文件");
  }
}
