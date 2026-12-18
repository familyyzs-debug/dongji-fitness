import "./public/quarters.js";
const { index, today, report } = globalThis.DongjiQuarter;
export async function archive(db, t = Date.now()) {
  const q = index(today(t));
  await db
    .prepare(
      "CREATE TABLE IF NOT EXISTS quarter_reports (period INTEGER PRIMARY KEY, snapshot TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)",
    )
    .run();
  const saved = (
    await db
      .prepare(
        "SELECT period,snapshot FROM quarter_reports WHERE period<? ORDER BY period DESC",
      )
      .bind(q)
      .all()
  ).results;
  const known = new Set(saved.map((x) => x.period));
  const row = await db
    .prepare("SELECT payload FROM fitness WHERE id=1")
    .first();
  const data = JSON.parse(row.payload);
  if (data?.logs?.length || known.size) {
    const first = Math.min(
      q,
      ...known,
      ...(data?.logs || [])
        .map((x) => index(x.d))
        .filter((k) => k >= 2000 * 4 && k < q),
    );
    for (let k = first; k < q; k++)
      if (!known.has(k)) {
        const snap = report(data || { logs: [] }, k);
        await db
          .prepare(
            "INSERT OR IGNORE INTO quarter_reports(period,snapshot) VALUES(?,?)",
          )
          .bind(k, JSON.stringify(snap))
          .run();
      }
    if (first < q && known.size !== q - first)
      return (
        await db
          .prepare(
            "SELECT snapshot FROM quarter_reports WHERE period<? ORDER BY period DESC",
          )
          .bind(q)
          .all()
      ).results.map((x) => JSON.parse(x.snapshot));
  }
  return saved.map((x) => JSON.parse(x.snapshot));
}
