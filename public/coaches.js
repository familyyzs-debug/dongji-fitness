const sourceTan = "https://www.douyin.com/video/",
  sourceJ = "https://builtwithscience.com/workouts/best-full-body-workout/",
  sourceS =
    "https://www.muscleandstrength.com/workouts/upper-lower-4-day-gym-bodybuilding-workout";
const coaches = [
  {
    short: "谭成义",
    name: "谭成义 × 凯圣王",
    split: "推、拉、腿三分化",
    url: sourceTan + "7623732958012198179",
    why: "将上肢推、上肢拉与下肢动作分开练习，肩部和手臂动作分别安排在推日或拉日。",
    guide:
      "按推、拉、腿轮换。先看当日热身，再练主动作。合作视频简介可核实动作顺序，未核实画面中的完整组次。以下组次均由动迹调整。",
    days: [
      [
        "推 · 胸肩三头",
        "胸 肩 手臂",
        "7625479021379194118",
        "跟练先做两种角度的推胸，再做双杠臂屈伸。视频含退阶示范，热身放在片尾。",
        "可以使用助力器械做臂屈伸。仰卧臂屈伸先请教练示范，肩肘不适就跳过。",
        "卧推|2|10–12;上斜哑铃推胸|2|10–12;助力臂屈伸|1|10–12|助力 kg;仰卧臂屈伸|1|12–15;Y 字侧平举|2|12–15",
      ],
      [
        "拉 · 背部与后束、二头",
        "背 肩 手臂",
        "7627846384783297834",
        "先用单侧下拉和划船分别练两边，再换对握与开肘下拉，最后练二头。片尾有谭指导带练的热身。",
        "单侧动作左右都完成才勾一组，按每侧填写次数。肩部不适时跳过开肘下拉。",
        "单臂绳索下拉|2|10–12|kg|每侧次数;器械单臂拉|2|10–12|kg|每侧次数;对握高位下拉|2|10–12;开肘下拉|1|12–15;绳索弯举|2|12–15",
      ],
      [
        "腿 · 股四头肌与腘绳肌",
        "腿 臀 核心",
        "7629718942222650670",
        "先跟谭指导做腿部热身。前两项是单腿练习，之后换到双腿深蹲和髋部屈伸，最后做山羊挺身。",
        "单腿硬拉先扶稳徒手练，杠铃罗马尼亚硬拉改为轻哑铃，首次请教练检查动作。",
        "扶持单腿硬拉|1|10–12|自重|每侧次数;保加利亚深蹲|2|10–12|kg|每侧次数;高脚杯深蹲|2|10–12;哑铃罗马尼亚硬拉|1|10–12;山羊挺身|1|12–15|自重",
      ],
    ],
  },
  {
    short: "Jeremy Ethier",
    name: "Jeremy Ethier",
    split: "全身训练 A / B / C",
    url: sourceJ,
    why: "如果这一周只能去两次健身房，每次同时安排上肢和下肢，能减少漏掉腿部训练的情况。下周从下一节接着练。",
    guide:
      "原文每周三练，每次改变优先练习的部位。这里保留主要动作，删去力竭加练和部分超级组。原文中的重负荷低次数改为可控的中等次数。",
    days: [
      [
        "全身 A · 上胸与腿",
        "胸 背 腿",
        "上斜推胸、胸托划船均为 3 组 × 8–12 次，腿弯举 3 组 × 10–15 次。",
        "上斜推前先用轻重量熟悉动作。胸托划船时胸口贴凳，拉起时肩胛靠拢，放下时让肩胛自然打开。",
        "杠铃深蹲可换成哈克深蹲。腿弯举按器械标示的磅数记录，换器械时先核对单位。",
        "上斜哑铃推胸|2|10–12;哈克深蹲|2|10–12;胸托哑铃划船|2|10–12;腘绳肌训练|2|12–15|lb",
      ],
      [
        "全身 B · 水平推与垂直拉",
        "胸 背 腿 臀 肩 核心",
        "高位下拉 3 组 × 8–12 次，行走弓步每腿 3 组 × 6–10 次。",
        "下拉时身体稍向后倾，向上胸方向拉。原课把弓步安排在下拉之后，再练肩部和腹部。",
        "下拉采用中握距，行走弓步换成原地分腿蹲。第一次做髋铰链动作请教练在场。",
        "卧推|2|10–12;哑铃罗马尼亚硬拉|1|10–12;高位下拉 · 中握距|2|10–12;原地分腿蹲|1|10–12|自重|每侧次数;哑铃侧平举|1|12–15;死虫式|1|10–12|自重|每侧次数",
      ],
      [
        "全身 C · 肩背与臀腿",
        "肩 背 臀 腿 胸",
        "坐姿肩推、哑铃划船各 3 组 × 8–12 次，臀推和腿伸展各 3 组 × 10–15 次。",
        "单臂划船用同侧手和膝支撑，另一脚站稳。臀推时收紧腹部，顶端避免靠腰背过度后仰。",
        "臀推先换成徒手臀桥，夹胸用熟悉的蝴蝶机。",
        "哑铃肩推|2|10–12;哑铃单臂划船|2|10–12|kg|每侧次数;臀桥|2|12–15|自重;腿伸展|1|12–15;蝴蝶夹胸|1|12–15",
      ],
    ],
  },
  {
    short: "Steve Shaw",
    name: "Steve Shaw",
    split: "上下肢交替",
    url: sourceS,
    why: "适合想搭配器械与自由重量的人。想在同一节里兼顾推和拉，可以从上肢 A 开始，下次接下肢 A。",
    guide:
      "原版每周四练，先练复合动作，再用器械或单关节动作补充。部分动作放回时用约三秒。这里拆成四次轮换，跨周完成即可。",
    days: [
      [
        "上肢 A · 推拉平衡",
        "胸 背 肩",
        "卧推和杠铃划船各 3 组 × 6–12 次，夹胸和 V 把下拉各 2 组 × 10–12 次。",
        "卧推、划船和肩推排在前面。蝴蝶夹胸和 V 把下拉放回时约用三秒，避免配重突然落下。",
        "安排卧推和杠铃划船，缩减手臂附加组。卧推要有人保护或使用安全架。",
        "卧推|2|10–12;杠铃划船|2|10–12;哑铃肩推|1|10–12;蝴蝶夹胸|2|10–12;V 把高位下拉|2|10–12",
      ],
      [
        "下肢 A · 大腿与核心",
        "腿 臀 核心",
        "站姿提踵 3 组 × 10–15 次，腿伸展、腿弯举各 2 组 × 10–12 次。",
        "先做多关节练习，再单独训练膝伸和膝屈。腿伸展和腿弯举把重量慢慢放回，约用三秒。",
        "深蹲改为熟悉的哈克深蹲，暂时省去直腿硬拉，以徒手核心练习收尾。",
        "哈克深蹲|2|10–12;站姿提踵|2|12–15|自重;腿伸展|2|10–12;腘绳肌训练|2|10–12|lb;死虫式|1|10–12|自重|每侧次数",
      ],
      [
        "上肢 B · 上胸与手臂",
        "胸 背 肩 手臂",
        "上斜哑铃卧推 3 组 × 8–12 次，器械划船 2 组 × 8–12 次，弯举 3 组 × 8–12 次。",
        "原课在引体与器械划船之间提供选择。器械推胸、划船与弯举都强调控制回程。",
        "今天选器械划船，省去架上硬拉。助力臂屈伸记录器械提供的助力值。",
        "上斜哑铃推胸|2|10–12;器械坐姿前推|1|10–12;器械划船|2|10–12;器械肩推|1|10–12;哑铃弯举|1|10–12;助力臂屈伸|1|10–12|助力 kg",
      ],
      [
        "下肢 B · 腿后侧与躯干",
        "腿 臀 核心",
        "倒蹬 3 组 × 10–20 次，哈克深蹲 2 组 × 8–12 次，山羊挺身 3 组 × 10–12 次。",
        "第二个下肢日从倒蹬开始，后段安排坐姿腿弯举及躯干练习。腿弯举返回时约用三秒。",
        "倒蹬和哈克深蹲只保留前者，给腿后侧留出精力。倒蹬按磅记录，使用前核对器械单位。",
        "倒蹬|2|12–15|lb;倒蹬机提踵|1|12–15|lb;坐姿腿弯举|2|10–12|lb;平板支撑|2|15–20|自重|秒;山羊挺身|1|10–12|自重",
      ],
    ],
  },
];
let mentor = 0,
  dayChoice = 0;
function moves(d) {
  return d[5].split(";").map((line) => {
    let [name, n, range, u = "kg", v = "次数"] = line.split("|");
    return { name, n: +n, range, u, v };
  });
}
function chooseCoach(c, i = 0) {
  mentor = c;
  dayChoice = i;
  coachPage();
}
function coachPage() {
  const c = coaches[mentor],
    d = c.days[dayChoice],
    items = moves(d);
  const link = (url, label) =>
    '<a target="_blank" rel="noreferrer noopener" href="' +
    url +
    '">' +
    label +
    "</a>";
  $("app").innerHTML =
    `<div class="academy"><h2>名师模板</h2><div class="mentorTabs">${coaches.map((b, i) => `<button aria-pressed="${i === mentor}" onclick="chooseCoach(${i})">${b.short}</button>`).join("")}</div>
 <div class="intro"><small>${c.name}</small><h2>${c.split}</h2><p>${c.why}</p></div>
 <div class="syllabus"><section class="lessons"><h2>选择训练日</h2>${c.days.map((a, i) => `<button aria-pressed="${i === dayChoice}" onclick="chooseCoach(${mentor},${i})"><b>${a[0]}</b><small>${a[1].split(" ").join(" · ")}　${moves(a).length} 个动作</small></button>`).join("")}</section>
 <section class="lesson"><h2>${d[0]}</h2><p class="caption">动迹调整版 · ${items.reduce((a, x) => a + x.n, 0)} 组</p>
 <h3>教练要点</h3><p>${d[3]}</p><h3>动作调整</h3><p>${d[4]}</p>
 <div class="prescription">${items.map((x) => `<div class="row"><b>${x.name}</b><span>${x.n} 组 × ${x.v === "每侧次数" ? "每侧 " : ""}${x.range} ${x.v === "秒" ? "秒" : "次"}</span></div>`).join("")}</div>
 <p class="caption">组次是参考范围，重量留空。先热身，选择动作稳定且留有余力的重量，疼痛时停止。新动作请在专业教练指导下练习。</p>
 <button class="primary" onclick="coachStart()">${icon(data.draft ? "run" : "plus")}${data.draft ? "继续未完成的训练" : "用这套模板记录"}</button>
 <details open><summary>原计划与调整说明</summary><p>${c.guide}</p>${mentor ? "<p>原文组次节选　" + d[2] + "</p>" : ""}<div class="refs">${link(c.url, "查看原计划")}${mentor ? "" : link(sourceTan + d[2], "当日跟练视频")}${link("https://www.acefitness.org/resources/everyone/blog/5055/youth-fitness-resistance-training/", "青少年训练参考")}</div></details></section></div>
 <p class="caption">建议选一套计划，每周练 2–3 次，训练日之间留出休息日。不同计划无需叠加。</p></div>`;
}
function coachStart() {
  if (data.draft) return start();
  const c = coaches[mentor],
    d = c.days[dayChoice];
  draft = {
    t: c.short + " · " + d[0],
    ref: c.url,
    d: Q.today(),
    m: "",
    note: "",
    coach: true,
    ex: moves(d).map(({ name, n, range, u, v }) => ({
      name,
      u,
      v,
      range,
      rows: Array.from({ length: n }, () => [
        u === "自重" ? "自重" : "",
        "",
        false,
      ]),
    })),
  };
  remember();
  openSession();
}
