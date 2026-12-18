"use strict";
const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");

const root = __dirname;
const port = Number(process.env.PORT || 8765);
const host = process.env.HOST || "127.0.0.1";
const email = process.env.ADMIN_EMAIL || "admin@gmail.com";
const password = process.env.ADMIN_PASSWORD;
if (!password) throw new Error("ADMIN_PASSWORD must be set");
const secureCookie = process.env.SECURE_COOKIE === "1";
// Production: the static site (kochatchi.com) calls this API on another origin (api.kochatchi.com).
const corsOrigins = new Set((process.env.CORS_ORIGINS || "").split(",").map(value => value.trim()).filter(Boolean));
const publicUrl = (process.env.PUBLIC_URL || "").replace(/\/+$/, "");
const trustProxy = process.env.TRUST_PROXY === "1";
const mediaUrl = value => publicUrl + value;
const file = path.resolve(process.env.DATA_FILE || path.join(root, "data", "site.json"));
const sessions = new Map();
const attempts = new Map();
const maxAge = 8 * 3600e3;
const types = { ".html": "text/html; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".ico": "image/x-icon" };

async function start() {
  const defaults = JSON.parse(await fs.readFile(path.join(root, "catalog-seed.json"), "utf8"));
  let state;
  try { state = JSON.parse(await fs.readFile(file, "utf8")); }
  catch (error) {
    if (error.code !== "ENOENT") throw error;
    state = { products: defaults, translations: {}, media: {}, links: {}, hidden: [] };
  }
  function initialize(state){
 if(!state.categories){
  for(const p of state.products) if(p.category==='Ignabargli daraxtlar' && /^archa\b/i.test(p.name)) p.category='Archalar';
  state.categories=[...new Set(['Archalar','Gullar',...state.products.map(p=>p.category)])];
 }
}
 initialize(state);
  state.projects ??= [];
  state.partners ??= [];
  if (!state.categoryIds) {
  state.categoryIds = {};
  const initialNames = {trees:"Bargli daraxtlar",fir:"Archalar",ornamental:"Manzarali o‘simliklar",flowers:"Gullar",fruit:"Mevali ko‘chatlar",roses:"Atirgullar"};
  for (const [id,name] of Object.entries(initialNames)) {
    if (!Object.values(state.categoryIds).includes(id)) {
      state.categoryIds[name] = id;
      if (!state.categories.includes(name)) state.categories.push(name);
    }
  }
  }
  for (const name of state.categories) if (!Object.hasOwn(state.categoryIds,name)) Object.defineProperty(state.categoryIds,name,{value:("legacy-"+Array.from(name,c=>c.codePointAt(0).toString(16)).join("-")),enumerable:true,configurable:true,writable:true});
let queue = Promise.resolve();
  function update(change) {
    const pending = queue.then(async () => {
      const next = structuredClone(state);
      const result = change(next);
      await fs.mkdir(path.dirname(file), { recursive: true });
      const temp = file + "." + crypto.randomUUID() + ".tmp";
      try {
        await fs.writeFile(temp, JSON.stringify(next), { mode: 0o600 });
        await fs.rename(temp, file);
      } finally { await fs.rm(temp, { force: true }); }
      state = next;
      return result;
    });
    queue = pending.catch(() => {});
    return pending;
  }

  const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
  function send(res, status, value, headers = {}) {
    res.writeHead(status, { "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store", ...headers });
    res.end(value);
  }
  const json = (res, status, data, headers) => send(res, status, JSON.stringify(data), { "Content-Type": "application/json; charset=utf-8", ...headers });
  const cookie = (token, age) => "kc_session=" + token + "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" + age + (secureCookie ? "; Secure" : "");
  const text = (value, limit) => typeof value === "string" ? value.trim().slice(0, limit) : "";
  function image(value, maxMb = 3) {
    const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value || "");
    if (!match) fail(422, "JPEG, PNG yoki WebP rasm tanlang.");
    const bytes = Buffer.from(match[2], "base64");
    const valid = {
      jpeg: bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255,
      png: bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")),
      webp: bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP"
    };
    if (!valid[match[1]] || bytes.length > maxMb * 1024 * 1024) fail(422, "Rasm yaroqsiz yoki " + maxMb + " MB dan katta.");
    return value;
  }
  async function body(req) {
    if (!/^application\/json(?:;|$)/i.test(req.headers["content-type"] || "")) fail(415, "JSON talab qilinadi.");
    let size = 0;
    const chunks = [];
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 15 * 1024 * 1024) fail(413, "Yuklama juda katta.");
      chunks.push(chunk);
    }
    try { return JSON.parse(Buffer.concat(chunks)); }
    catch { fail(400, "So‘rov formati xato."); }
  }
function saveProject(next,data,remove) {
  const id = text(data.id,64);
  const old = next.projects.find(project => project.id === id);
  if (id && !old) fail(404,"Loyiha topilmadi.");
  if (remove && !old) fail(404,"Loyiha topilmadi.");
  if (remove) { next.projects = next.projects.filter(project => project.id !== id); return; }
  const translations = Object.fromEntries(["uz","ru","tr","en","de"].map(lang => {
    const fields = data.translations?.[lang];
    return [lang,{title:text(fields?.title,160),summary:text(fields?.summary,400),description:text(fields?.description,10000),location:text(fields?.location,200)}];
  }));
  function photo(value) {
    if (typeof value === "string" && value.startsWith("data:")) return image(value);
    if (old && typeof value === "string" && publicUrl && value.startsWith(publicUrl + "/media/")) value = value.slice(publicUrl.length);
    if (old && typeof value === "string" && /^\/media\/project\/[\w-]+\/(?:cover|\d+)$/.test(value)) {
      const [, , , projectId,key] = value.split("/");
      const existing = key === "cover" ? old.cover : old.photos[Number(key)];
      if (projectId === old.id && existing) return existing;
    }
    fail(422,"Rasm yaroqsiz.");
  }
  if (!Array.isArray(data.photos) || data.photos.length > 16) fail(422,"16 tagacha rasm tanlang.");
  const project = {id:old?.id || crypto.randomUUID(),translations,order:Math.max(0,Math.min(9999,Number.parseInt(data.order,10)||0)),published:data.published===true,cover:data.cover?photo(data.cover):null,photos:data.photos.map(photo)};
  if (old) next.projects[next.projects.indexOf(old)] = project;
  else next.projects.push(project);
}
function savePartner(next,data,remove) {
  const id = text(data.id,64);
  const old = next.partners.find(partner => partner.id === id);
  if ((id || remove) && !old) fail(404,"Hamkor topilmadi.");
  if (remove) { next.partners = next.partners.filter(partner => partner.id !== id); return; }
  if (!old && next.partners.length >= 100) fail(422,"Hamkorlar soni 100 tadan oshmasin.");
  const name = text(data.name,120);
  if (!name) fail(422,"Hamkor nomini kiriting.");
  // Sayt havolasi ixtiyoriy. "example.com" -> "https://example.com/"; faqat http(s), login/parolsiz.
  let url = text(data.url,500);
  if (url) {
    if (!/^https?:\/\//i.test(url)) url = "https://" + url.replace(/^\/+/,"");
    let parsed = null;
    try { parsed = new URL(url); } catch {}
    if (!parsed || !["http:","https:"].includes(parsed.protocol) || parsed.username || parsed.password ||
      !/^[^.]+(?:\.[^.]+)+$/.test(parsed.hostname) || parsed.href.length > 600) fail(422,"Sayt havolasi yaroqsiz.");
    url = parsed.href;
  }
  // Logo ixtiyoriy: yangi rasm (data:), eski logoning /media manzili (o'zgarmagan) yoki bo'sh (o'chirish).
  let logo = null, logoVersion = null;
  if (typeof data.logo === "string" && data.logo.startsWith("data:")) {
    logo = image(data.logo,1);
    logoVersion = crypto.randomBytes(6).toString("hex");
  } else if (data.logo) {
    let value = String(data.logo).split("?")[0];
    if (publicUrl && value.startsWith(publicUrl + "/media/")) value = value.slice(publicUrl.length);
    if (!old?.logo || value !== "/media/partner/" + old.id) fail(422,"Logo yaroqsiz.");
    logo = old.logo;
    logoVersion = old.logoVersion;
  }
  const translations = Object.fromEntries(["uz","ru","tr","en","de"].map(lang => [lang,{description:text(data.translations?.[lang]?.description,1000)}]));
  const partner = {id:old?.id || crypto.randomUUID(),name,url,logo,logoVersion,translations,order:Math.max(0,Math.min(9999,Number.parseInt(data.order,10)||0)),published:data.published===true};
  if (old) next.partners[next.partners.indexOf(old)] = partner;
  else next.partners.push(partner);
  return partner.id;
}
function saveOffices(next,data) {
  if (!Array.isArray(data.offices) || data.offices.length>40) fail(422,"Filiallar ro‘yxatini tekshiring.");
  const ids=new Set();
  const offices=data.offices.map(office=>{
    const id=text(office.id,64),code=text(office.code,2).toUpperCase(),language=["uz","ru","tr","en","de"].includes(office.language)?office.language:"uz";
    if(!id||!code||ids.has(id)) fail(422,"Filial kodi yoki identifikatorini tekshiring.");ids.add(id);
    const image=text(office.image,120);
    if(image&&!/^assets\/img\/[\w.-]+\.(jpg|png|webp)$/.test(image)) fail(422,"Filial rasmi manzili yaroqsiz.");
    const map=text(office.map,500);if(map&&!/^https:\/\//i.test(map))fail(422,"Xarita havolasi https:// bilan boshlansin.");
    return {id,code,country:text(office.country,100),city:text(office.city,100),name:text(office.name,160),address:text(office.address,300),phones:Array.isArray(office.phones)?office.phones.slice(0,8).map(value=>text(value,40)).filter(Boolean):[],map,language,headOffice:office.headOffice===true,enabled:office.enabled!==false,image};
  });
  if(!offices.length||!offices.some(o=>o.enabled)||!offices.some(o=>o.enabled&&o.headOffice))fail(422,"Kamida bitta faol bosh ofis belgilang.");
  next.offices=offices;
}
function renderPublishedProjects(html,projects,lang) {
  const escape = value => String(value||"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
  const cards = projects.map(project=>{
    const copy = key => escape(project.translations[lang]?.[key] || project.translations.uz[key]);
    const id = "project-"+escape(project.id);
    const title=copy("title")||({uz:"Yangi loyiha",ru:"Новый проект",tr:"Yeni proje",en:"New project",de:"Neues Projekt"}[lang]||"Portfolio");
    const details=["location","summary","description"].map(copy).filter(Boolean).map(value=>"<p>"+value+"</p>").join("");
    const cover=project.cover?'<img loading="lazy" width="480" height="320" alt="'+title+'" src="'+escape(project.cover)+'">':'';
    return '<article id="'+id+'" class="landscape-detail"><h3>'+title+'</h3>'+details+cover+'</article>';
  });
  return html.replace('<div id="landscape-projects"></div>','<div id="landscape-projects">'+cards.join("")+'</div>');
}
  const publicProjects = (admin = false) => state.projects.filter(p => admin || p.published).sort((a,b)=>a.order-b.order).map(p => ({...p,cover:p.cover ? mediaUrl("/media/project/"+p.id+"/cover") : null,photos:p.photos.map((_,i)=>mediaUrl("/media/project/"+p.id+"/"+i))}));
  const draftProductIds = new Set(["a167cfef-8ba3-4abe-85eb-8a8f601566a0","61917114-fe10-404d-8dfc-acd4d2bd3156","68b6df90-a1f5-4589-a107-a4f83cd48be6","26bfe233-2c38-46c4-9b8d-40547b196f48","a603d81a-beb5-411e-80dc-b56b157233ed","9ea81c23-4d4b-4d99-bf46-ee42168fa44e"]);
  const isPlaceholderProduct = p => p.published === false || (draftProductIds.has(p.id) && p.published !== true);
  const productForApi = p => ({ ...p, image: p.image.startsWith("data:") ? mediaUrl("/media/product/" + p.id) : p.image });
  const publicProducts = () => state.products.filter(p => !isPlaceholderProduct(p)).map(productForApi);
  const partnerForApi = ({logo,logoVersion,...partner}) => ({...partner,logo:logo ? mediaUrl("/media/partner/"+partner.id+"?v="+logoVersion) : null});
  const publicPartners = (admin = false) => state.partners.filter(p => admin || p.published).sort((a,b)=>a.order-b.order || a.name.localeCompare(b.name)).map(partnerForApi);
  const publicMedia = () => Object.fromEntries(Object.keys(state.media).map(key => [key, mediaUrl("/media/site/" + encodeURIComponent(key))]));

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://localhost");
      const route = decodeURIComponent(url.pathname);
      const method = req.method;
      const token = /(?:^|;\s*)kc_session=([a-f0-9]+)/.exec(req.headers.cookie || "")?.[1];
      const allowedOrigin = corsOrigins.has(req.headers.origin);
      if (allowedOrigin) {
        res.setHeader("Access-Control-Allow-Origin", req.headers.origin);
        res.setHeader("Access-Control-Allow-Credentials", "true");
      }
      if (corsOrigins.size) res.setHeader("Vary", "Origin");
      if (method === "OPTIONS") {
        if (!allowedOrigin) fail(403, "So‘rov manzili mos kelmadi.");
        return send(res, 204, undefined, { "Access-Control-Allow-Methods": "GET, POST, DELETE", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "600" });
      }
      if (method !== "GET" && method !== "HEAD" && req.headers.origin && !allowedOrigin) {
        const origin = new URL(req.headers.origin);
        if (origin.host !== req.headers.host || !["http:", "https:"].includes(origin.protocol)) fail(403, "So‘rov manzili mos kelmadi.");
      }
      if (route === "/health" && (method === "GET" || method === "HEAD")) return json(res, 200, { ok: true });
      if (route === "/api/login" && method === "POST") {
        const now = Date.now();
        for (const [key, value] of attempts) if (value.until < now) attempts.delete(key);
        for (const [key, until] of sessions) if (until < now) sessions.delete(key);
        const key = (trustProxy && req.headers["x-real-ip"]) || req.socket.remoteAddress;
        const entry = attempts.get(key) || { count: 0, until: now + 15 * 60e3 };
        if (entry.count >= 8) fail(429, "Urinishlar ko‘paydi. 15 daqiqadan so‘ng urinib ko‘ring.");
        const data = await body(req);
        const digest = value => crypto.createHash("sha256").update(String(value)).digest();
        if (data?.email !== email || !crypto.timingSafeEqual(digest(data?.password), digest(password))) {
          entry.count++;
          attempts.set(key, entry);
          fail(401, "Email yoki parol xato.");
        }
        attempts.delete(key);
        sessions.delete(token);
        const next = crypto.randomBytes(32).toString("hex");
        sessions.set(next, now + maxAge);
        return json(res, 200, { ok: true }, { "Set-Cookie": cookie(next, maxAge / 1000) });
      }
      if (method === "GET" && route === "/api/projects") return json(res,200,publicProjects());
      if (method === "GET" && route === "/api/partners") return json(res,200,publicPartners());
      if (method === "GET" && route === "/api/catalog") return json(res, 200, publicProducts());
      if (method === "GET" && route === "/content.js") {
        const data = { categoryIds: state.categoryIds, categories: state.categories, translations: state.translations, media: publicMedia(), links: state.links, hidden: state.hidden, offices: state.offices };
        return send(res, 200, "window.KC_CONTENT = " + JSON.stringify(data) + ";", { "Content-Type": types[".js"] });
      }
      if (method === "GET" && route.startsWith("/media/")) {
        const [, , kind, ...parts] = route.split("/");
        const key = parts.join("/");
        const isAdmin = Boolean(token && sessions.get(token) > Date.now());
        let cacheable = false;
        const value = kind === "product" ? state.products.find(p => p.id === key)?.image :
          kind === "site" && Object.hasOwn(state.media, key) ? state.media[key] : kind === "project" ? (() => { const [id,slot] = parts; const p = state.projects.find(project => project.id === id); if (!p || (!p.published && !isAdmin)) return null; return slot === "cover" ? p.cover : /^\d+$/.test(slot) ? p.photos[Number(slot)] : null; })() :
          kind === "partner" ? (() => { const p = state.partners.find(partner => partner.id === key); if (!p || (!p.published && !isAdmin)) return null; cacheable = p.published && url.searchParams.get("v") === p.logoVersion; return p.logo; })() : null;
        const match = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(value || "");
        if (!match) fail(404, "Rasm topilmadi.");
        // Hamkor logosi manzilida versiya (?v=) bor: logo almashsa manzil ham o'zgaradi, shuning uchun uzoq kesh xavfsiz.
        return send(res, 200, Buffer.from(match[2], "base64"), { "Content-Type": match[1], ...(cacheable ? { "Cache-Control": "public, max-age=31536000, immutable" } : {}) });
      }
      if (route.startsWith("/api/admin/")) {
        if (!(sessions.get(token) > Date.now())) fail(401, "Admin panelga kiring.");
        if (method === "GET" && route === "/api/admin/state") {
          return json(res, 200, { ...state, products: state.products.map(productForApi), projects:publicProjects(true), partners:publicPartners(true), media: publicMedia() });
        }
        if (method === "POST" && route === "/api/admin/logout") {
          sessions.delete(token);
          return json(res, 200, { ok: true }, { "Set-Cookie": cookie("", 0) });
        }
        if (method === "POST" && route === "/api/admin/product") {
          const data = await body(req);
          const result = await update(next => {
            const id = text(data.id, 64);
            const previous = next.products.find(p => p.id === id);
            if (id && !previous) fail(404, "Mahsulot topilmadi.");
            const product = {
              id: previous?.id || crypto.randomUUID(), name: text(data.name, 100),
              category: text(data.category, 60), description: text(data.description, 700),
              detail: text(data.detail, 120), price: text(data.price, 60),
              image: data.image ? image(data.image) : previous?.image,
              published: data.published === true
            };
            if (!product.name || !product.category || !product.description || !product.image) {
              fail(422, "Nom, toifa, tavsif va rasmni kiriting.");
            }
            if (!next.categories.includes(product.category)) {
              next.categories.push(product.category);
              Object.defineProperty(next.categoryIds,product.category,{value:crypto.randomUUID(),enumerable:true,configurable:true,writable:true});
            }
            if (previous) next.products[next.products.indexOf(previous)] = product;
            else next.products.unshift(product);
            return product.id;
          });
          return json(res, 200, { id: result });
        }
        if (method === "DELETE" && route.startsWith("/api/admin/product/")) {
          const id = route.split("/").at(-1);
          await update(next => {
            if (!next.products.some(p => p.id === id)) fail(404, "Mahsulot topilmadi.");
            next.products = next.products.filter(p => p.id !== id);
          });
          return json(res, 200, { ok: true });
        }
        if (method === "POST" && route === "/api/admin/content") {
          const data = await body(req);
          await update(next => {
            if (data.kind === "project" || data.kind === "delete-project") {
              saveProject(next,data,data.kind === "delete-project");
            } else if (data.kind === "partner" || data.kind === "delete-partner") {
              savePartner(next,data,data.kind === "delete-partner");
            } else if(data.kind === "offices") {
              saveOffices(next,data);
            } else if (data.kind === "category") {
 const old=text(data.old,60),name=text(data.name,60);
 if(old && !next.categories.includes(old)) fail(409,'Toifa o‘zgargan.');
 if((!old && !name)||(old!==name && next.categories.includes(name))) fail(422,'Toifa nomini tekshiring.');
 if(!name && next.products.some(p=>p.category===old)) fail(409,'Avval mahsulotlarni ko‘chiring.');
 if(!old) next.categories.push(name);
 else if(!name) { next.categories.splice(next.categories.indexOf(old),1); delete next.categoryIds[old]; }
 else {
  next.categories[next.categories.indexOf(old)]=name;
  Object.defineProperty(next.categoryIds,name,{value:next.categoryIds[old],enumerable:true,configurable:true,writable:true});
  if (old !== name) delete next.categoryIds[old];
  for(const p of next.products) if(p.category===old)p.category=name;
 }
} else if (data.kind === "translations" && ["uz", "ru", "tr", "en", "de"].includes(data.lang)) {
              next.translations[data.lang] = Object.fromEntries(Object.entries(data.values || {}).filter(([k, v]) =>
                /^[a-z][a-z0-9_.-]{0,80}$/i.test(k) && typeof v === "string"
              ).slice(0, 400).map(([k, v]) => [k, v.slice(0, 2000)]));
            } else if (data.kind === "media" && /^assets\/img\/[\w-]+\.(jpg|png|webp)$/.test(data.key)) {
              if (data.value) next.media[data.key] = image(data.value);
              else delete next.media[data.key];
            } else if (data.kind === "links") {
              next.links = Object.fromEntries(Object.entries(data.values || {}).filter(([k, v]) =>
                k.length <= 500 && typeof v === "string" && /^(https:\/\/|tel:\+?[\d ()-]+$|mailto:[^\s]+$)/i.test(v)
              ).slice(0, 100).map(([k, v]) => [k, v.slice(0, 1000)]));
            } else if (data.kind === "hidden") {
              next.hidden = (Array.isArray(data.values) ? data.values : []).filter(x =>
                ["hero", "about", "band", "directions", "catalog", "landscape", "geo", "production", "partners", "gallery", "offices", "contact"].includes(x));
            } else fail(422, "Sozlama yaroqsiz.");
          });
          return json(res, 200, { ok: true });
        }
      }
      if (method !== "GET" && method !== "HEAD") fail(404, "Manzil topilmadi.");
      const name = { "/": "index.html", "/index.html": "index.html", "/admin": "admin.html", "/admin/": "admin.html" }[route] ||
        (/^\/assets\/(?:[\w.-]+\/)*[\w.-]+$/.test(route) && !route.split("/").some(x => x === ".." || x === ".") ? route.slice(1) : null);
      if (!name || typeof name !== "string") fail(404, "Manzil topilmadi.");
      let content = await fs.readFile(path.join(root, name));
      if (name === "index.html" && method === "GET") content = renderPublishedProjects(content.toString("utf8"),publicProjects(),url.searchParams.get("lang"));
      send(res, 200, method === "HEAD" ? undefined : content, { "Content-Type": types[path.extname(name)] || "application/octet-stream" });
    } catch (error) {
      const status = error.status || (error.code === "ENOENT" ? 404 : 500);
      json(res, status, { error: status === 500 ? "Server xatosi." : error.message });
      if (status === 500) console.error(error);
    }
  });
  await new Promise((resolve, reject) => server.once("error", reject).listen(port, host, resolve));
  return server;
}

module.exports = { start };
if (require.main === module) start().then(server => console.log("KO‘CHATCHI http://" + server.address().address + ":" + server.address().port)).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
