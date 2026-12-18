(function (root) {
  const lifts = [
    ["卧推", null, ["杠铃卧推", "平板杠铃卧推"]],
    ["上斜哑铃推胸", null, ["哑铃上斜", "上斜哑铃"]],
    ["哑铃肩推", null, ["哑铃推肩"]],
    ["哑铃单臂划船", null, ["单臂哑铃划船"]],
    ["高位下拉 · 中握距", null, ["中握距高位下拉"]],
    ["助力引体", null, ["助力引体向上"]],
    ["哈克深蹲", null, []],
  ];
  const zone = root.DONGJI_ZONE || "UTC";
  const formatter = new Intl.DateTimeFormat("sv-SE", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const today = (t = Date.now()) => formatter.format(new Date(t));
  const index = (d) =>
    Number(d.slice(0, 4)) * 4 + Math.floor((Number(d.slice(5, 7)) - 1) / 3);
  const start = (q) =>
    Math.floor(q / 4) + "-" + String((q % 4) * 3 + 1).padStart(2, "0") + "-01";
  const tag = (q) => Math.floor(q / 4) + " 年 · 第 " + ((q % 4) + 1) + " 季度";
  function rows(l, i) {
    const [name, , aliases] = lifts[i];
    return (l.ex || [])
      .filter(
        (x) =>
          (name === x.name || aliases.includes(x.name)) &&
          ["kg", "助力 kg"].includes(x.u),
      )
      .flatMap((x) => x.rows)
      .filter(
        ([w, r, ok]) =>
          ok &&
          String(w).trim() &&
          Number.isFinite(+w) &&
          (i === 5 ? +w <= 0 || xAssist(l, name) : +w > 0) &&
          Number.isInteger(+r) &&
          +r > 0,
      )
      .map(([w, r]) => [Math.abs(+w), +r]);
  }
  function xAssist(l, name) {
    return l.ex.some((x) => x.name === name && x.u === "助力 kg");
  }
  function report(data, q) {
    const pick = (k) =>
      data.logs.filter((l) => l.d >= start(k) && l.d < start(k + 1));
    const a = pick(q),
      prev = pick(q - 1),
      days = new Set(a.map((l) => l.d)).size;
    const months = [0, 1, 2].map(
      (m) =>
        new Set(
          a
            .filter((l) => +l.d.slice(5, 7) === (q % 4) * 3 + 1 + m)
            .map((l) => l.d),
        ).size,
    );
    let sets = 0,
      km = 0,
      minutes = 0;
    const counts = new Map();
    for (const l of a) {
      minutes += Number(l.m) || 0;
      for (const x of l.ex || []) {
        const done = x.rows.filter((r) => r[2]);
        if (x.u === "公里") {
          if (x.name === "跑步")
            km += done.reduce((n, r) => n + (Number(r[0]) || 0), 0);
          continue;
        }
        if (x.v === "秒" || !done.length) continue;
        sets += done.length;
        counts.set(x.name, (counts.get(x.name) || 0) + done.length);
      }
    }
    const goals = lifts.map(([name, fallback], i) => {
      const assist = i === 5,
        better = (x, y) => (assist ? x < y : x > y);
      const best = (logs) =>
        logs
          .flatMap((l) => rows(l, i))
          .filter(([, r]) => r >= 5)
          .reduce((b, [w]) => (b == null || better(w, b) ? w : b), null);
      const baseline = best(prev),
        custom = data.quarterTargets?.[q]?.[i];
      const target =
        Number.isFinite(custom) && custom > 0 ? custom : baseline || fallback;
      const levels = [
        [1, 8],
        [2, 10],
        [3, 12],
      ];
      let stars = 0,
        earned = "",
        top = [],
        max = best(a);
      for (const l of a.slice().sort((a, b) => a.d.localeCompare(b.d))) {
        const reps = rows(l, i)
          .filter(
            ([w]) => target != null && (w === target || better(w, target)),
          )
          .map((r) => r[1])
          .sort((a, b) => b - a);
        const rating = levels.filter(
          ([n, r]) => reps.filter((x) => x >= r).length >= n,
        ).length;
        if (rating > stars) {
          stars = rating;
          earned = l.d;
        }
        levels.forEach(
          ([, r], k) =>
            (top[k] = Math.max(top[k] || 0, reps.filter((x) => x >= r).length)),
        );
      }
      return {
        name,
        assist,
        target,
        baseline,
        max,
        levels,
        stars,
        earned,
        top,
      };
    });
    return {
      q,
      days,
      months,
      sessions: a.length,
      sets,
      km: Math.round(km * 100) / 100,
      minutes,
      goals,
      stars: goals.reduce((n, g) => n + g.stars, 0),
      frequent: [...counts].sort((a, b) => b[1] - a[1]).slice(0, 4),
      priorDays: new Set(prev.map((l) => l.d)).size,
    };
  }
  root.DongjiQuarter = { index, start, today, tag, report, lifts, zone };
})(globalThis);
