// Serveur de fichiers et relais simulé, partagés par les essais.
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const racine = path.join(__dirname, "..");
const types = { html: "text/html", js: "text/javascript", css: "text/css", svg: "image/svg+xml", woff2: "font/woff2" };
const srv = http.createServer((q, r) => { const f = path.join(racine, decodeURIComponent(q.url.split("?")[0]).replace(/\/$/, "/index.html")); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { "Content-Type": types[f.split(".").pop()] || "text/plain" }); r.end(d); }); });
const ecoutes = new Set(), trafic = [];
function relais(ws) { // imite Supabase Realtime : arrivée, présence et diffusion
  const c = { ws, topics: {} }; ecoutes.add(c);
  const a = (x, topic, event, payload, ref) => x.ws.send(JSON.stringify({ topic, event, payload, ref }));
  const present = (topic) => { const l = {}; ecoutes.forEach((x) => { const k = x.topics[topic]; if (k) (l[k] = l[k] || { metas: [] }).metas.push({ phx_ref: "1" }); }); ecoutes.forEach((x) => x.topics[topic] && a(x, topic, "presence_state", l)); };
  ws.onMessage((t) => { const m = JSON.parse(t);
    if (m.event === "phx_join") { c.topics[m.topic] = m.payload.config.presence.key; a(c, m.topic, "phx_reply", { status: "ok" }, m.ref); }
    else if (m.event === "presence") present(m.topic);
    else if (m.event === "broadcast") { trafic.push(t); ecoutes.forEach((x) => x !== c && x.topics[m.topic] && a(x, m.topic, "broadcast", m.payload)); } });
  ws.onClose(() => { ecoutes.delete(c); Object.keys(c.topics).forEach(present); });
}
async function demarrer() {
  await new Promise((ok) => srv.listen(0, ok));
  const nav = await chromium.launch(process.env.REEL && process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: "localhost" } } : {}), fautes = [];
  const ouvrir = async (o, url) => { const ctx = await nav.newContext({ locale: "fr-FR", ...o }); if (!process.env.REEL) await ctx.routeWebSocket(/realtime/, relais); const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on("pageerror", (e) => fautes.push(String(e))); p.on("console", (m) => m.type() === "error" && fautes.push(m.text())); await p.goto(url); return p; };
  return { base: `http://localhost:${srv.address().port}/`, nav, ouvrir, fautes, trafic, fin: async () => { await nav.close(); srv.close(); } };
}
module.exports = { demarrer };
