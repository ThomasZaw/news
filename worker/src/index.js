// Parabaik Daily alert checker. Runs every minute and sends new alerts as web push notifications.
// VAPID_PRIVATE is a Cloudflare secret. Never put its value in this repository.
const SITE = "https://parabaikdaily.com/";
const ORIGIN = "https://thomaszaw.github.io/news";
// Push addresses must belong to a browser push service, so nobody can make this Worker send requests to other sites.
const PUSH_HOSTS = ["fcm.googleapis.com", "push.services.mozilla.com", "push.apple.com", "notify.windows.com"];
export function pushOK(u) {
  try { const h = new URL(u).hostname, x = new URL(u); return x.protocol === "https:" && PUSH_HOSTS.some((p) => h === p || h.endsWith("." + p)); } catch (e) { return false; }
}
const ALLOWED = ["https://parabaikdaily.com", "https://thomaszaw.github.io"];
const WEEK = 604800;

export function inRegion(lat, lon) {
  return lat >= 9 && lat <= 29 && lon >= 91 && lon <= 102;
}

import { mmNear } from "./towns.js";
const BOX = "minlat=4&maxlat=32&minlon=86&maxlon=108";
function km(a, b, c, d) {
  const r = Math.PI / 180, x = Math.sin(((c - a) * r) / 2), y = Math.sin(((d - b) * r) / 2);
  return 12742 * Math.asin(Math.sqrt(x * x + Math.cos(a * r) * Math.cos(c * r) * y * y));
}
const inBox = (q) => q.lat >= 4 && q.lat <= 32 && q.lon >= 86 && q.lon <= 108;

export function fromUsgs(j) {
  return (j.features || []).filter((f) => f.properties && f.properties.mag != null).map((f) => ({ id: f.id, src: "USGS", mag: f.properties.mag, place: f.properties.place || "", time: f.properties.time, lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1], depth: f.geometry.coordinates[2], url: f.properties.url }));
}
export function fromEmsc(j) {
  return (j.features || []).filter((f) => f.properties && f.properties.mag != null).map((f) => { const p = f.properties; return { id: "emsc" + p.unid, src: "EMSC", mag: p.mag, place: (p.flynn_region || "").toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase()), time: Date.parse(p.time), lon: p.lon, lat: p.lat, depth: p.depth, url: "https://www.seismicportal.eu/eventdetails.html?unid=" + p.unid }; });
}
export function fromGeofon(t) {
  return t.split("\n").filter((l) => l && l[0] !== "#").map((l) => l.split("|")).filter((c) => c.length > 12 && c[10]).map((c) => ({ id: c[0], src: "GEOFON", mag: +c[10], place: c[12], time: Date.parse(c[1] + "Z"), lat: +c[2], lon: +c[3], depth: +c[4], url: "https://geofon.gfz.de/eqinfo/event.php?id=" + c[0] }));
}
// China Earthquake Networks Center, through the Wolfx copy of its latest 50 reports. Times are Beijing time.
const CN = [["中缅边境", "Myanmar-China border"], ["缅甸", "Myanmar"], ["印度", "India"], ["孟加拉", "Bangladesh"], ["泰国", "Thailand"], ["老挝", "Laos"], ["越南", "Vietnam"], ["柬埔寨", "Cambodia"], ["西藏", "Tibet, China"], ["云南", "Yunnan, China"], ["四川", "Sichuan, China"], ["广西", "Guangxi, China"], ["贵州", "Guizhou, China"], ["尼泊尔", "Nepal"], ["不丹", "Bhutan"], ["安达曼", "Andaman Islands region"], ["尼科巴", "Nicobar Islands region"], ["苏门答腊", "Sumatra, Indonesia"], ["马来西亚", "Malaysia"], ["孟加拉湾", "Bay of Bengal"]];
// CENC names places in Chinese. Turn the country or province into English; otherwise describe the spot by its coordinates.
export function cencPlace(e) {
  const t = (e.placeName || e.location || "") + "", hit = CN.filter((c) => t.includes(c[0])).sort((a, b) => b[0].length - a[0].length)[0];
  if (hit) return hit[1];
  const la = +e.latitude, lo = +e.longitude;
  return isFinite(la) && isFinite(lo) ? Math.abs(la).toFixed(1) + "°" + (la >= 0 ? "N" : "S") + ", " + Math.abs(lo).toFixed(1) + "°" + (lo >= 0 ? "E" : "W") : "Unknown place";
}
export function fromCenc(j) {
  return Object.keys(j || {}).filter((k) => /^No\d+$/.test(k)).map((k) => j[k]).filter((e) => e && e.magnitude && e.time).map((e) => ({ id: "cenc" + e.EventID, src: "CENC", mag: +e.magnitude, place: cencPlace(e), time: Date.parse(e.time.replace(" ", "T") + "+08:00"), lat: +e.latitude, lon: +e.longitude, depth: +e.depth, url: "https://news.ceic.ac.cn/" }));
}
// One event can appear in several catalogues. Keep USGS details first, then EMSC, GEOFON, CENC, NCS and DMH, and remember which sources saw it.
export function mergeQuakes(lists) {
  const out = [];
  for (const q of lists.flat()) {
    if (!q.mag || !isFinite(q.time) || !inBox(q)) continue;
    const m = out.find((o) => Math.abs(o.time - q.time) < 90e3 && km(o.lat, o.lon, q.lat, q.lon) < 150);
    if (m) { if (!m.srcs.includes(q.src)) m.srcs.push(q.src); m.first = Math.min(m.first, q.time); } else out.push({ ...q, srcs: [q.src], first: q.time });
  }
  return out.sort((a, b) => b.time - a.time);
}
export async function getQuakes(days, now = Date.now()) {
  const start = new Date(now - days * 864e5).toISOString().slice(0, 19), small = days > 7 ? 3 : 2;
  const opt = { cf: { cacheTtl: 45, cacheEverything: true } };
  const r = await Promise.allSettled([
    getJson("https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&" + BOX + "&minmagnitude=" + small + "&starttime=" + start + "&orderby=time&limit=500", opt).then(fromUsgs),
    getJson("https://www.seismicportal.eu/fdsnws/event/1/query?format=json&" + BOX + "&minmag=" + small + "&starttime=" + start + "&orderby=time&limit=500", opt).then(fromEmsc),
    fetch("https://geofon.gfz.de/fdsnws/event/1/query?format=text&" + BOX + "&starttime=" + start + "&orderby=time&limit=300", { headers: { "User-Agent": "ParabaikDaily/1.0" }, ...opt }).then((x) => { if (!x.ok) throw new Error("GEOFON " + x.status); return x.text(); }).then(fromGeofon),
    getJson("https://api.wolfx.jp/cenc_eqlist.json", opt).then(fromCenc),
    // India (NCS) and Myanmar (DMH) publish web pages, which the site's 15-minute build reads into one file.
    getJson(ORIGIN + "/data/quakes_extra.json", { cf: { cacheTtl: 120, cacheEverything: true } }),
  ]);
  const names = ["USGS", "EMSC", "GEOFON", "CENC"], extra = r[4].status === "fulfilled" ? r[4].value : null, since = now - days * 864e5;
  r.slice(0, 4).forEach((x, i) => x.status === "rejected" && console.log(names[i], String(x.reason)));
  const lists = r.slice(0, 4).map((x) => (x.status === "fulfilled" ? x.value : []));
  const ex = extra && Array.isArray(extra.quakes) ? extra.quakes.filter((q) => q.time >= since) : [];
  lists.push(ex.filter((q) => q.src === "NCS"), ex.filter((q) => q.src === "DMH"));
  const ok = names.map((n, i) => [n, r[i].status === "fulfilled"]).concat([["NCS", !!(extra && extra.sources && extra.sources.NCS)], ["DMH", !!(extra && extra.sources && extra.sources.DMH)]]);
  return { sources: ok, quakes: mergeQuakes(lists).filter((q) => q.time >= since) };
}

export async function quakeAlerts(env, quakes, now) {
  const sent = ((await env.SEEN.get("qsent", "json")) || []).filter((s) => now - s.t < 2 * 864e5);
  const out = [];
  for (const q of quakes) {
    if (q.mag < 4 || !inRegion(q.lat, q.lon) || now - q.time > 3 * 3600e3) continue;
    if (sent.some((s) => Math.abs(s.t - q.time) < 90e3 && km(s.lat, s.lon, q.lat, q.lon) < 150)) continue;
    sent.push({ t: q.time, lat: q.lat, lon: q.lon });
    const t = new Date(q.time + 6.5 * 3600e3).toISOString().slice(11, 16);
    out.push({ mag: q.mag, key: "q:" + q.id, title: "Earthquake M" + q.mag.toFixed(1) + (q.mag >= 5 ? ", strong" : ""), body: `${mmNear(q.lat, q.lon).km <= 60 ? mmNear(q.lat, q.lon).label : q.place || "Near Myanmar"} at ${t} Myanmar time. Depth ${Math.round(q.depth)} km. Source ${q.src}.`, click: SITE + "#quakes" });
  }
  if (out.length) await env.SEEN.put("qsent", JSON.stringify(sent.slice(-200)));
  return out;
}

export function newsAlerts(data) {
  return (data.alerts || [])
    .filter((a) => a.source !== "USGS")
    .map((a) => ({
      key: "n:" + a.title.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 70),
      title: "Parabaik breaking news",
      body: a.title,
      priority: "high",
      tags: "rotating_light",
      click: /^https?:\/\//.test(a.url) ? a.url : SITE,
    }));
}

const enc = new TextEncoder();
const b64u = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const join = (...a) => {
  const out = new Uint8Array(a.reduce((n, x) => n + x.length, 0));
  let o = 0;
  for (const x of a) { out.set(x, o); o += x.length; }
  return out;
};

async function hkdf(salt, ikm, info, len) {
  const key = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, key, len * 8));
}

// RFC 8291 message encryption with the aes128gcm content coding.
export async function encrypt(sub, text) {
  const uaPub = unb64(sub.keys.p256dh), auth = unb64(sub.keys.auth), salt = crypto.getRandomValues(new Uint8Array(16));
  const as = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", as.publicKey));
  const peer = await crypto.subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: peer }, as.privateKey, 256));
  const prk = await hkdf(auth, shared, join(enc.encode("WebPush: info\0"), uaPub, asPub), 32);
  const cek = await hkdf(salt, prk, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const iv = await hkdf(salt, prk, enc.encode("Content-Encoding: nonce\0"), 12);
  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, join(enc.encode(text), new Uint8Array([2]))));
  return join(salt, new Uint8Array([0, 0, 16, 0, 65]), asPub, data);
}

async function vapid(env, endpoint) {
  const pub = unb64(env.VAPID_PUBLIC);
  const jwk = { kty: "EC", crv: "P-256", d: env.VAPID_PRIVATE, x: b64u(pub.slice(1, 33)), y: b64u(pub.slice(33, 65)) };
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const head = b64u(enc.encode('{"typ":"JWT","alg":"ES256"}'));
  const body = b64u(enc.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: SITE })));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(head + "." + body));
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${env.VAPID_PUBLIC}`;
}

async function sendOne(env, keyName, sub, a) {
  const r = await fetch(sub.endpoint, {
    method: "POST",
    body: await encrypt(sub, JSON.stringify({ title: a.title, body: a.body, url: a.click })),
    headers: { "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "3600", Urgency: "high", Authorization: await vapid(env, sub.endpoint) },
  });
  if (r.status === 404 || r.status === 410) await env.SEEN.delete(keyName);
  else if (!r.ok) console.log("push returned " + r.status);
  return r.status;
}

// Which kind of alert this is, and which city it is about, so each person only gets what they chose.
export function alertKind(a) {
  const p = a.key.split(":")[0];
  if (p === "h") return { cat: "system" };
  if (p === "q") return { cat: "quakes" };
  if (p === "d" || p === "tm") return { cat: "official" };
  if (p === "cy") return { cat: "weather" };
  if (p === "ts") return { cat: "weather", city: "Yangon" };
  if (p === "w") return { cat: "weather", city: a.key.split(":")[2] };
  if (p === "st" || p === "sr") return { cat: "weather", city: a.city || null };
  return { cat: "news" };
}
export function wants(sub, a, now = Date.now()) {
  const k = alertKind(a), p = sub.prefs || {};
  if (k.cat === "system") return !!p.owner;
  if (p[k.cat] === false) return false;
  if (k.cat === "quakes" && a.mag != null && p.minMag && a.mag < p.minMag) return false;
  // Quiet at night, 10 PM to 6 AM Myanmar time: only official warnings and strong earthquakes come through.
  const hour = new Date(now + 6.5 * 3600e3).getUTCHours();
  if (p.quiet && (hour >= 22 || hour < 6) && !(k.cat === "official" || (k.cat === "quakes" && a.mag >= 5))) return false;
  if (k.cat === "weather" && k.city && Array.isArray(p.cities) && p.cities.length && !p.cities.includes(k.city)) return false;
  return true;
}

async function push(env, a) {
  const { keys } = await env.SEEN.list({ prefix: "s:" });
  for (const k of keys) {
    const sub = await env.SEEN.get(k.name, "json");
    if (sub && wants(sub, a)) await sendOne(env, k.name, sub, a).catch((e) => console.log(String(e)));
  }
}

async function subKey(endpoint) {
  return "s:" + b64u(await crypto.subtle.digest("SHA-256", enc.encode(endpoint)));
}

async function getJson(url, opt = {}) {
  const r = await fetch(url, { headers: { "User-Agent": "ParabaikDaily/1.0" }, ...opt });
  if (!r.ok) throw new Error(url + " returned " + r.status);
  return r.json();
}

const CITIES = [["Yangon", 16.87, 96.2], ["Mandalay", 21.97, 96.08], ["Naypyitaw", 19.75, 96.12], ["Hpa-An", 16.89, 97.63], ["Mawlamyine", 16.49, 97.63], ["Pathein", 16.78, 94.73], ["Bago", 17.34, 96.48], ["Taunggyi", 20.79, 97.04], ["Sittwe", 20.15, 92.9], ["Myitkyina", 25.38, 97.4], ["Monywa", 22.11, 95.14], ["Kawthaung", 9.98, 98.55]];

// From data/outlook.json (made by the feed script): a tsunami threat that Myanmar's DMH declared for Myanmar's coast
// (official), and a storm IMD is tracking within 800 km of Myanmar's coast (weather). Each is sent once.
export function outlookAlerts(o, now = Date.now()) {
  const out = [], m = o && o.tsunami && o.tsunami.myanmar, s = o && o.cyclone && o.cyclone.system;
  if (m && m.threat && now - Date.parse(m.time) < 12 * 3600e3)
    out.push({ key: "tm:" + m.time, title: "Tsunami threat for Myanmar: " + m.status, body: (m.comment ? m.comment + " " : "") + "Move away from the coast now. Follow DMH and local authorities.", click: SITE + "#safety" });
  if (s && s.km <= 800 && o.cyclone.issued && now - Date.parse(o.cyclone.issued) < 30 * 3600e3)
    out.push({ key: "cy:" + (s.name || s.cat) + ":" + s.cat, title: (s.name ? "Cyclone " + s.name : s.cat) + " near Myanmar", body: s.cat + ", about " + s.km + " km from " + s.near + ". Follow DMH warnings. Source: IMD.", click: SITE + "#safety" });
  return out;
}
export function weatherAlerts(data, day) {
  const out = [];
  (Array.isArray(data) ? data : [data]).forEach((d, i) => {
    const city = CITIES[i][0], y = d.daily || {}, rain = (y.precipitation_sum || [0])[0] || 0, gust = (y.wind_gusts_10m_max || [0])[0] || 0, heat = (y.apparent_temperature_max || [0])[0] || 0;
    const add = (type, body) => out.push({ key: `w:${day}:${city}:${type}`, title: `Weather warning: ${city}`, body, click: SITE + "#weather" });
    if (rain >= 100) add("rain", `Heavy rain: ${Math.round(rain)} mm forecast today`);
    if (gust >= 75) add("wind", `Strong wind: gusts up to ${Math.round(gust)} km/h today`);
    if (heat >= 46) add("heat", `Extreme heat: feels like up to ${Math.round(heat)}° today`);
  });
  return out;
}

export function yangonDay(now) {
  return new Date(now + 6.5 * 3600e3).toISOString().slice(0, 10);
}

export function healthAlerts(edition, live, now) {
  const out = [], y = new Date(now + 6.5 * 3600e3), day = y.toISOString().slice(0, 10);
  if (edition && y.getUTCHours() >= 8 && edition.date !== day) out.push({ key: "h:edition:" + day, title: "Parabaik Daily needs attention", body: "The morning update did not run today.", click: SITE });
  if (live && now - Date.parse(live.updated) > 3600e3) out.push({ key: "h:live:" + day + ":" + y.getUTCHours(), title: "Parabaik Daily needs attention", body: "The live feed has not updated for an hour.", click: SITE });
  return out;
}

async function sendNew(env, list) {
  for (const a of list.slice(0, 5)) {
    if (await env.SEEN.get(a.key)) continue;
    await push(env, a);
    await env.SEEN.put(a.key, "1", { expirationTtl: WEEK });
  }
}

export async function run30(env, now = Date.now()) {
  if (!env.VAPID_PRIVATE) return;
  const url = "https://api.open-meteo.com/v1/forecast?latitude=" + CITIES.map((c) => c[1]).join(",") + "&longitude=" + CITIES.map((c) => c[2]).join(",") + "&daily=precipitation_sum,wind_gusts_10m_max,apparent_temperature_max&forecast_days=1&timezone=Asia%2FYangon";
  const [w, e, l, d, st, m] = await Promise.allSettled([getJson(url), getJson(ORIGIN + "/data/edition.json?t=" + now), getJson(ORIGIN + "/data/live.json?t=" + now), getJson(ORIGIN + "/data/dmh.json?t=" + now), getJson(ORIGIN + "/data/stations.json?t=" + now).catch(() => null), getJson("https://aviationweather.gov/api/data/metar?ids=VYYY&format=json&hours=1")]);
  const list = [];
  if (st.status === "fulfilled" && st.value) {
    for (const s of st.value.stations || []) {
      const age = now - Date.parse(s.time);
      if (age > 4 * 3600e3) continue;
      const main = /Yangon|Mingaladon|Mandalay|Pyinmana/.test(s.name);
      const city = /Yangon|Mingaladon/.test(s.name) ? "Yangon" : /Pyinmana/.test(s.name) ? "Naypyitaw" : s.name;
      if (s.storm && main) list.push({ city, key: "st:" + s.id + ":" + s.time, title: "Thunderstorm at " + s.name, body: "Reported by the " + s.name + " weather station. Stay clear of open ground and tall trees.", click: SITE + "#weather" });
      if (s.rain != null && s.rain_h <= 12 && s.rain >= 50) list.push({ city, key: "sr:" + s.id + ":" + s.time, title: "Heavy rain at " + s.name, body: s.rain + " mm of rain measured in " + s.rain_h + " hours. Watch for flooding.", click: SITE + "#weather" });
    }
  }
  if (d.status === "fulfilled") for (const x of d.value.items || []) if (x.active) list.push({ key: "d:" + x.url, title: "Official warning: " + x.kind, body: x.title, click: x.url });
  if (m.status === "fulfilled" && m.value[0] && /TS/.test(m.value[0].wxString || "")) list.push({ key: "ts:" + yangonDay(now) + ":" + Math.floor(new Date(now + 6.5 * 3600e3).getUTCHours() / 3), title: "Thunderstorm in Yangon", body: "Reported at Yangon Airport. Stay clear of open ground and tall trees.", click: SITE + "#weather" });
  if (w.status === "fulfilled") list.push(...weatherAlerts(w.value, yangonDay(now)));
  list.push(...healthAlerts(e.status === "fulfilled" ? e.value : null, l.status === "fulfilled" ? l.value : null, now));
  await sendNew(env, list);
}

async function dueReminders(env, now) {
  const list = (await env.SEEN.get("reminders", "json")) || [];
  const due = list.filter((r) => r.at <= now);
  if (!due.length) return;
  await env.SEEN.put("reminders", JSON.stringify(list.filter((r) => r.at > now)));
  for (const r of due) await sendOne(env, await subKey(r.sub.endpoint), r.sub, { title: "Parabaik reminder", body: r.text, click: SITE + "#reminders" }).catch((e) => console.log(String(e)));
}

// GitHub's 15-minute timer sometimes runs late. If the live feed is over 22 minutes old, ask GitHub to run the update now.
async function nudge(env, live, now) {
  if (!env.GH_TOKEN || now - Date.parse(live.updated) < 22 * 60e3) return;
  const last = +(await env.SEEN.get("nudged")) || 0;
  if (now - last < 20 * 60e3) return;
  await env.SEEN.put("nudged", String(now), { expirationTtl: 86400 });
  const r = await fetch("https://api.github.com/repos/ThomasZaw/news/actions/workflows/live.yml/dispatches", {
    method: "POST",
    headers: { Authorization: "Bearer " + env.GH_TOKEN, Accept: "application/vnd.github+json", "User-Agent": "ParabaikDaily/1.0", "Content-Type": "application/json" },
    body: JSON.stringify({ ref: "main" }),
  });
  console.log("asked GitHub to update, status " + r.status);
  // A rejected token means updates silently fall back to GitHub's slow timer: tell the owner, once a day.
  if (r.status === 401 || r.status === 403) await sendNew(env, [{ key: "h:ghtoken:" + yangonDay(now), title: "Parabaik: GitHub token not working", body: "GitHub said " + r.status + ", so news and warnings may update only every few hours. Make a new token (Actions: read and write) and save it as GH_TOKEN in Cloudflare.", click: SITE }]);
}

export async function run(env, now = Date.now()) {
  if (!env.VAPID_PRIVATE) return console.log("VAPID_PRIVATE is not set");
  await dueReminders(env, now);
  const [q, n, o] = await Promise.allSettled([getQuakes(1, now), getJson(ORIGIN + "/data/live.json?t=" + now), getJson(ORIGIN + "/data/outlook.json?t=" + now)]);
  const list = [];
  if (q.status === "fulfilled") list.push(...(await quakeAlerts(env, q.value.quakes, now)));
  else console.log(String(q.reason));
  if (o.status === "fulfilled") list.unshift(...outlookAlerts(o.value, now));
  if (n.status === "fulfilled") list.push(...newsAlerts(n.value));
  else console.log(String(n.reason));
  if (n.status === "fulfilled") await nudge(env, n.value, now).catch((e) => console.log("nudge " + e));
  await sendNew(env, list);
}


// A visitor says they sent a KPay donation. KPay cannot tell the site, so this is the donor's own word:
// the owner gets a phone alert and an email, and checks the KPay app to confirm.
function clean(v, n) {
  return String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
}
async function mailOwner(env, subject, text) {
  if (!env.MAIL || !env.OWNER_EMAIL) return "not set up";
  const { EmailMessage } = await import("cloudflare:email");
  const from = env.MAIL_FROM || "alerts@parabaikdaily.com";
  const b64 = (t) => btoa(String.fromCharCode(...new TextEncoder().encode(t)));
  const raw = ["From: Parabaik Daily <" + from + ">", "To: " + env.OWNER_EMAIL, "Subject: =?UTF-8?B?" + b64(subject) + "?=", "Message-ID: <" + crypto.randomUUID() + "@parabaikdaily.com>", "Date: " + new Date().toUTCString(), "MIME-Version: 1.0", "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "", b64(text).replace(/.{76}/g, "$&\r\n")].join("\r\n");
  await env.MAIL.send(new EmailMessage(from, env.OWNER_EMAIL, raw));
  return "sent";
}
async function donated(request, env, cors) {
  const b = await request.json().catch(() => null);
  if (!b) return new Response("Invalid", { status: 400, headers: cors });
  if (b.website) return new Response("Thanks", { headers: cors });
  const ip = request.headers.get("CF-Connecting-IP") || "?", day = new Date(Date.now() + 6.5 * 3600e3).toISOString().slice(0, 10);
  const who = "dn:" + day + ":" + b64u(await crypto.subtle.digest("SHA-256", enc.encode(ip + (env.ADMIN_KEY || "")))).slice(0, 16);
  const mine = +((await env.SEEN.get(who)) || 0), all = +((await env.SEEN.get("dn:" + day)) || 0);
  if (mine >= 3 || all >= 60) return new Response("Too many today", { status: 429, headers: cors });
  await env.SEEN.put(who, String(mine + 1), { expirationTtl: 172800 });
  await env.SEEN.put("dn:" + day, String(all + 1), { expirationTtl: 172800 });
  const name = clean(b.name, 60) || "Someone", amount = clean(b.amount, 30), msg = clean(b.message, 400);
  const when = new Date(Date.now() + 6.5 * 3600e3).toISOString().replace("T", " ").slice(0, 16) + " Myanmar time";
  const list = (await env.SEEN.get("donations", "json")) || [];
  list.unshift({ at: new Date().toISOString(), name, amount, msg });
  await env.SEEN.put("donations", JSON.stringify(list.slice(0, 200)));
  const title = "Donation note" + (amount ? ": " + amount : ""), body = name + " says they sent a KPay donation" + (amount ? " of " + amount : "") + "." + (msg ? " \"" + msg + "\"" : "") + " Check your KPay app to confirm.";
  const { keys } = await env.SEEN.list({ prefix: "s:" });
  for (const k of keys) {
    const sub = await env.SEEN.get(k.name, "json");
    if (sub && sub.prefs && sub.prefs.owner) await sendOne(env, k.name, sub, { title, body, click: SITE }).catch((e) => console.log(String(e)));
  }
  const text = "Someone pressed \"I've sent a donation\" on parabaikdaily.com.\n\nName: " + name + "\nAmount: " + (amount || "not given") + "\nMessage: " + (msg || "none") + "\nTime: " + when + "\n\nThe site cannot see KPay payments, so this is the donor's own word. Open your KPay app to check the money arrived.\n\nParabaik Daily";
  const mail = await mailOwner(env, title + " from " + name, text).catch((e) => "failed: " + e);
  console.log("donation note, email " + mail);
  return new Response("Thanks", { headers: cors });
}

// Security headers for every page. The policy only allows scripts from this site (and Cloudflare's visitor counter),
// stops other sites putting the page in a frame, and tells browsers to always use the secure address.
const SECURITY = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "geolocation=(self), microphone=(), camera=(), payment=(), usb=()",
  "Content-Security-Policy": "default-src 'self'; script-src 'self' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self'; connect-src 'self' https:; worker-src 'self'; manifest-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
};
function secure(res) {
  const r = new Response(res.body, res);
  for (const k in SECURITY) r.headers.set(k, SECURITY[k]);
  return r;
}
// A light per-visitor limit on the forms that write data, kept in memory so it costs no storage writes.
const HITS = new Map();
function tooMany(ip, limit = 30, windowMs = 600e3) {
  const now = Date.now(), h = HITS.get(ip);
  if (!h || now - h.t > windowMs) { HITS.set(ip, { t: now, n: 1 }); if (HITS.size > 5000) HITS.clear(); return false; }
  h.n++;
  return h.n > limit;
}
// Five wrong owner keys in an hour locks that connection out of owner tools for an hour.
async function lockKey(env, ip) { return "lock:" + b64u(await crypto.subtle.digest("SHA-256", enc.encode(ip + "|" + (env.ADMIN_KEY || "")))).slice(0, 20); }
async function lockedOut(env, ip) { return +((await env.SEEN.get(await lockKey(env, ip))) || 0) >= 5; }
async function wrongKey(env, ip) { const k = await lockKey(env, ip); await env.SEEN.put(k, String(+((await env.SEEN.get(k)) || 0) + 1), { expirationTtl: 3600 }); }
// Weekly copy of the alert subscriber list, so an accidental deletion can be undone. Four weeks are kept.
async function backupSubs(env, now = Date.now()) {
  const last = +((await env.SEEN.get("backup:last")) || 0);
  if (now - last < 7 * 864e5) return;
  const { keys } = await env.SEEN.list({ prefix: "s:" }), all = {};
  for (const k of keys) all[k.name] = await env.SEEN.get(k.name, "json");
  const day = new Date(now).toISOString().slice(0, 10);
  await env.SEEN.put("backup:" + day, JSON.stringify(all));
  await env.SEEN.put("backup:last", String(now));
  const old = (await env.SEEN.list({ prefix: "backup:20" })).keys.map((k) => k.name).sort().slice(0, -4);
  for (const k of old) await env.SEEN.delete(k);
  console.log("subscriber backup " + day + ": " + keys.length);
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(event.cron === "*/30 * * * *" ? Promise.all([run30(env), backupSubs(env).catch((e) => console.log("backup failed " + e))]) : run(env));
  },
  async fetch(request, env) {
    const from = request.headers.get("Origin");
    const cors = { "Access-Control-Allow-Origin": ALLOWED.includes(from) ? from : ALLOWED[0], Vary: "Origin", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
    const url = new URL(request.url), path = url.pathname;
    if (url.hostname === "www.parabaikdaily.com") return Response.redirect("https://parabaikdaily.com" + path + url.search, 301);
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    const ip = request.headers.get("CF-Connecting-IP") || "?";
    if (request.method === "POST" && tooMany(ip)) return new Response("Too many requests. Try again in a few minutes.", { status: 429, headers: cors });
    if (request.method === "POST" && (path === "/prices" || path === "/donations") && (await lockedOut(env, ip))) return new Response("Too many wrong keys. Try again in an hour.", { status: 429, headers: cors });
    if (request.method === "POST" && path === "/reminder") {
      const b = await request.json().catch(() => null);
      if (!b || !b.sub || !pushOK(b.sub.endpoint) || !b.sub.keys || !(b.at > Date.now()) || typeof b.text !== "string") return new Response("Invalid reminder", { status: 400, headers: cors });
      const all = (await env.SEEN.get("reminders", "json")) || [];
      // A reminder can only be replaced by the phone that made it.
      if (all.some((r) => r.id === String(b.id) && r.sub.endpoint !== b.sub.endpoint)) return new Response("Invalid reminder", { status: 400, headers: cors });
      const list = all.filter((r) => r.id !== String(b.id));
      if (list.length >= 500) return new Response("Reminder list is full", { status: 429, headers: cors });
      list.push({ id: String(b.id).slice(0, 40), at: b.at, text: b.text.slice(0, 200), sub: { endpoint: b.sub.endpoint, keys: b.sub.keys } });
      await env.SEEN.put("reminders", JSON.stringify(list));
      return new Response("Saved", { headers: cors });
    }
    if (request.method === "POST" && path === "/reminder/delete") {
      const b = await request.json().catch(() => null);
      const list = (await env.SEEN.get("reminders", "json")) || [];
      // Only the phone that made a reminder can delete it.
      const mine = (r) => b && r.id === String(b.id) && r.sub.endpoint === b.endpoint;
      if (list.some(mine)) await env.SEEN.put("reminders", JSON.stringify(list.filter((r) => !mine(r))));
      return new Response("Deleted", { headers: cors });
    }
    if (request.method === "POST" && (path === "/subscribe" || path === "/test")) {
      const sub = await request.json().catch(() => null);
      if (!sub || !pushOK(sub.endpoint) || !sub.keys || !sub.keys.p256dh || !sub.keys.auth) return new Response("Invalid subscription", { status: 400, headers: cors });
      const key = await subKey(sub.endpoint);
      if (path === "/subscribe") {
        const old = (await env.SEEN.get(key, "json")) || {};
        await env.SEEN.put(key, JSON.stringify({ endpoint: sub.endpoint, keys: sub.keys, prefs: old.prefs }));
        return new Response("Subscribed", { headers: cors });
      }
      const status = await sendOne(env, key, sub, { title: "Parabaik Daily", body: "Test alert. Notifications are working.", click: SITE });
      return new Response(String(status), { status: status < 300 ? 200 : 502, headers: cors });
    }
    if (request.method === "POST" && path === "/donated") return donated(request, env, cors);
    if (request.method === "POST" && path === "/unsubscribe") {
      const b = await request.json().catch(() => null);
      if (!b || !/^https:\/\//.test(b.endpoint || "")) return new Response("Invalid", { status: 400, headers: cors });
      await env.SEEN.delete(await subKey(b.endpoint));
      return new Response("Removed", { headers: cors });
    }
    if (request.method === "POST" && path === "/prefs") {
      const b = await request.json().catch(() => null);
      if (!b || !b.sub || !pushOK(b.sub.endpoint) || !b.sub.keys) return new Response("Invalid", { status: 400, headers: cors });
      const key = await subKey(b.sub.endpoint), old = (await env.SEEN.get(key, "json")) || {};
      const p = b.prefs || {}, prefs = {};
      for (const c of ["quakes", "weather", "official", "news"]) prefs[c] = p[c] !== false;
      prefs.minMag = p.minMag === 5 ? 5 : 4;
      prefs.quiet = !!p.quiet;
      prefs.cities = Array.isArray(p.cities) ? p.cities.filter((x) => typeof x === "string").slice(0, 20) : [];
      if (b.admin && env.ADMIN_KEY && b.admin !== env.ADMIN_KEY) { if (await lockedOut(env, ip)) return new Response("Too many wrong keys. Try again in an hour.", { status: 429, headers: cors }); await wrongKey(env, ip); }
      prefs.owner = !!(old.prefs && old.prefs.owner) || (!!env.ADMIN_KEY && b.admin === env.ADMIN_KEY);
      await env.SEEN.put(key, JSON.stringify({ endpoint: b.sub.endpoint, keys: b.sub.keys, prefs }));
      return new Response(JSON.stringify({ saved: true, owner: prefs.owner }), { headers: { ...cors, "Content-Type": "application/json" } });
    }
    if (path === "/prices") {
      if (request.method === "POST") {
        const b = await request.json().catch(() => null);
        if (!env.ADMIN_KEY || !b || b.key !== env.ADMIN_KEY) { await wrongKey(env, ip); return new Response("Wrong key", { status: 403, headers: cors }); }
        // Keep earlier prices and only change what was sent. Gold and dollar, and fuel, each keep their own date.
        const v = (await env.SEEN.get("prices", "json")) || {}, at = new Date().toISOString();
        const GOLD = ["gold_ygea", "gold_15", "usd_market"], FUEL = ["octane92", "octane95", "octane97", "diesel", "premium_diesel"];
        for (const f of GOLD.concat(FUEL)) if (b.prices && b.prices[f] !== "" && b.prices[f] != null && isFinite(+b.prices[f])) {
          v[f] = +b.prices[f];
          if (GOLD.includes(f)) v.gold_at = at; else v.fuel_at = at;
        }
        if (b.prices && b.prices.note != null) v.note = String(b.prices.note).slice(0, 200);
        v.updated = at;
        await env.SEEN.put("prices", JSON.stringify(v));
        return new Response("Saved", { headers: cors });
      }
      return new Response((await env.SEEN.get("prices")) || "{}", { headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "max-age=60" } });
    }
    if (path === "/obs") {
      const r = await fetch("https://aviationweather.gov/api/data/metar?ids=VYYY,VYMD,VYNT,VYMM,VYHH,VYSW,VYMK,VYKT,VYPT,VYMY&format=json&hours=3", { headers: { "User-Agent": "ParabaikDaily/1.0" }, cf: { cacheTtl: 240, cacheEverything: true } });
      return new Response(r.ok ? await r.text() : "[]", { headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "max-age=120" } });
    }
    if (path === "/quakes") {
      const days = Math.min(30, Math.max(1, +url.searchParams.get("days") || 7));
      const d = await getQuakes(days);
      return new Response(JSON.stringify({ updated: new Date().toISOString(), sources: d.sources, features: d.quakes.map((q) => ({ id: q.id, properties: { mag: q.mag, place: q.place, time: q.time, url: q.url, src: q.src, srcs: q.srcs }, geometry: { coordinates: [q.lon, q.lat, q.depth] } })) }), { headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "max-age=30" } });
    }
    if (request.method === "POST" && path === "/donations") {
      const b = await request.json().catch(() => null);
      if (!env.ADMIN_KEY || !b || b.key !== env.ADMIN_KEY) { await wrongKey(env, ip); return new Response("Wrong key", { status: 403, headers: cors }); }
      let mail = null;
      if (b.testEmail) mail = await mailOwner(env, "Test email from Parabaik Daily", "Email alerts are working. Donation notes will arrive here.").catch((e) => "failed: " + e);
      return new Response(JSON.stringify({ mail, list: (await env.SEEN.get("donations", "json")) || [] }), { headers: { ...cors, "Content-Type": "application/json" } });
    }
    if (path === "/health" && url.searchParams.get("key") !== env.ADMIN_KEY) return new Response(JSON.stringify({ running: true }), { headers: { ...cors, "Content-Type": "application/json" } });
    if (path === "/health") return new Response(JSON.stringify({ running: true, owner_key_set: !!env.ADMIN_KEY, github_token_set: !!env.GH_TOKEN, notifications_key_set: !!env.VAPID_PRIVATE, email_set: !!(env.MAIL && env.OWNER_EMAIL) }), { headers: { ...cors, "Content-Type": "application/json" } });
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405, headers: cors });
    return secure(await fetch(ORIGIN + path + url.search, { method: request.method, headers: { "User-Agent": "ParabaikDaily/1.0" } }));
  },
};
