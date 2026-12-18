const $ = (id) => document.getElementById(id),
  paths = {
    layers: "M12 3L2 8 12 13 22 8ZM2 12L12 17 22 12M2 16L12 21 22 16",
    home: "M3 10L12 3 21 10V21H15V14H9V21H3Z",
    book: "M5 3H20V21H5Q3 21 3 19V5Q3 3 5 3M3 18Q3 16 5 16H20M8 8H15",
    bell: "M3 17H21Q19 15 19 10A7 7 0 0 0 5 10Q5 15 3 17M10 21Q12 23 14 21",
    plus: "M4 12H20M12 4V20",
    check: "M4 12L10 18 20 6",
    close: "M6 6L18 18M18 6L6 18",
    info: "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 11V17M12 7V7.5",
    date: "M3 5H21V21H3ZM3 10H21M8 3V7M16 3V7",
    run: "M2 14H7L10 5 14 19 17 10 19 14H22",
    chart: "M5 20V13M12 20V4M19 20V9",
    edit: "M4 16L16 4 20 8 8 20 3 21ZM14 6L18 10",
  };
const icon = (k) =>
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" aria-hidden="true"><path d="' +
    paths[k] +
    '"/></svg>',
  pad = (n) => String(n).padStart(2, "0"),
  date = (d) =>
    d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()),
  shift = (d, n) => {
    let x = new Date(d);
    x.setDate(x.getDate() + n);
    return x;
  },
  day = (d) => (d.getDay() + 6) % 7,
  wd = "一二三四五六日",
  types = [
    "跑步",
    "力量训练",
    "骑行",
    "步行",
    "瑜伽",
    "游泳",
    "球类",
    "拉伸",
    "其他",
  ],
  esc = (s) =>
    s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
let data = {
    logs: [],
    goal: 3,
    r: { on: false, time: "19:00", days: [0, 2, 4] },
  },
  page = 0,
  timer,
  now,
  week;
$("info").innerHTML = icon("info");
function msg(s) {
  $("toast").textContent = s;
  $("toast").hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => ($("toast").hidden = true), 3200);
}
function save(s) {
  try {
    queueSync();
  } catch {
    alert("无法保存，请检查浏览器存储空间");
    return false;
  }
  modal.close();
  render();
  msg(s);
  return true;
}
function show(title, html) {
  modal.innerHTML =
    '<div class="row"><h2>' +
    title +
    '</h2><button aria-label="关闭" onclick="modal.close()">' +
    icon("close") +
    "</button></div>" +
    html;
  modal.showModal();
}
function stats(start, end) {
  let a = data.logs.filter((l) => l.d >= start && l.d <= end),
    days = new Set(a.map((l) => l.d));
  return { a, days, n: days.size, min: a.reduce((s, l) => s + l.m, 0) };
}
function summary(s, goal) {
  return (
    '<div class="stats">' +
    [
      [s.n + (goal ? " <small>/ " + data.goal + "</small>" : ""), "运动天数"],
      [s.min, "累计分钟"],
      [s.a.length, "运动次数"],
    ]
      .map(
        ([n, t]) =>
          '<div><div class="num">' + n + "</div><small>" + t + "</small></div>",
      )
      .join("") +
    "</div>"
  );
}
function render(p = page) {
  page = p;
  now = new Date(Q.today() + "T12:00:00");
  week = shift(now, -day(now));
  let today = date(now),
    s = stats(date(week), today),
    r = data.r;
  $("nav").innerHTML = ["首页", "名师模板", "记录", "成就"]
    .map((n, j) => {
      let i = [0, 3, 1, 2][j];
      return (
        '<button class="' +
        (p === i ? "sel" : "") +
        '" onclick="render(' +
        i +
        ');scrollTo(0,0)">' +
        icon(["home", "book", "chart", "layers"][i]) +
        n +
        "</button>"
      );
    })
    .join("");
  if (p === 3) return coachPage();
  let add =
      '<button class="primary" onclick="start()">' +
      icon("plus") +
      (data.draft ? "继续训练" : "开始训练") +
      "</button>",
    list = data.logs.map(
      (l, i) =>
        '<button class="row entry" onclick="edit(' +
        i +
        ')"><span class="badge">' +
        icon("run") +
        '</span><span class="grow"><b>' +
        esc(l.t) +
        (l.ex
          ? " · " + l.ex.reduce((n, x) => n + x.rows.length, 0) + " 组"
          : "") +
        (l.m ? " · " + l.m + " 分钟" : "") +
        "</b><br><small>" +
        l.d +
        (l.ex ? "　" + l.ex.map((x) => esc(x.name)).join("、") : "") +
        (l.note ? "　" + esc(l.note) : "") +
        "</small></span>" +
        icon("edit") +
        "</button>",
    ),
    blank =
      '<div class="empty"><span class="badge">' +
      icon("book") +
      "</span><p>还没有记录，散步也算一次运动。</p></div>";
  if (p === 1) {
    $("app").innerHTML =
      '<section><div class="row"><h2>全部记录</h2>' +
      add +
      "</div>" +
      (list.join("") || blank) +
      "</section>";
    return;
  }
  if (p === 2) return seasonPage();
  $("app").innerHTML =
    '<div class="hero"><div class="date">' +
    icon("date") +
    (now.getMonth() + 1) +
    "月" +
    now.getDate() +
    "日　星期" +
    wd[day(now)] +
    "</div><h1>" +
    (s.n >= data.goal
      ? "本周目标达成！"
      : s.days.has(today)
        ? "今天，做得好！"
        : "今天，动一动") +
    "</h1><p>" +
    (s.days.has(today) || s.n >= data.goal
      ? "好好休息也是训练的一部分。"
      : "哪怕只有 5 分钟，也是进步。") +
    "</p>" +
    add +
    "</div>" +
    homeCoaches() +
    panel() +
    '<div class="grid"><section><div class="row"><h2>本周运动</h2><button class="link" onclick="goal()">调整目标</button></div>' +
    summary(s, true) +
    '<div class="week">' +
    [...wd]
      .map((w, i) => {
        let d = shift(week, i),
          k = date(d);
        return (
          '<div class="day"><small>' +
          w +
          '</small><span class="circle ' +
          (s.days.has(k) ? "done" : k === today ? "now" : "") +
          '">' +
          (s.days.has(k) ? icon("check") : d.getDate()) +
          "</span></div>"
        );
      })
      .join("") +
    '</div></section><article class="rem"><div class="row"><div class="line"><span class="badge warm">' +
    icon("bell") +
    '</span><h2>运动提醒</h2></div><button role="switch" aria-label="网页提醒" aria-checked="' +
    r.on +
    '" class="switch ' +
    (r.on ? "on" : "") +
    '" onclick="toggle()"></button></div><div><div class="num">' +
    r.time +
    "</div><small>" +
    repeat(r) +
    " · 网页提醒" +
    (r.on ? "已开启" : "未开启") +
    '</small></div><div class="row"><button class="link" onclick="reminder()">设置提醒</button><button class="link" onclick="calendar()">添加到日历</button></div></article></div><section><div class="row"><h2>最近记录</h2><button class="link" onclick="render(1)">查看全部</button></div>' +
    (list.slice(0, 3).join("") || blank) +
    "</section>";
}
function goal() {
  show(
    "每周运动目标",
    '<p>每周想运动几天？同一天运动多次算一天。</p><br><div class="days">' +
      Array.from(
        { length: 7 },
        (_, i) =>
          '<button class="' +
          (i + 1 === data.goal ? "sel" : "") +
          '" onclick="data.goal=' +
          (i + 1) +
          ";save('目标已更新')\">" +
          (i + 1) +
          "</button>",
      ).join("") +
      "</div>",
  );
}
function logForm(i) {
  let l = data.logs[i] || { d: Q.today(), t: types[0], m: 30, note: "" };
  show(
    i == null ? "记录运动" : "编辑运动",
    '<form id="record"><label>运动类型</label><div class="types">' +
      types
        .map(
          (t) =>
            '<button type="button" class="' +
            (l.t === t ? "sel" : "") +
            "\" onclick=\"document.querySelector('.types .sel').className='';this.className='sel'\">" +
            t +
            "</button>",
        )
        .join("") +
      '</div><label for="duration">时长（分钟）</label><input required id="duration" type="number" inputmode="numeric" min="1" max="1440" value="' +
      l.m +
      '"><label for="when">日期</label><input required id="when" type="date" max="' +
      Q.today() +
      '" value="' +
      l.d +
      '"><label for="notes">备注（选填）</label><textarea maxlength="200" id="notes" placeholder="今天感觉怎么样？">' +
      esc(l.note) +
      '</textarea><button class="primary">保存记录</button></form>' +
      (i == null ? "" : '<button class="danger" id="del">删除记录</button>'),
  );
  $("record").onsubmit = (e) => {
    e.preventDefault();
    let item = {
      t: document.querySelector(".types .sel").textContent,
      d: $("when").value,
      m: +$("duration").value,
      note: $("notes").value.trim(),
    };
    if (i == null) data.logs.unshift(item);
    else data.logs[i] = item;
    data.logs.sort((a, b) => b.d.localeCompare(a.d));
    save(i == null ? "运动已记录，每一步都算数！" : "记录已更新");
  };
  if (i != null)
    $("del").onclick = () => {
      if (confirm("删除这条运动记录？")) {
        data.logs.splice(i, 1);
        save("记录已删除");
      }
    };
}
function repeat(r) {
  return r.days.length === 7
    ? "每天"
    : "每周" + r.days.map((i) => wd[i]).join("、");
}
function toggle() {
  if (!data.r.on) return reminder();
  data.r.on = false;
  save("网页提醒已关，日历事件需单独删除");
}
function reminder() {
  let r = data.r;
  show(
    "设置运动提醒",
    '<form id="alarm"><label for="time">本地时间</label><input id="time" type="time" required value="' +
      r.time +
      '"><label>每周重复</label><div class="days">' +
      [...wd]
        .map(
          (w, i) =>
            '<button type="button" onclick="this.classList.toggle(\'sel\')" class="' +
            (r.days.includes(i) ? "sel" : "") +
            '">' +
            w +
            "</button>",
        )
        .join("") +
      '</div><br><p>网页提醒仅在应用打开时生效。锁屏提醒请保存后点「添加到日历」。修改设置后需在日历中删除旧事件并重新导入。</p><button class="primary">保存并开启网页提醒</button></form>',
  );
  $("alarm").onsubmit = (e) => {
    e.preventDefault();
    let days = [...modal.querySelectorAll(".days button")].flatMap((b, i) =>
      b.className ? [i] : [],
    );
    if (!days.length) return alert("请至少选一天");
    data.r = { days, on: true, time: $("time").value };
    save("网页提醒已开启");
  };
}
function calendar() {
  let r = data.r,
    d = new Date(),
    [h, m] = r.time.split(":").map(Number);
  d.setHours(h, m, 0, 0);
  while (!r.days.includes(day(d)) || d <= new Date()) d = shift(d, 1);
  let file = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Dongji//Fitness//ZH",
    "BEGIN:VEVENT",
    "UID:" + Date.now() + "@dongji",
    "DTSTAMP:" +
      new Date().toISOString().replace(/[-:]/g, "").split(".")[0] +
      "Z",
    "DTSTART:" + date(d).replaceAll("-", "") + "T" + pad(h) + pad(m) + "00",
    "DURATION:PT30M",
    "RRULE:FREQ=WEEKLY;BYDAY=" +
      r.days
        .map((i) => ["MO", "TU", "WE", "TH", "FR", "SA", "SU"][i])
        .join(","),
    "SUMMARY:动迹 · 运动时间",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:运动时间到了",
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
  let url = URL.createObjectURL(
    new Blob([file], { type: "text/calendar;charset=utf-8" }),
  );
  show(
    "添加到日历",
    "<p>" +
      repeat(r) +
      " " +
      r.time +
      ' 开始，持续 30 分钟。请打开下载的 .ics 文件，确认添加并检查日历通知权限。</p><a class="primary" download="dongji.ics" href="' +
      url +
      '">下载日历提醒</a>',
  );
  modal.addEventListener("close", () => URL.revokeObjectURL(url), {
    once: true,
  });
}
function help() {
  show(
    "在 iPhone 上使用",
    "<p>在 Safari 中打开，点分享，选择「添加到主屏幕」。建议添加后再开始记录。</p><br><p>" +
      (globalThis.DONGJI_CLOUD
        ? "训练记录会同步到此站点的数据库。"
        : "记录仅保存在当前浏览器，清除网站数据会丢失记录。请定期导出备份。") +
      '模板数字仅供记录参考。</p><button class="soft" onclick="importPlans()">导入训练模板</button><button class="soft" onclick="backup()">导出记录备份</button>' +
      (globalThis.DONGJI_CLOUD
        ? '<button class="soft" onclick="logout()">退出登录</button>'
        : "") +
      '<label>恢复备份<input type="file" accept=".json" onchange="restore(this)"></label>',
  );
}
function backup() {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(data)], { type: "application/json" }),
  );
  a.download = "动迹-" + Q.today() + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
async function restore(el) {
  if (!el.files[0]) return;
  try {
    let v = JSON.parse(await el.files[0].text());
    let valid = (l) =>
      typeof l.note === "string" &&
      typeof l.t === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(l.d) &&
      /^\d*$/.test(l.m) &&
      (!l.ex ||
        l.ex.every(
          (x) =>
            typeof x.name === "string" &&
            [x.u, x.v].every(
              (y) => typeof y === "string" && !/[<>&"']/.test(y),
            ) &&
            x.rows.length &&
            x.rows.every((r) => Array.isArray(r) && typeof r[2] === "boolean"),
        ));
    if (
      (v.personal && !validPlans(v.personal)) ||
      !Array.isArray(v.logs) ||
      !v.r ||
      !/^\d\d:\d\d$/.test(v.r.time) ||
      !v.r.days.length ||
      !v.r.days.every((n) => Number.isInteger(n) && n >= 0 && n <= 6) ||
      !Number.isInteger(v.goal) ||
      !v.logs.every(valid) ||
      (v.draft && !valid(v.draft))
    )
      throw Error();
    if (confirm("恢复会替换当前所有记录和设置，继续吗？")) {
      data = v;
      draft = data.draft;
      library = v.personal?.library || initialLibrary;
      plans = v.personal?.plans || initialPlans;
      save("已恢复");
    }
  } catch {
    alert("备份文件无法读取");
  }
}
setInterval(() => {
  let d = new Date(),
    r = data.r,
    k = date(d) + r.time;
  if (Q.today() !== date(now)) {
    selectedQuarter = null;
    render();
    getReports();
  }
  if (
    r.on &&
    r.days.includes(day(d)) &&
    r.time === pad(d.getHours()) + ":" + pad(d.getMinutes()) &&
    data.last !== k
  ) {
    data.last = k;
    queueSync();
    alert("动迹 · 运动时间到了，按今天的状态安排吧。");
  }
}, 10000);
