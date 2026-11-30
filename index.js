"use strict";
/* بوت أسعار العملات الرقمية لتلجرام — grammY
   /price btc [eur] · /top · تنبيهات سعر: /alert btc above 70000
   يستخدم CoinGecko API العامة (مجانية). معلومات فقط وليست نصيحة استثمارية. */
const fs = require("fs"), path = require("path");
try { for (const l of fs.readFileSync(path.join(__dirname, ".env"), "utf8").split(/\r?\n/)) { const m = l.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/); if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ""); } } catch {}
const { Bot } = require("grammy");

const TOKEN = process.env.BOT_TOKEN;
if (!TOKEN) { console.error("ضع BOT_TOKEN في ملف .env (انسخ .env.example إلى .env)"); process.exit(1); }
const CG_KEY = process.env.COINGECKO_KEY || ""; /* اختياري: مفتاح Demo مجاني من CoinGecko يرفع الحد */
const MAX_ALERTS = 5;

const DB = path.join(__dirname, "data.json");
let db = { alerts: [], nid: 1 };
try { db = JSON.parse(fs.readFileSync(DB, "utf8")); } catch {}
if (!Array.isArray(db.alerts)) db.alerts = [];
if (!db.nid) db.nid = 1;
const save = () => { const t = DB + ".tmp"; fs.writeFileSync(t, JSON.stringify(db)); fs.renameSync(t, DB); };
const esc = s => String(s == null ? "" : s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

const SYM = { btc: "bitcoin", eth: "ethereum", bnb: "binancecoin", sol: "solana", xrp: "ripple", ada: "cardano", doge: "dogecoin", ton: "the-open-network", trx: "tron", dot: "polkadot", ltc: "litecoin", usdt: "tether", usdc: "usd-coin", avax: "avalanche-2", link: "chainlink", shib: "shiba-inu" };
const CUR = ["usd", "eur", "gbp", "aed", "sar", "try", "egp", "jod", "kwd"];

/* ---------- CoinGecko مع كاش 30 ثانية لتجنب حدّ الطلبات ---------- */
const cache = new Map();
async function cg(p) {
  const hit = cache.get(p); if (hit && Date.now() - hit.t < 30000) return hit.v;
  const r = await fetch("https://api.coingecko.com/api/v3" + p, { headers: CG_KEY ? { "x-cg-demo-api-key": CG_KEY } : {}, signal: AbortSignal.timeout(10000) });
  if (r.status === 429) throw new Error("طلبات كثيرة على الخدمة، جرّب بعد دقيقة");
  if (!r.ok) throw new Error("خدمة الأسعار ما ردّت (" + r.status + ")");
  const v = await r.json(); cache.set(p, { t: Date.now(), v });
  if (cache.size > 200) for (const [k, x] of cache) if (Date.now() - x.t > 30000) cache.delete(k);
  return v;
}
async function coinId(q) {
  q = q.toLowerCase().trim(); if (SYM[q]) return SYM[q];
  if (!/^[a-z0-9 .\-]{1,30}$/.test(q)) return null;
  const j = await cg("/search?query=" + encodeURIComponent(q));
  const c = (j.coins || []).find(x => x.symbol && x.symbol.toLowerCase() === q) || (j.coins || [])[0];
  return c ? c.id : null;
}
const num = (n, cur) => Number(n).toLocaleString("en-US", { maximumFractionDigits: n < 1 ? 6 : 2 }) + " " + cur.toUpperCase();
const pct = n => (n == null ? "—" : (n >= 0 ? "🟢 +" : "🔴 ") + n.toFixed(2) + "%");

const bot = new Bot(TOKEN);
bot.command(["start", "help"], ctx => ctx.reply(
  "💰 <b>بوت أسعار الكريبتو</b>\n\n/price btc — سعر عملة (جرّب: eth, sol, doge… أو أي اسم)\n/price btc eur — بعملة ثانية (" + CUR.join(", ") + ")\n/top — أكبر 10 عملات\n/alert btc above 70000 — نبّهني لما يتجاوز السعر (بالدولار)\n/alert eth below 2000 — نبّهني لما ينزل عن السعر\n/alerts — تنبيهاتك\n/delalert رقم — حذف تنبيه\n\n<i>معلومات فقط، وليست نصيحة استثمارية.</i>",
  { parse_mode: "HTML" }));

bot.command("price", async ctx => {
  const [q, c = "usd"] = ctx.match.trim().split(/\s+/), cur = c.toLowerCase();
  if (!q) return ctx.reply("اكتب اسم العملة: /price btc");
  if (!CUR.includes(cur)) return ctx.reply("العملات المدعومة: " + CUR.join(", "));
  try {
    const id = await coinId(q); if (!id) return ctx.reply("ما لقيت هالعملة 🤷");
    const j = await cg(`/simple/price?ids=${encodeURIComponent(id)}&vs_currencies=${cur}&include_24hr_change=true`), d = j[id];
    if (!d || d[cur] == null) return ctx.reply("ما في سعر متوفر لهالعملة.");
    return ctx.reply(`💰 <b>${esc(id)}</b>\nالسعر: <b>${num(d[cur], cur)}</b>\nآخر 24 ساعة: ${pct(d[cur + "_24h_change"])}`, { parse_mode: "HTML" });
  } catch (e) { return ctx.reply("❌ " + (e.name === "TimeoutError" ? "انتهت مهلة الخدمة" : e.message)); }
});
bot.command("top", async ctx => {
  try {
    const j = await cg("/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&price_change_percentage=24h");
    return ctx.reply("🏆 <b>أكبر 10 عملات (بالدولار)</b>\n\n" + j.map((c, k) => `${k + 1}. <b>${esc(String(c.symbol).toUpperCase())}</b> — ${num(c.current_price, "usd")} ${pct(c.price_change_percentage_24h)}`).join("\n"), { parse_mode: "HTML" });
  } catch (e) { return ctx.reply("❌ " + (e.name === "TimeoutError" ? "انتهت مهلة الخدمة" : e.message)); }
});

/* ---------- التنبيهات ---------- */
bot.command("alert", async ctx => {
  if (ctx.chat.type !== "private") return ctx.reply("التنبيهات تشتغل بالمحادثة الخاصة مع البوت فقط.");
  const [q, dir, p] = ctx.match.trim().split(/\s+/), price = Number(p);
  if (!q || !["above", "below"].includes((dir || "").toLowerCase()) || !Number.isFinite(price) || price <= 0) return ctx.reply("الصيغة: /alert btc above 70000\nأو: /alert eth below 2000 (السعر بالدولار)");
  if (db.alerts.filter(a => a.uid === ctx.chat.id).length >= MAX_ALERTS) return ctx.reply(`❌ الحد الأقصى ${MAX_ALERTS} تنبيهات. احذف واحد بـ /delalert`);
  try {
    const id = await coinId(q); if (!id) return ctx.reply("ما لقيت هالعملة 🤷");
    const a = { n: db.nid++, uid: ctx.chat.id, id, dir: dir.toLowerCase(), price }; db.alerts.push(a); save();
    return ctx.reply(`🔔 تمام! رح أنبّهك لما سعر ${esc(id)} ${a.dir === "above" ? "يتجاوز" : "ينزل عن"} ${num(price, "usd")} (رقم ${a.n}).`);
  } catch (e) { return ctx.reply("❌ " + e.message); }
});
bot.command("alerts", ctx => {
  const l = db.alerts.filter(a => a.uid === ctx.chat.id);
  return ctx.reply(l.length ? "🔔 <b>تنبيهاتك</b>\n\n" + l.map(a => `${a.n}. ${esc(a.id)} ${a.dir === "above" ? "فوق" : "تحت"} ${num(a.price, "usd")}`).join("\n") : "ما عندك تنبيهات. جرّب /alert btc above 70000", { parse_mode: "HTML" });
});
bot.command("delalert", ctx => {
  const n = parseInt(ctx.match, 10), k = db.alerts.findIndex(a => a.n === n && a.uid === ctx.chat.id);
  if (!n) return ctx.reply("اكتب رقم التنبيه: /delalert 3");
  if (k < 0) return ctx.reply("ما لقيت تنبيه بهالرقم.");
  db.alerts.splice(k, 1); save(); return ctx.reply("🗑 تم حذف التنبيه.");
});

let busy = false;
async function tick() {
  if (busy || !db.alerts.length) return; busy = true;
  try {
    const ids = [...new Set(db.alerts.map(a => a.id))].slice(0, 100);
    const j = await cg(`/simple/price?ids=${encodeURIComponent(ids.join(","))}&vs_currencies=usd`);
    const hit = db.alerts.filter(a => j[a.id] && j[a.id].usd != null && (a.dir === "above" ? j[a.id].usd >= a.price : j[a.id].usd <= a.price));
    if (!hit.length) return;
    db.alerts = db.alerts.filter(a => !hit.includes(a)); save();
    for (const a of hit) await bot.api.sendMessage(a.uid, `🔔 <b>تنبيه سعر</b>\n${esc(a.id)} ${a.dir === "above" ? "تجاوز" : "نزل عن"} ${num(a.price, "usd")}\nالسعر الآن: <b>${num(j[a.id].usd, "usd")}</b>`, { parse_mode: "HTML" }).catch(() => {});
  } catch (e) { console.error("tick:", e.message); } finally { busy = false; }
}

bot.catch(e => console.error("bot error:", e.message));
setInterval(tick, 90 * 1000);
bot.start({ drop_pending_updates: true, onStart: i => console.log(`✅ @${i.username} شغّال`) });
