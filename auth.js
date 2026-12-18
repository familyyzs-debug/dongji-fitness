const enc = new TextEncoder();
const hex = (b) =>
  Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join(
    "",
  );
const sha = async (s) =>
  hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
const token = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const headers = {
  "Cache-Control": "private, no-store",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
};
const answer = (status, extra = {}) =>
  new Response(null, { status, headers: { ...headers, ...extra } });
async function hash(p, salt) {
  const k = await crypto.subtle.importKey(
    "raw",
    enc.encode(p),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return hex(
    await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        hash: "SHA-256",
        salt: enc.encode(salt),
        iterations: 20000,
      },
      k,
      256,
    ),
  );
}
export async function gate(req, env) {
  const url = new URL(req.url),
    db = env.DB,
    ip = req.headers.get("CF-Connecting-IP") || "local";
  const cookie = req.headers
    .get("Cookie")
    ?.match(/(?:^|;\s*)__Host-dongji=([a-f0-9]{64})(?:;|$)/)?.[1];
  const digest = cookie ? await sha(cookie) : null;
  const same = req.headers.get("Origin") === url.origin;
  if (req.method === "POST" && url.pathname === "/logout" && same) {
    if (digest)
      await db
        .prepare("DELETE FROM sessions WHERE digest=?")
        .bind(digest)
        .run();
    return answer(204, {
      "Set-Cookie":
        "__Host-dongji=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0",
    });
  }
  if (
    digest &&
    (await db
      .prepare("SELECT 1 FROM sessions WHERE digest=? AND expires>unixepoch()")
      .bind(digest)
      .first())
  )
    return null;
  if (url.pathname.startsWith("/api/")) return answer(401);
  if (url.pathname !== "/" && url.pathname !== "/login") return answer(404);
  const user = await db.prepare("SELECT * FROM owner WHERE id=1").first();
  if (!user) return answer(503);
  const setup = !user.verifier;
  if (req.method === "GET")
    return new Response(form(user.salt, setup), {
      headers: {
        ...headers,
        "Content-Type": "text/html;charset=utf-8",
        "Content-Security-Policy":
          "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'",
      },
    });
  if (
    req.method !== "POST" ||
    url.pathname !== "/login" ||
    !same ||
    req.headers.get("Content-Type") !== "application/json" ||
    Number(req.headers.get("Content-Length")) > 1024
  )
    return answer(403);
  const body = await req.json().catch(() => null);
  if (!/^[0-9a-f]{64}$/.test(body?.proof)) return answer(400);
  const bucket = await sha(ip);
  const hit = await db
    .prepare(
      "INSERT INTO attempts VALUES(?,1,unixepoch()+600) ON CONFLICT(bucket) DO UPDATE SET hits=CASE WHEN until_ts<=unixepoch() THEN 1 ELSE hits+1 END,until_ts=CASE WHEN until_ts<=unixepoch() THEN unixepoch()+600 ELSE until_ts END RETURNING hits",
    )
    .bind(bucket)
    .first();
  if (hit.hits > 10) return answer(429);
  if (setup && (!user.setup || (await sha(body.code || "")) !== user.setup))
    return answer(403);
  const v = await hash(body.proof, user.salt);
  if (setup) {
    if (
      !(await db
        .prepare(
          "UPDATE owner SET verifier=?,setup=NULL WHERE id=1 AND verifier IS NULL AND setup=? RETURNING id",
        )
        .bind(v, user.setup)
        .first())
    )
      return answer(409);
  } else if (
    !crypto.subtle.timingSafeEqual(enc.encode(v), enc.encode(user.verifier))
  )
    return answer(403);
  const id = token();
  await db.batch([
    db
      .prepare("DELETE FROM attempts WHERE bucket=? OR until_ts<=unixepoch()")
      .bind(bucket),
    db.prepare("DELETE FROM sessions WHERE expires<=unixepoch()"),
    db
      .prepare("INSERT INTO sessions VALUES(?,unixepoch()+604800)")
      .bind(await sha(id)),
  ]);
  return answer(204, {
    "Set-Cookie":
      "__Host-dongji=" +
      id +
      "; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=604800",
  });
}
function form(salt, setup) {
  return `<!doctype html><html lang="zh"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>动迹 · 私人训练手记</title>
<style>*{box-sizing:border-box}body{background:#edf6f0;color:#153c35;font:16px system-ui;margin:0;display:grid;place-items:center;min-height:100svh}form{background:white;padding:28px;border-radius:24px;width:min(92%,410px)}input,button{font:inherit;padding:15px;width:100%;margin:7px 0 16px;border:1px solid #cfe1db;border-radius:13px}button{background:#106452;color:white}p{line-height:1.6;color:#48695e}small{color:#a43824}</style>
<form><b>动迹　/　私人训练手记</b><h2>${setup ? "设置独立密码" : "欢迎回来"}</h2><p>${setup ? "首次设置需要一次性初始化码。请使用至少 12 位的独立密码。" : "登录后查看训练记录和本周进度。"}</p>
${setup ? '<label>初始化码<input id="code" required autocomplete="off"></label>' : ""}
<label>密码<input id="pw" required type=password minlength=12 maxlength=160 autocomplete="${setup ? "new" : "current"}-password"></label>
${setup ? '<label>再次输入密码<input id="repeat" type=password required autocomplete="new-password"></label>' : ""}
<button>${setup ? "设置密码并进入" : "登录"}</button><small role=alert></small></form>
<script>
const form=document.querySelector('form'),errorBox=document.querySelector('small'),btn=document.querySelector('button'),code=document.getElementById('code')
if(code&&location.hash){code.value=location.hash.slice(1);history.replaceState(null,'','/')}
form.onsubmit=async e=>{
 e.preventDefault();if(code&&pw.value!==document.getElementById('repeat').value){errorBox.textContent='两次密码不同';return}
 btn.disabled=true;errorBox.textContent='正在验证…'
 try{
 let enc=new TextEncoder(),key=await crypto.subtle.importKey('raw',enc.encode(pw.value),'PBKDF2',false,['deriveBits'])
 let bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode('${salt}'),iterations:600000},key,256)
 let proof=Array.from(new Uint8Array(bits),x=>x.toString(16).padStart(2,'0')).join('')
 const res=await fetch('/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({proof,code:code?.value.trim()})})
 if(res.status===204)location.replace('/')
 else errorBox.textContent=res.status===429?'尝试过多，请在 10 分钟后重试':'验证失败，请检查输入或刷新页面'
 }catch{errorBox.textContent='连接失败，请稍后重试'}finally{btn.disabled=false}
}
</script></html>`;
}
