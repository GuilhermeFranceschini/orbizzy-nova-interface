/* Orbizzy — nova interface. Vanilla JS, roteamento por hash, estado em localStorage. */
(() => {
"use strict";

const ALL = (window.OZ_PRODUTOS || []).map(p => ({ ...p, _q: norm([p.n, p.b, p.c, p.t].join(" ")) }));
const BY_ID = new Map(ALL.map(p => [p.id, p]));
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const main = $("#conteudo");

/* ——— ícones (os mesmos desenhados no Figma, frame "icones-categorias") ——— */
const IC = {
  celulares:'<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  audio:'<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
  relogios:'<circle cx="12" cy="12" r="5.5"/><path d="M12 9.5V12l1.5 1.5M9 6.8 9.6 2.5h4.8l.6 4.3M9 17.2l.6 4.3h4.8l.6-4.3"/>',
  tv:'<rect x="2.5" y="4.5" width="19" height="12.5" rx="2"/><path d="M8 20.5h8M12 17v3.5"/>',
  beleza:'<path d="M9 10.5h6V21H9z"/><path d="M10 10.5V6.5l4-3v7"/><path d="M9 14.5h6"/>',
  calcados:'<path d="M3 16.5V9.5l4 1.5 3.5-3 3 4.5 5.5 1.8a2.5 2.5 0 0 1 2 2.4v.8z"/><path d="M3 19.5h18"/>',
  eletro:'<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M5 9h14M8.5 5.8h1.5M8.5 12v3"/>',
  moda:'<path d="M9 3.5 12 6l3-2.5 5 3-2 4-2-1v11H8v-11l-2 1-2-4z"/>',
  casa:'<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5v10h13v-10"/><path d="M10 19.5v-5h4v5"/>',
  mercado:'<path d="M5 8.5h14l-1.2 11.5H6.2z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>',
  esportes:'<circle cx="12" cy="12" r="9"/><path d="m12 7 4 3-1.5 4.5h-5L8 10z"/><path d="M12 3v4M20.5 9.5 16 10M17.5 19l-3-4.5M6.5 19l3-4.5M3.5 9.5 8 10"/>',
  pet:'<circle cx="7" cy="9" r="1.8"/><circle cx="11" cy="5.8" r="1.8"/><circle cx="16" cy="7" r="1.8"/><circle cx="18.5" cy="11.5" r="1.6"/><path d="M8.5 18.5c0-3.5 2-6 4.5-6s4.5 2.3 3.5 5c-.6 1.6-2.4 1.5-4 1.3-1.7-.2-4 1.8-4-.3z"/>',
  ferramentas:'<path d="M14.5 6.5a4 4 0 0 0 5 5l-9 9a2.1 2.1 0 0 1-3-3z"/><path d="M14.5 6.5 17 4l3 3-2.5 2.5"/>',
  veiculos:'<path d="M3.5 16.5v-4l2-5h13l2 5v4z"/><path d="M3.5 12.5h17"/><circle cx="7.5" cy="16.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/>',
  saude:'<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.5 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/><path d="M9 12.5h6M12 9.5v6"/>',
  games:'<path d="M6.5 8h11a4 4 0 0 1 3.9 4.9l-.8 3.5a2.2 2.2 0 0 1-3.8 1L15 15.5H9l-1.8 1.9a2.2 2.2 0 0 1-3.8-1l-.8-3.5A4 4 0 0 1 6.5 8z"/><path d="M8 10.5v3M6.5 12h3"/><circle cx="16" cy="11" r=".6"/><circle cx="17.5" cy="13" r=".6"/>'
};
const icon = (k, size = 24) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><g stroke="currentColor" stroke-width="1.75" fill="none" stroke-linecap="round" stroke-linejoin="round">${IC[k] || IC.casa}</g></svg>`;

const DEPS = [
  ["celulares","Celulares e acessórios","celulares"],
  ["audio","Áudio e som","audio"],
  ["casa","Casa e móveis","casa"],
  ["beleza","Beleza e cuidado","beleza"],
  ["relogios","Relógios e joias","relogios"],
  ["tv","TV, vídeo e câmeras","tv"],
  ["calcados","Calçados","calcados"],
  ["moda","Moda","moda"],
  ["informatica","Informática e games","games"],
  ["eletro","Eletrodomésticos","eletro"],
  ["saude","Saúde e suplementos","saude"],
  ["veiculos","Veículos","veiculos"],
  ["pet","Pet shop","pet"],
  ["ferramentas","Ferramentas","ferramentas"]
].map(([id, label, ic]) => ({ id, label, ic, n: ALL.filter(p => p.d === id).length }));
const DEP = Object.fromEntries(DEPS.map(d => [d.id, d]));

/* ——— utilidades ——— */
function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
function esc(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c])); }
const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const money = v => BRL.format(v);
const nItens = n => `${n} ${n === 1 ? "item" : "itens"}`;
function priceHTML(p, cls = "") {
  const [int, cents] = p.p.toFixed(2).split(".");
  const intF = Number(int).toLocaleString("pt-BR");
  return `<p class="price ${cls}">${p.o ? `<s aria-label="Preço anterior">${money(p.o)}</s>` : ""}<b aria-label="${money(p.p)}">R$ ${intF}<sup>${cents}</sup></b></p>`;
}
const pct = p => p.o ? Math.round((1 - p.p / p.o) * 100) : 0;
const store = {
  get(k, d) { try { const v = localStorage.getItem("oz:" + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("oz:" + k, JSON.stringify(v)); } catch {} }
};
function parseHash() {
  const raw = location.hash.replace(/^#/, "") || "/";
  const [path, qs] = raw.split("?");
  return { parts: path.split("/").filter(Boolean).map(decodeURIComponent), q: new URLSearchParams(qs || "") };
}
function toast(html) {
  const t = $("#toast"); t.innerHTML = html; t.classList.add("show");
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 3200);
}
function setTitle(t) { document.title = t ? `${t} · Orbizzy` : "Orbizzy — compre por departamento"; }

/* ——— estado: carrinho, favoritos, histórico, conta, pedidos ——— */
let cart = store.get("cart", []);            // [{id, qty, color}]
let favs = new Set(store.get("favs", []));
let hist = store.get("hist", []);
let accounts = store.get("accounts", []);
let user = accounts.find(a => a.id === store.get("sess", null)) || null;
{ /* conta antiga (só nome e e-mail) vira conta nova, sem senha */
  const legacy = store.get("user", null);
  if (legacy?.email) {
    let acc = accounts.find(a => a.email === legacy.email.toLowerCase());
    if (!acc) { acc = { id: Date.now().toString(36), nome: legacy.nome || "Cliente", email: legacy.email.toLowerCase(), cel: "", nasc: "", cpf: "", avatar: "", interesses: [], notif: { ofertas: true, pedidos: true, whatsapp: false }, enderecos: [], salt: "", hash: "", criado: Date.now() }; accounts.push(acc); store.set("accounts", accounts); }
    user = acc; store.set("sess", acc.id);
  }
  if (legacy !== null) localStorage.removeItem("oz:user");
}
let orders = store.get("orders", []);
let cep = store.get("cep", "");
cart = cart.filter(l => BY_ID.has(l.id));

function saveCart() { store.set("cart", cart); paintCount(); }
function paintCount() {
  const n = cart.reduce((a, l) => a + l.qty, 0);
  for (const el of [$("#cartCount"), $("#cartCount2"), $("#cartCount3")]) { el.textContent = n > 99 ? "99+" : n; el.dataset.n = n; }
  $$(".hd__cart, .hd__cartm").forEach(c => c.setAttribute("aria-label", `Carrinho, ${n} ${n === 1 ? "item" : "itens"}`));
}
function addToCart(id, qty = 1, color = "") {
  const p = BY_ID.get(id); if (!p) return;
  const line = cart.find(l => l.id === id && l.color === color);
  const max = p.st || 99;
  if (line) line.qty = Math.min(max, line.qty + qty); else cart.push({ id, qty: Math.min(max, qty), color });
  saveCart();
  toast(`Adicionado ao carrinho <a href="#/carrinho">Ver carrinho</a>`);
}
function toggleFav(id, btn) {
  favs.has(id) ? favs.delete(id) : favs.add(id);
  store.set("favs", [...favs]);
  const on = favs.has(id);
  $$(`[data-fav="${CSS.escape(id)}"]`).forEach(b => { b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", on ? "Remover dos favoritos" : "Salvar nos favoritos"); });
  toast(on ? "Salvo nos favoritos" : "Removido dos favoritos");
}

/* ——— social: lojas, vídeos demonstrativos, pessoas ——— */
function hsh(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const isNix = p => /nix/i.test(p.sl);
const storeOf = p => isNix(p) ? "nix-gold" : "orbizzy";
const STORES = {
  orbizzy: { id: "orbizzy", nome: "Orbizzy", sub: "Loja oficial do marketplace", desc: "Produtos vendidos e entregues pela própria Orbizzy, em todos os departamentos." },
  "nix-gold": { id: "nix-gold", nome: "Nix Gold", sub: "Loja oficial parceira", desc: "Acessórios, áudio e utilidades da Nix Gold, vendidos dentro da Orbizzy." }
};
const storeLogo = (sid, size = 44) => sid === "nix-gold"
  ? `<img class="slogo" src="assets/nixgold-logo.jpg" alt="" width="${size}" height="${size}">`
  : `<span class="sym slogo" style="width:${size}px;height:${size}px"><img src="img/simbolo.svg?v=2" alt="" width="${size}" height="${size}"></span>`;
const VIDEOS = (() => {
  const out = [], seen = new Set();
  const add = p => { if (seen.has(p.id)) return; seen.add(p.id); out.push({ id: "v-" + p.id, pid: p.id, store: storeOf(p), title: p.n, img: p.i, dep: p.d, dur: 12 + hsh(p.id) % 40 }); };
  const top = arr => arr.filter(p => p.i).sort((a, b) => (b.s || 0) - (a.s || 0));
  for (const d of DEPS) top(ALL.filter(p => p.d === d.id)).slice(0, 2).forEach(add);
  top(ALL.filter(isNix)).slice(0, 6).forEach(add);
  return out;
})();
const VID = new Map(VIDEOS.map(v => [v.id, v]));
const PEOPLE = [
  ["p1", "Marina Alves", "marina.alves", "Montando a casa nova um cômodo por vez.", "#2f5d8a", ["casa", "eletro"]],
  ["p2", "Rafael Costa", "rafa.costa", "Fone bom e playlist longa.", "#2f7a55", ["audio", "informatica"]],
  ["p3", "Juliana Prado", "juprado", "Skincare, cabelo e tudo que cabe na nécessaire.", "#b8466b", ["beleza", "saude"]],
  ["p4", "Thiago Nunes", "thiago.n", "Troco de celular mais do que deveria.", "#202124", ["celulares", "informatica"]],
  ["p5", "Camila Rocha", "camilarocha", "Tênis confortável para o dia inteiro.", "#c0841a", ["calcados", "moda"]],
  ["p6", "Bruno Teixeira", "brunotx", "Garagem organizada, ferramenta no lugar.", "#5b6b2f", ["ferramentas", "veiculos"]],
  ["p7", "Larissa Melo", "lari.melo", "Relógios, pulseiras e presentes.", "#7a4fa0", ["relogios", "moda"]],
  ["p8", "Diego Ramos", "diegoramos", "Sala de cinema em casa, com pouco espaço.", "#8a3b2f", ["tv", "pet"]]
].map(([id, nome, handle, bio, cor, deps]) => ({
  id, nome, handle, bio, cor, deps, demo: true, avatar: "",
  curtidos: VIDEOS.filter(v => deps.includes(v.dep)).map(v => v.id),
  segue: Object.keys(STORES).filter(s => hsh(id + s) % 3 !== 0),
  seguindo: [], priv: { publico: true, curtidas: true, lojas: true }
}));
const PEOPLE_BY = new Map(PEOPLE.map(p => [p.id, p]));
PEOPLE.forEach(p => { if (!p.segue.length) p.segue.push("orbizzy"); p.seguindo = PEOPLE.filter(q => q !== p && hsh(p.id + q.id) % 3 === 0).map(q => q.id); });
const CAPAS = { y: ["Amarelo", "#fec639"], ink: ["Grafite", "#202124"], azul: ["Azul", "#2f5d8a"], verde: ["Verde", "#2f7a55"], rosa: ["Rosa", "#b8466b"], areia: ["Areia", "#d9c7a3"] };
const RE_HANDLE = /^[a-z0-9._]{3,20}$/;
function handleTaken(h, selfId) { return PEOPLE.some(p => p.handle === h) || accounts.some(a => a.id !== selfId && a.handle === h); }
function makeHandle(nome, id) {
  let base = norm(nome).replace(/[^a-z0-9]+/g, ".").replace(/^\.+|\.+$/g, "").slice(0, 16);
  if (base.length < 3) base = (base + ".oz").replace(/^\./, "");
  let h = base, i = 1; while (handleTaken(h, id)) h = base + (++i);
  return h;
}
function normAcc(a) {
  a.handle ||= makeHandle(a.nome, a.id); a.bio ??= ""; a.capa ||= "y";
  a.segue ||= []; a.curtidos ||= []; a.seguindo ||= [];
  a.priv ||= { publico: true, curtidas: true, lojas: true };
  return a;
}
accounts.forEach(normAcc); store.set("accounts", accounts);
const allPeople = () => [...PEOPLE, ...accounts];
const findPerson = k => allPeople().find(p => p.id === k || p.handle === k) || null;
/* perfis de exemplo seguem algumas contas locais, de forma fixa por par */
const follows = (p, id) => p.id !== id && (p.seguindo.includes(id) || (p.demo && !PEOPLE_BY.has(id) && hsh(p.id + id) % 8 < 3));
const followersOf = id => allPeople().filter(p => follows(p, id));
const followingOf = p => allPeople().filter(q => follows(p, q.id));
const storeFollowers = sid => allPeople().filter(p => p.segue.includes(sid)).length;
const likesOf = vid => allPeople().filter(p => p.curtidos.includes(vid)).length;
const plural = (n, s, pl) => `${n} ${n === 1 ? s : pl}`;
const capaColor = p => p.demo ? p.cor : (CAPAS[p.capa] || CAPAS.y)[1];
function pAv(p, cls = "") {
  const ini = (p.nome || "?").trim().split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase();
  const c = capaColor(p);
  const fg = ["#fec639", "#d9c7a3"].includes(c) ? "#202124" : "#fff";
  return `<span class="pav ${cls}" style="--c:${c};--f:${fg}" aria-hidden="true">${p.avatar ? `<img src="${esc(p.avatar)}" alt="">` : esc(ini)}</span>`;
}
function needLogin(msg) { toast(`${msg} <a href="#/conta/entrar">Entrar</a>`); }
function paintFollow(b, on, name) {
  b.setAttribute("aria-pressed", on);
  b.setAttribute("aria-label", `${on ? "Deixar de seguir" : "Seguir"} ${name}`);
  const t = b.querySelector("span"); if (t) t.textContent = on ? "Seguindo" : "Seguir";
}
function toggleFollowStore(sid) {
  const s = STORES[sid]; if (!s) return;
  if (!user) return needLogin(`Entre para seguir ${s.nome}.`);
  const on = !user.segue.includes(sid);
  user.segue = on ? [...user.segue, sid] : user.segue.filter(x => x !== sid); saveAcc();
  $$(`[data-follow-store="${sid}"]`).forEach(b => paintFollow(b, on, s.nome));
  $$(`[data-store-count="${sid}"]`).forEach(e => e.textContent = storeFollowers(sid));
  $$("[data-my-stores]").forEach(e => e.textContent = user.segue.length);
  toast(on ? `Você agora segue ${s.nome}` : `Você deixou de seguir ${s.nome}`);
}
function toggleLike(vid) {
  if (!VID.has(vid)) return;
  if (!user) return needLogin("Entre para curtir vídeos.");
  const on = !user.curtidos.includes(vid);
  user.curtidos = on ? [vid, ...user.curtidos] : user.curtidos.filter(x => x !== vid); saveAcc();
  $$(`[data-like="${CSS.escape(vid)}"]`).forEach(b => { b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", on ? "Descurtir vídeo" : "Curtir vídeo"); const n = b.querySelector(".like__n"); if (n) n.textContent = likesOf(vid); });
  $$("[data-my-likes]").forEach(e => e.textContent = user.curtidos.length);
  toast(on ? `Vídeo curtido <a href="#/conta/curtidos">Ver curtidos</a>` : "Curtida removida");
}
function toggleFollowPerson(id) {
  const p = findPerson(id); if (!p) return;
  if (!user) return needLogin(`Entre para seguir ${firstName(p.nome)}.`);
  if (p.id === user.id) return;
  const on = !user.seguindo.includes(id);
  user.seguindo = on ? [...user.seguindo, id] : user.seguindo.filter(x => x !== id); saveAcc();
  $$(`[data-follow-user="${CSS.escape(id)}"]`).forEach(b => paintFollow(b, on, p.nome));
  $$(`[data-fol-count="${CSS.escape(id)}"]`).forEach(e => e.textContent = followersOf(id).length);
  $$(`[data-ing-count="${CSS.escape(user.id)}"]`).forEach(e => e.textContent = followingOf(user).length);
  toast(on ? `Você agora segue ${esc(p.nome)}` : `Você deixou de seguir ${esc(p.nome)}`);
}
function followBtn(sid, cls = "") {
  const on = !!user?.segue.includes(sid), n = STORES[sid].nome;
  return `<button type="button" class="follow ${cls}" data-follow-store="${sid}" aria-pressed="${on}" aria-label="${on ? "Deixar de seguir" : "Seguir"} ${n}"><span>${on ? "Seguindo" : "Seguir"}</span></button>`;
}
function personFollowBtn(p, cls = "") {
  if (user?.id === p.id) return "";
  const on = !!user?.seguindo.includes(p.id);
  return `<button type="button" class="follow ${cls}" data-follow-user="${esc(p.id)}" aria-pressed="${on}" aria-label="${on ? "Deixar de seguir" : "Seguir"} ${esc(p.nome)}"><span>${on ? "Seguindo" : "Seguir"}</span></button>`;
}
const HEART = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 20.3l-1.3-1.2C5.6 14.5 2.5 11.7 2.5 8.2 2.5 5.4 4.7 3.3 7.4 3.3c1.8 0 3.5.9 4.6 2.2 1.1-1.3 2.8-2.2 4.6-2.2 2.7 0 4.9 2.1 4.9 4.9 0 3.5-3.1 6.3-8.2 10.9z"/></svg>`;
function likeBtn(v, cls = "") {
  const on = !!user?.curtidos.includes(v.id);
  return `<button type="button" class="like ${cls}" data-like="${esc(v.id)}" aria-pressed="${on}" aria-label="${on ? "Descurtir vídeo" : "Curtir vídeo"}">${HEART}<span class="like__n">${likesOf(v.id)}</span></button>`;
}
const vdur = s => `0:${String(s).padStart(2, "0")}`;
function vidTile(v) {
  return `<article class="vid"><a class="vid__media" href="#/video/${esc(v.id)}" aria-label="Assistir prévia: ${esc(v.title)}"><img src="${esc(v.img)}" alt="" loading="lazy"><span class="vid__tag">Demonstrativo</span><span class="vid__dur">${vdur(v.dur)}</span><span class="vid__play" aria-hidden="true"></span></a>
  <div class="vid__ft"><a class="vid__store" href="#/loja/${v.store}">${STORES[v.store].nome}</a><p class="vid__t">${esc(v.title)}</p>${likeBtn(v)}</div></article>`;
}
function personRow(p) {
  return `<li class="person"><a href="#/u/${esc(p.handle)}">${pAv(p)}<span><b>${esc(p.nome)}</b><small>@${esc(p.handle)}${p.demo ? " · perfil de exemplo" : ""}</small></span></a>${personFollowBtn(p, "follow--sm")}</li>`;
}
function storeRow(sid) {
  const s = STORES[sid];
  return `<li class="srow">${storeLogo(sid, 48)}<div><a href="#/loja/${sid}"><b>${s.nome}</b></a><small>${s.sub} · <span data-store-count="${sid}">${storeFollowers(sid)}</span> seguidores</small></div>${followBtn(sid, "follow--sm")}</li>`;
}
const emptyBox = (t, s, act = "") => `<div class="empty empty--sm"><img src="img/vazio-busca.svg" alt=""><h2>${t}</h2><p>${s}</p>${act}</div>`;
function cartTotals() {
  const sub = cart.reduce((a, l) => a + BY_ID.get(l.id).p * l.qty, 0);
  const ship = !cart.length ? 0 : sub >= 99 ? 0 : 19.9;   // regra de demonstração
  return { sub, ship, tot: sub + ship };
}
function eta() {
  if (!cep) return null;
  const r = Number(cep[0]);
  const base = r <= 3 ? 3 : r <= 5 ? 5 : 7;  // estimativa por região do CEP — demonstrativa
  return `${base} a ${base + 3} dias úteis`;
}

/* ——— card ——— */
function card(p) {
  const off = pct(p);
  const on = favs.has(p.id);
  return `<article class="card">
    ${off >= 5 ? `<span class="off" aria-label="${off}% de desconto">-${off}%</span>` : ""}
    <button class="card__fav" data-fav="${esc(p.id)}" aria-pressed="${on}" aria-label="${on ? "Remover dos favoritos" : "Salvar nos favoritos"}"><svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.5 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/></svg></button>
    <div class="card__img"><img src="${esc(p.i)}" alt="" loading="lazy" decoding="async" onerror="this.closest('.card__img').classList.add('sk');this.remove()"></div>
    ${p.b ? `<span class="card__b">${esc(p.b)}</span>` : ""}
    <h3 class="card__n"><a href="#/p/${encodeURIComponent(p.id)}">${esc(p.n)}</a></h3>
    ${priceHTML(p)}
    ${p.s > 0 ? `<span class="card__meta">${p.s} ${p.s === 1 ? "vendido" : "vendidos"}</span>` : ""}
  </article>`;
}

/* ——— trilho de departamentos ——— */
function paintRail(active) {
  $("#railList").innerHTML = DEPS.map(d =>
    `<li><a href="#/c/${d.id}" ${d.id === active ? 'aria-current="page"' : ""}><span class="ic">${icon(d.ic)}</span>${esc(d.label)}<span class="n">${d.n}</span></a></li>`
  ).join("");
  $("#qScope").innerHTML = `<option value="">Tudo</option>` + DEPS.map(d => `<option value="${d.id}">${esc(d.label)}</option>`).join("");
  $("#catList").innerHTML = DEPS.map(d => `<li><a href="#/c/${d.id}" ${d.id === active ? 'aria-current="page"' : ""}>${esc(d.label)}</a></li>`).join("");
}
/* menu "Categorias" do cabeçalho: abre no clique, fecha com Esc, clique fora ou ao escolher */
const catBtn = $("#catBtn"), catMenu = $("#catMenu");
function openCats(on) { catMenu.hidden = !on; catBtn.setAttribute("aria-expanded", on); if (on) $("a", catMenu)?.focus({ preventScroll: true }); }
catBtn.onclick = () => openCats(catMenu.hidden);
catMenu.addEventListener("click", e => { if (e.target.closest("a")) openCats(false); });
catMenu.addEventListener("keydown", e => { if (e.key === "Escape") { openCats(false); catBtn.focus(); } });
document.addEventListener("click", e => { if (!catMenu.hidden && !e.target.closest(".cats")) openCats(false); });
const rail = $("#rail"), scrim = $("#scrim");
function openRail(on) {
  rail.classList.toggle("open", on); scrim.hidden = !on;
  $("#openRail").setAttribute("aria-expanded", on);
  if (on) $("a", rail)?.focus({ preventScroll: true });
}
$("#openRail").onclick = () => openRail(true);
$("#tabDeps").onclick = () => openRail(true);
$("#closeRail").onclick = () => openRail(false);
scrim.onclick = () => { openRail(false); closeFilters(); };
rail.addEventListener("click", e => { if (e.target.closest("a")) openRail(false); });

/* ——— busca: barra de comando com sugestões ——— */
function search(q, dep) {
  const terms = norm(q).split(/\s+/).filter(Boolean);
  let list = dep ? ALL.filter(p => p.d === dep) : ALL;
  if (!terms.length) return list;
  const out = [];
  for (const p of list) {
    let score = 0, ok = true;
    const name = norm(p.n);
    for (const t of terms) {
      if (!p._q.includes(t)) { ok = false; break; }
      score += name.includes(t) ? 3 : 1;
      if (name.startsWith(t)) score += 2;
    }
    if (ok) out.push([score, p]);
  }
  return out.sort((a, b) => b[0] - a[0]).map(x => x[1]);
}
const qIn = $("#q"), sugg = $("#sugg");
let sIdx = -1;
function hideSugg() { sugg.hidden = true; qIn.setAttribute("aria-expanded", "false"); sIdx = -1; }
qIn.addEventListener("input", () => {
  const v = qIn.value.trim();
  if (v.length < 2) return hideSugg();
  const res = search(v, $("#qScope").value).slice(0, 6);
  const t = norm(v).split(/\s+/)[0];
  sugg.innerHTML = (res.length ? res.map((p, i) => {
    const n = esc(p.n); const k = norm(p.n).indexOf(t);
    const hl = k >= 0 ? esc(p.n.slice(0, k)) + "<mark>" + esc(p.n.slice(k, k + t.length)) + "</mark>" + esc(p.n.slice(k + t.length)) : n;
    return `<li role="option" id="sg${i}" data-go="#/p/${encodeURIComponent(p.id)}"><img src="${esc(p.i)}" alt=""><span class="s-n">${hl}</span><span class="s-p">${money(p.p)}</span></li>`;
  }).join("") : `<li class="s-all" role="option" aria-disabled="true">Nada encontrado para “${esc(v)}”</li>`)
    + (res.length ? `<li role="option" class="s-all" id="sgAll" data-go="${searchHref(v)}">Ver todos os resultados para “${esc(v)}”</li>` : "");
  sugg.hidden = false; qIn.setAttribute("aria-expanded", "true"); sIdx = -1;
});
function searchHref(v) { const dep = $("#qScope").value; return `#/busca?q=${encodeURIComponent(v)}${dep ? "&dep=" + dep : ""}`; }
qIn.addEventListener("keydown", e => {
  const items = $$("li[data-go]", sugg);
  if (sugg.hidden || !items.length) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    sIdx = (sIdx + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    items.forEach((li, i) => li.setAttribute("aria-selected", i === sIdx));
    qIn.setAttribute("aria-activedescendant", items[sIdx].id);
  } else if (e.key === "Enter" && sIdx >= 0) {
    e.preventDefault(); location.hash = items[sIdx].dataset.go; hideSugg(); qIn.blur();
  } else if (e.key === "Escape") hideSugg();
});
sugg.addEventListener("mousedown", e => { const li = e.target.closest("[data-go]"); if (li) { e.preventDefault(); location.hash = li.dataset.go; hideSugg(); qIn.blur(); } });
qIn.addEventListener("blur", () => setTimeout(hideSugg, 120));
$("#cmd").addEventListener("submit", e => { e.preventDefault(); const v = qIn.value.trim(); if (!v) return qIn.focus(); hideSugg(); location.hash = searchHref(v); });
document.addEventListener("keydown", e => {
  if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); qIn.focus(); }
  if (e.key === "Escape") { openRail(false); closeFilters(); }
});
$("#tabSearch").onclick = () => { window.scrollTo({ top: 0 }); qIn.focus(); };

/* ——— CEP ——— */
const cepDlg = $("#cepDlg"), cepIn = $("#cepInput"), cepMsg = $("#cepMsg");
function paintCep() { const f = cep ? `${cep.slice(0, 5)}-${cep.slice(5)}` : ""; $("#cepLabel").textContent = cep ? `CEP ${f}` : "Informe seu CEP"; $("#cepLabel2").textContent = f || "00000-000"; $("#cepLabel2").classList.toggle("is-set", !!cep); }
function openCep() { cepIn.value = cep ? `${cep.slice(0, 5)}-${cep.slice(5)}` : ""; cepMsg.textContent = ""; cepMsg.className = "fld__msg"; cepIn.removeAttribute("aria-invalid"); cepDlg.showModal(); cepIn.focus(); }
$("#cepBtn").onclick = openCep;
$("#cepBtn2").onclick = openCep;
$("#cepCancel").onclick = () => cepDlg.close();
cepIn.addEventListener("input", () => { let d = cepIn.value.replace(/\D/g, "").slice(0, 8); cepIn.value = d.length > 5 ? d.slice(0, 5) + "-" + d.slice(5) : d; });
$("#cepForm").addEventListener("submit", e => {
  e.preventDefault();
  const d = cepIn.value.replace(/\D/g, "");
  if (d.length !== 8 || /^0{8}$/.test(d)) { cepIn.setAttribute("aria-invalid", "true"); cepMsg.className = "fld__msg err"; cepMsg.textContent = "Digite os 8 números do CEP."; cepIn.focus(); return; }
  cep = d; store.set("cep", cep); paintCep(); cepDlg.close(); toast("CEP salvo. Prazos atualizados."); route();
});

/* ——— cookies ——— */
if (!store.get("cookie", null)) $("#cookie").hidden = false;
$("#ckYes").onclick = () => { store.set("cookie", "all"); $("#cookie").hidden = true; };
$("#ckNo").onclick = () => { store.set("cookie", "essential"); $("#cookie").hidden = true; };
$("#ckPrefs").onclick = () => { $("#cookie").hidden = false; $("#ckNo").focus(); };

/* ——— rodapé: "Mais informações" ——— */
$("#ftMore").onclick = () => {
  const on = $("#ftMega").hidden; $("#ftMega").hidden = !on;
  $("#ftMore").setAttribute("aria-expanded", on);
};
/* busca por imagem ainda não existe: avisa em vez de fingir */
$("#camBtn").onclick = () => toast("Busca por imagem chega em breve. Por enquanto, digite o que procura.");

/* ——— cliques delegados ——— */
document.addEventListener("click", e => {
  const fs_ = e.target.closest("[data-follow-store]"); if (fs_) { e.preventDefault(); toggleFollowStore(fs_.dataset.followStore); return; }
  const fu = e.target.closest("[data-follow-user]"); if (fu) { e.preventDefault(); toggleFollowPerson(fu.dataset.followUser); return; }
  const lk = e.target.closest("[data-like]"); if (lk) { e.preventDefault(); toggleLike(lk.dataset.like); return; }
  const f = e.target.closest("[data-fav]"); if (f) { e.preventDefault(); toggleFav(f.dataset.fav, f); return; }
  const a = e.target.closest("[data-add]"); if (a) { e.preventDefault(); addToCart(a.dataset.add); return; }
  const c = e.target.closest("[data-cep]"); if (c) { e.preventDefault(); openCep(); }
});

/* ═══════════ PÁGINAS ═══════════ */

function home() {
  setTitle("");
  const deals = ALL.filter(p => pct(p) >= 10).sort((a, b) => pct(b) - pct(a)).slice(0, 12);
  const best = ALL.filter(p => p.s > 0).sort((a, b) => b.s - a.s).slice(0, 12);
  const audio = ALL.filter(p => p.d === "audio").slice(0, 12);
  const casa = ALL.filter(p => p.d === "casa").slice(0, 12);
  const seen = hist.map(id => BY_ID.get(id)).filter(Boolean).slice(0, 12);
  const nix = ALL.filter(p => /nix/i.test(p.sl)).length;
  const shelf = (title, sub, list, href) => list.length ? `
    <section class="sec" aria-labelledby="h-${title.replace(/\W/g, "")}">
      <div class="sec__hd"><div><h2 id="h-${title.replace(/\W/g, "")}">${title}</h2>${sub ? `<p>${sub}</p>` : ""}</div>${href ? `<a class="more" href="${href}">Ver tudo</a>` : ""}</div>
      <div class="shelf">${list.map(card).join("")}</div>
    </section>` : "";

  main.innerHTML = `
  <h1 class="sr">Orbizzy</h1>
  <section class="vit" aria-label="Destaques">
    <a class="tile tile--big" href="#/c/celulares">
      <img src="img/hero-tech.webp" alt="" fetchpriority="high">
      <div class="tile__txt">
        <span class="kick">Celulares, áudio e relógios</span>
        <h2 style="font-size:clamp(28px,3.2vw,44px);font-weight:900;letter-spacing:-.035em">Tecnologia que cabe no bolso.</h2>
        <p class="muted" style="margin:0">${DEP.celulares.n + DEP.audio.n + DEP.relogios.n} produtos de tecnologia em um só lugar.</p>
        <span class="pill">Explorar celulares</span>
      </div>
    </a>
    <div class="vit__side">
      <a class="tile tile--shade" href="#/c/casa"><img src="img/hero-casa.webp" alt="" loading="lazy"><div class="tile__txt"><span class="kick">Casa e móveis</span><h2>Monte o seu canto</h2><span class="pill">Ver casa</span></div></a>
      <a class="tile tile--shade" href="#/supermercado"><img src="img/hero-mercado.webp" alt="" loading="lazy"><div class="tile__txt"><span class="kick">Em breve</span><h2>Supermercado Orbizzy</h2><span class="pill">Saiba mais</span></div></a>
    </div>
  </section>

  <nav class="chips" aria-label="Departamentos">
    ${DEPS.map(d => `<a class="chip" href="#/c/${d.id}"><span class="ic">${icon(d.ic)}</span>${esc(d.label)}</a>`).join("")}
  </nav>

  ${user && forYou().length ? shelf(`Para você, ${esc(firstName())}`, "Dos departamentos que você escolheu no seu perfil.", forYou(), "#/conta/preferencias") : ""}
  ${seen.length ? shelf("Vistos por você", "Continue de onde parou.", seen, "#/conta/historico") : ""}
  ${shelf("Preço abaixo do anterior", "Produtos com o preço atual menor que o preço de referência do vendedor.", deals, "#/ofertas")}
  ${shelf("Mais vendidos", "", best, "#/c/celulares?ordem=vendidos")}

  <section class="sec" aria-labelledby="h-lojas">
    <div class="sec__hd"><div><h2 id="h-lojas">Lojas na Orbizzy</h2></div></div>
    <div class="stores">
      <div class="store"><a class="store__lnk" href="#/loja/orbizzy"><span class="sym"><img src="img/simbolo.svg?v=2" alt=""></span><div><h3>Orbizzy</h3><p>${ALL.length - nix} produtos · <span data-store-count="orbizzy">${storeFollowers("orbizzy")}</span> seguidores</p></div></a>${followBtn("orbizzy")}</div>
      <div class="store"><a class="store__lnk" href="#/loja/nix-gold"><img src="assets/nixgold-logo.jpg" alt=""><div><h3>Nix Gold</h3><p>${nix} produtos · <span data-store-count="nix-gold">${storeFollowers("nix-gold")}</span> seguidores</p></div></a>${followBtn("nix-gold")}</div>
    </div>
  </section>

  <section class="sec" aria-labelledby="h-vids">
    <div class="sec__hd"><div><h2 id="h-vids">Vídeos dos produtos</h2><p>Prévias demonstrativas montadas com as fotos de cada anúncio. Curta para guardar no seu perfil.</p></div><a class="more" href="#/videos">Ver todos</a></div>
    <div class="vgrid vgrid--row">${VIDEOS.slice(0, 6).map(vidTile).join("")}</div>
  </section>

  ${shelf("Para ouvir", "Fones, caixas de som e acessórios.", audio, "#/c/audio")}
  ${shelf("Para a casa", "", casa, "#/c/casa")}

  <section class="sec band" aria-labelledby="h-app">
    <div>
      <h2 id="h-app">Leve a Orbizzy <span>no celular.</span></h2>
      <p>O aplicativo está a caminho. Por enquanto, adicione este site à tela inicial do seu celular para abrir com um toque.</p>
      <p style="margin-top:18px"><a class="pill pill--y" href="#/app">Como adicionar</a></p>
    </div>
    <img src="img/app-promo.webp" alt="" loading="lazy">
  </section>`;
}

/* listagem: departamento, busca, ofertas, loja */
let shown = 24;
function listing({ title, crumbs, base, q, scopeDep, head = "" }) {
  const P = parseHash().q;
  const sort = P.get("ordem") || (q ? "relevancia" : "vendidos");
  const brands = P.getAll("marca");
  const min = Number(P.get("min")) || 0, max = Number(P.get("max")) || 0;
  const onlyOff = P.get("desc") === "1";
  const depF = P.get("dep") || "";

  let list = base;
  if (depF) list = list.filter(p => p.d === depF);
  const brandPool = list;
  if (brands.length) list = list.filter(p => brands.includes(p.b));
  if (min) list = list.filter(p => p.p >= min);
  if (max) list = list.filter(p => p.p <= max);
  if (onlyOff) list = list.filter(p => pct(p) >= 5);
  const S = {
    relevancia: null,
    vendidos: (a, b) => b.s - a.s,
    menor: (a, b) => a.p - b.p,
    maior: (a, b) => b.p - a.p,
    desconto: (a, b) => pct(b) - pct(a)
  };
  if (S[sort]) list = [...list].sort(S[sort]);

  const bc = {}; brandPool.forEach(p => { if (p.b) bc[p.b] = (bc[p.b] || 0) + 1; });
  const topBrands = Object.entries(bc).sort((a, b) => b[1] - a[1]).slice(0, 10);
  brands.forEach(b => { if (!topBrands.find(x => x[0] === b)) topBrands.push([b, bc[b] || 0]); });
  const depCounts = scopeDep ? DEPS.map(d => [d, base.filter(p => p.d === d.id).length]).filter(x => x[1]) : [];

  const chipsActive = [
    ...brands.map(b => [`marca`, b, b]),
    ...(min ? [["min", min, `a partir de ${money(min)}`]] : []),
    ...(max ? [["max", max, `até ${money(max)}`]] : []),
    ...(onlyOff ? [["desc", "1", "com desconto"]] : []),
    ...(depF ? [["dep", depF, DEP[depF]?.label]] : [])
  ];

  main.innerHTML = `
  <nav class="crumbs" aria-label="Você está em"><a href="#/">Início</a>${crumbs.map(c => `<span aria-hidden="true">/</span>${c}`).join("")}</nav>
  ${head}
  <div class="lst__hd">
    <div><h1>${title}</h1><p class="count" role="status">${list.length} ${list.length === 1 ? "produto" : "produtos"}</p></div>
    <div class="tools">
      <button class="btn btn--ghost btn--sm btnflt" id="openFlt" aria-controls="flt">Filtrar${chipsActive.length ? ` (${chipsActive.length})` : ""}</button>
      <label class="sr" for="ordem">Ordenar por</label>
      <select class="sel" id="ordem">
        ${q ? `<option value="relevancia">Mais relevantes</option>` : ""}
        <option value="vendidos">Mais vendidos</option>
        <option value="menor">Menor preço</option>
        <option value="maior">Maior preço</option>
        <option value="desconto">Maior desconto</option>
      </select>
    </div>
  </div>
  ${chipsActive.length ? `<div class="active" aria-label="Filtros ativos">${chipsActive.map(([k, v, l]) => `<button data-rm="${k}" data-v="${esc(v)}" aria-label="Remover filtro ${esc(l)}">${esc(l)}</button>`).join("")}<button class="linkbtn" data-rm="all" style="background:none;color:var(--ink);padding:5px 4px">Limpar tudo</button></div>` : ""}
  <div class="lst">
    <form class="flt" id="flt" aria-label="Filtros">
      <div class="flt__x"><b>Filtros</b><button type="button" class="rail__close" style="display:block" id="closeFlt" aria-label="Fechar filtros">×</button></div>
      ${depCounts.length > 1 ? `<fieldset><legend>Departamento</legend>
        <label class="ck"><input type="radio" name="dep" value="" ${!depF ? "checked" : ""}> Todos</label>
        ${depCounts.map(([d, n]) => `<label class="ck"><input type="radio" name="dep" value="${d.id}" ${depF === d.id ? "checked" : ""}> ${esc(d.label)}<span class="n">${n}</span></label>`).join("")}
      </fieldset>` : ""}
      ${topBrands.length ? `<fieldset><legend>Marca</legend>${topBrands.map(([b, n]) => `<label class="ck"><input type="checkbox" name="marca" value="${esc(b)}" ${brands.includes(b) ? "checked" : ""}> ${esc(b)}<span class="n">${n}</span></label>`).join("")}</fieldset>` : ""}
      <fieldset><legend>Preço</legend>
        <div class="range"><label class="sr" for="fmin">Preço mínimo</label><input id="fmin" name="min" type="number" min="0" inputmode="numeric" placeholder="Mín." value="${min || ""}"><label class="sr" for="fmax">Preço máximo</label><input id="fmax" name="max" type="number" min="0" inputmode="numeric" placeholder="Máx." value="${max || ""}"></div>
        <p class="fld__msg err" id="rangeMsg"></p>
      </fieldset>
      <fieldset><legend>Ofertas</legend><label class="ck"><input type="checkbox" name="desc" value="1" ${onlyOff ? "checked" : ""}> Só com desconto</label></fieldset>
      <button class="btn btn--ink btn--block" type="submit">Aplicar</button>
    </form>
    <div>
      ${list.length ? `<div class="grid" id="grid">${list.slice(0, shown).map(card).join("")}</div>
        ${list.length > shown ? `<div class="loadmore"><button class="btn btn--ghost" id="more">Mostrar mais produtos</button><span>Mostrando ${Math.min(shown, list.length)} de ${list.length}</span></div>` : ""}`
      : `<div class="empty"><img src="img/vazio-busca.svg" alt=""><h2>Nenhum produto com esses filtros</h2><p>${q ? `Não achamos nada para “${esc(q)}”. Confira a grafia ou use um termo mais curto.` : "Tente remover algum filtro ou ampliar a faixa de preço."}</p>${chipsActive.length ? `<button class="btn btn--ink" data-rm="all">Limpar filtros</button>` : `<a class="btn btn--ink" href="#/">Voltar ao início</a>`}</div>`}
    </div>
  </div>`;

  $("#ordem").value = sort;
  const go = mut => { const p = parseHash(); const n = new URLSearchParams(p.q); mut(n); shown = 24; location.hash = "#/" + p.parts.map(encodeURIComponent).join("/") + (n.toString() ? "?" + n : ""); };
  $("#ordem").onchange = e => go(n => n.set("ordem", e.target.value));
  $("#more") && ($("#more").onclick = () => { shown += 24; const y = scrollY; listing({ title, crumbs, base, q, scopeDep, head }); scrollTo(0, y); $("#grid .card:nth-child(" + (shown - 23) + ") a")?.focus({ preventScroll: true }); });
  $$("[data-rm]").forEach(b => b.onclick = () => go(n => {
    if (b.dataset.rm === "all") { ["marca", "min", "max", "desc", "dep"].forEach(k => n.delete(k)); return; }
    if (b.dataset.rm === "marca") { const rest = n.getAll("marca").filter(x => x !== b.dataset.v); n.delete("marca"); rest.forEach(x => n.append("marca", x)); }
    else n.delete(b.dataset.rm);
  }));
  const flt = $("#flt");
  flt.addEventListener("submit", e => {
    e.preventDefault();
    const fd = new FormData(flt);
    const mn = Number(fd.get("min")) || 0, mx = Number(fd.get("max")) || 0;
    if (mn && mx && mn > mx) { $("#rangeMsg").textContent = "O mínimo precisa ser menor que o máximo."; $("#fmin").setAttribute("aria-invalid", "true"); $("#fmin").focus(); return; }
    closeFilters();
    go(n => {
      ["marca", "min", "max", "desc", "dep"].forEach(k => n.delete(k));
      fd.getAll("marca").forEach(b => n.append("marca", b));
      if (mn) n.set("min", mn); if (mx) n.set("max", mx);
      if (fd.get("desc")) n.set("desc", "1");
      if (fd.get("dep")) n.set("dep", fd.get("dep"));
    });
  });
  // no desktop os checkboxes aplicam na hora; no celular, só ao tocar em "Aplicar"
  flt.addEventListener("change", e => { if (matchMedia("(min-width:1181px)").matches && e.target.type !== "number") flt.requestSubmit(); });
  $("#openFlt").onclick = () => { flt.classList.add("open"); scrim.hidden = false; $("input", flt)?.focus({ preventScroll: true }); };
  $("#closeFlt").onclick = closeFilters;
}
function closeFilters() { const f = $("#flt"); if (f && f.classList.contains("open")) { f.classList.remove("open"); if (!rail.classList.contains("open")) scrim.hidden = true; $("#openFlt")?.focus(); } }

/* produto */
function product(id) {
  const p = BY_ID.get(id);
  if (!p) return notFound("Produto não encontrado", "Ele pode ter saído do catálogo.");
  setTitle(p.n);
  hist = [id, ...hist.filter(x => x !== id)].slice(0, 30); store.set("hist", hist);
  const imgs = [p.i, ...p.g];
  const off = pct(p);
  const d = DEP[p.d];
  const nix = /nix/i.test(p.sl);
  const rel = ALL.filter(x => x.d === p.d && x.id !== p.id).sort((a, b) => Math.abs(a.p - p.p) - Math.abs(b.p - p.p)).slice(0, 12);
  const maxQ = Math.max(1, Math.min(p.st || 10, 10));
  let qty = 1, color = p.cl[0] || "";
  const specs = Object.entries(p.sp);

  main.innerHTML = `
  <nav class="crumbs" aria-label="Você está em"><a href="#/">Início</a><span aria-hidden="true">/</span><a href="#/c/${d.id}">${esc(d.label)}</a><span aria-hidden="true">/</span><span>${esc(p.c)}</span></nav>
  <div class="pdp">
    <div class="gal">
      ${imgs.length > 1 ? `<div class="gal__th" role="group" aria-label="Fotos">${imgs.map((src, i) => `<button data-i="${i}" aria-pressed="${i === 0}" aria-label="Foto ${i + 1} de ${imgs.length}"><img src="${esc(src)}" alt=""></button>`).join("")}</div>` : "<div></div>"}
      <div class="gal__main">${off >= 5 ? `<span class="off off--lg" style="position:absolute" aria-label="${off}% de desconto">-${off}%</span>` : ""}<img id="mainImg" src="${esc(p.i)}" alt="${esc(p.n)}"></div>
    </div>
    <div>
      <section class="buy" aria-labelledby="pname">
        ${p.b ? `<p class="buy__b">${esc(p.b)}</p>` : ""}
        <h1 id="pname">${esc(p.n)}</h1>
        <p class="cond">${esc(p.cd)}${p.s > 0 ? ` · ${p.s} ${p.s === 1 ? "vendido" : "vendidos"}` : ""}</p>
        ${priceHTML(p)}
        ${off >= 5 ? `<p class="cond" style="margin-top:0">Economia de ${money(p.o - p.p)} em relação ao preço anterior</p>` : ""}
        ${p.cl.length > 1 ? `<div class="opts"><p id="corLbl">Cor: <span id="corV">${esc(color)}</span></p><div class="swatches" role="group" aria-labelledby="corLbl">${p.cl.map((c, i) => `<button data-c="${esc(c)}" aria-pressed="${i === 0}">${esc(c)}</button>`).join("")}</div></div>` : p.cl.length ? `<p class="cond">Cor: ${esc(color)}</p>` : ""}
        <div class="buy__row">
          <div class="qty" role="group" aria-label="Quantidade"><button id="qMinus" aria-label="Diminuir quantidade" disabled>−</button><output id="qVal" aria-live="polite">1</output><button id="qPlus" aria-label="Aumentar quantidade" ${maxQ <= 1 ? "disabled" : ""}>+</button></div>
          ${p.st ? `<span class="buy__stock">${p.st > 50 ? "Em estoque" : `${p.st} disponíveis`}</span>` : ""}
        </div>
        <div class="buy__ctas">
          <button class="btn btn--y" id="buyNow">Comprar agora</button>
          <button class="btn btn--ghost" id="addCart">Adicionar ao carrinho</button>
          <button class="btn btn--ghost btn--sm" data-fav="${esc(p.id)}" aria-pressed="${favs.has(p.id)}" aria-label="${favs.has(p.id) ? "Remover dos favoritos" : "Salvar nos favoritos"}">♡ Favoritar</button>
        </div>
        <div class="ship">
          <div class="ship__line">${icon("veiculos", 20)}<div>${cep ? `<b>Chega em ${eta()}</b> no CEP ${cep.slice(0, 5)}-${cep.slice(5)}. <button class="link" data-cep>Alterar</button><br><span class="muted">Prazo estimado. Frete grátis acima de R$ 99 nesta versão de demonstração.</span>` : `<button class="link" data-cep>Informe seu CEP</button> para ver o prazo de entrega.`}</div></div>
        </div>
        <div class="seller">${nix ? `<img src="assets/nixgold-logo.jpg" alt="">` : `<span class="sym"><img src="img/simbolo.svg?v=2" alt="" width="44" height="44"></span>`}<p>Vendido por <b>${nix ? "Nix Gold · loja oficial" : "Orbizzy"}</b><a href="#/loja/${nix ? "nix-gold" : "orbizzy"}">Ver outros produtos</a></p>${followBtn(nix ? "nix-gold" : "orbizzy", "follow--sm")}</div>
      </section>
      ${specs.length ? `<section class="specs" aria-labelledby="h-specs"><h2 id="h-specs">Ficha técnica</h2><table><tbody>${specs.map(([k, v]) => `<tr><th scope="row">${esc(k.replace(/_/g, " "))}</th><td>${esc(v)}</td></tr>`).join("")}</tbody></table></section>` : ""}
    </div>
  </div>
  ${rel.length ? `<section class="sec"><div class="sec__hd"><div><h2>Na mesma faixa de preço</h2><p>Outros produtos de ${esc(d.label.toLowerCase())}.</p></div><a class="more" href="#/c/${d.id}">Ver tudo</a></div><div class="shelf">${rel.map(card).join("")}</div></section>` : ""}`;

  $$(".gal__th button").forEach(b => b.onclick = () => {
    $("#mainImg").src = imgs[b.dataset.i];
    $$(".gal__th button").forEach(x => x.setAttribute("aria-pressed", x === b));
  });
  $$(".swatches button").forEach(b => b.onclick = () => {
    color = b.dataset.c; $("#corV").textContent = color;
    $$(".swatches button").forEach(x => x.setAttribute("aria-pressed", x === b));
  });
  const paintQ = () => { $("#qVal").textContent = qty; $("#qMinus").disabled = qty <= 1; $("#qPlus").disabled = qty >= maxQ; };
  $("#qMinus").onclick = () => { qty = Math.max(1, qty - 1); paintQ(); };
  $("#qPlus").onclick = () => { qty = Math.min(maxQ, qty + 1); paintQ(); };
  $("#addCart").onclick = () => addToCart(p.id, qty, color);
  $("#buyNow").onclick = () => { addToCart(p.id, qty, color); location.hash = "#/carrinho"; };
}

/* carrinho */
function cartPage() {
  setTitle("Carrinho");
  if (!cart.length) {
    main.innerHTML = `<div class="empty"><img src="img/vazio-carrinho.svg" alt=""><h1 style="font-size:24px">Seu carrinho está vazio</h1><p>Os produtos que você adicionar aparecem aqui e ficam salvos neste navegador.</p><a class="btn btn--ink" href="#/">Começar a comprar</a></div>`;
    return;
  }
  const t = cartTotals();
  main.innerHTML = `
  <div class="lst__hd"><div><h1>Carrinho</h1><p class="count">${nItens(cart.reduce((a, l) => a + l.qty, 0))}</p></div></div>
  <div class="cart">
    <section class="panel" aria-label="Itens">
      ${cart.map((l, i) => { const p = BY_ID.get(l.id); const mx = Math.max(1, Math.min(p.st || 10, 10)); return `
      <div class="line">
        <a href="#/p/${encodeURIComponent(p.id)}" tabindex="-1"><img src="${esc(p.i)}" alt=""></a>
        <div style="min-width:0">
          <a class="line__n" href="#/p/${encodeURIComponent(p.id)}">${esc(p.n)}</a>
          ${l.color ? `<p class="line__opt">Cor: ${esc(l.color)}</p>` : ""}
          <div class="line__acts">
            <div class="qty" role="group" aria-label="Quantidade de ${esc(p.n)}"><button data-q="${i}" data-d="-1" aria-label="Diminuir" ${l.qty <= 1 ? "disabled" : ""}>−</button><output>${l.qty}</output><button data-q="${i}" data-d="1" aria-label="Aumentar" ${l.qty >= mx ? "disabled" : ""}>+</button></div>
            <button class="linkbtn" data-del="${i}">Remover</button>
            <button class="linkbtn" data-later="${i}">Salvar nos favoritos</button>
          </div>
        </div>
        <p class="line__p">${money(p.p * l.qty)}</p>
      </div>`; }).join("")}
    </section>
    <aside class="panel sum" aria-label="Resumo">
      <h2>Resumo</h2>
      <dl><dt>Produtos</dt><dd>${money(t.sub)}</dd><dt>Frete</dt><dd>${t.ship ? money(t.ship) : "Grátis"}</dd><dt class="tot">Total</dt><dd class="tot">${money(t.tot)}</dd></dl>
      <a class="btn btn--y btn--block" href="#/checkout">Continuar para entrega</a>
      <p class="note">${t.ship ? `Faltam ${money(99 - t.sub)} para frete grátis. ` : ""}Regra de frete demonstrativa.</p>
    </aside>
  </div>`;
  $$("[data-q]").forEach(b => b.onclick = () => { const l = cart[b.dataset.q]; l.qty = Math.max(1, l.qty + Number(b.dataset.d)); saveCart(); cartPage(); $(`[data-q="${b.dataset.q}"][data-d="${b.dataset.d}"]`)?.focus(); });
  $$("[data-del]").forEach(b => b.onclick = () => {
    const [rm] = cart.splice(b.dataset.del, 1); saveCart(); cartPage();
    toast(`Item removido <a href="#" id="undo">Desfazer</a>`);
    $("#undo").onclick = e => { e.preventDefault(); cart.splice(Number(b.dataset.del), 0, rm); saveCart(); cartPage(); $("#toast").classList.remove("show"); };
  });
  $$("[data-later]").forEach(b => b.onclick = () => { const [l] = cart.splice(b.dataset.later, 1); favs.add(l.id); store.set("favs", [...favs]); saveCart(); cartPage(); toast("Movido para os favoritos"); });
}

/* checkout em três passos */
let ck = { step: 1, addr: store.get("addr", {}), pay: "pix" };
function checkout() {
  setTitle("Finalizar compra");
  if (!cart.length) { location.hash = "#/carrinho"; return; }
  const t = cartTotals();
  const steps = ["Entrega", "Pagamento", "Revisão"];
  const da = defAddr();
  const a = Object.keys(ck.addr || {}).length ? ck.addr : da ? { nome: da.nome, cep: fmtCep(da.cep), rua: da.rua, num: da.num + (da.comp ? " " + da.comp : ""), cidade: da.cidade, uf: da.uf } : {};
  const known = user && user.enderecos.some(x => x.cep === onlyDig(a.cep) && x.num === String(a.num || "").trim());
  main.innerHTML = `
  <div class="lst__hd"><h1>Finalizar compra</h1></div>
  <ol class="steps">${steps.map((s, i) => `<li ${i + 1 === ck.step ? 'aria-current="step"' : ""} class="${i + 1 < ck.step ? "done" : ""}">${s}</li>`).join("")}</ol>
  <div class="cart">
    <section class="panel">
      ${ck.step === 1 ? `
      <form id="fAddr" novalidate>
        <h2>Para onde vamos enviar?</h2>
        <div class="row2">
          <div><label class="fld__lbl" for="aNome">Nome de quem recebe</label><input class="fld" id="aNome" name="nome" autocomplete="name" value="${esc(a.nome || user?.nome || "")}" required></div>
          <div><label class="fld__lbl" for="aCep">CEP</label><input class="fld" id="aCep" name="cep" inputmode="numeric" maxlength="9" autocomplete="postal-code" value="${esc(a.cep || (cep ? cep.slice(0, 5) + "-" + cep.slice(5) : ""))}" required></div>
        </div>
        <div class="row3">
          <div><label class="fld__lbl" for="aRua">Rua</label><input class="fld" id="aRua" name="rua" autocomplete="address-line1" value="${esc(a.rua || "")}" required></div>
          <div><label class="fld__lbl" for="aNum">Número</label><input class="fld" id="aNum" name="num" value="${esc(a.num || "")}" required></div>
        </div>
        <div class="row2">
          <div><label class="fld__lbl" for="aCid">Cidade</label><input class="fld" id="aCid" name="cidade" autocomplete="address-level2" value="${esc(a.cidade || "")}" required></div>
          <div><label class="fld__lbl" for="aUf">Estado (UF)</label><input class="fld" id="aUf" name="uf" maxlength="2" autocomplete="address-level1" value="${esc(a.uf || "")}" required></div>
        </div>
        ${user ? `<label class="check"><input type="checkbox" name="salvar" ${known ? "" : "checked"}> Salvar este endereço na minha conta</label>` : !user ? `<p class="note"><a href="#/conta/criar">Crie uma conta</a> para salvar endereços e acompanhar suas compras.</p>` : ""}
        <p class="fld__msg err" id="addrMsg" role="alert"></p>
        <button class="btn btn--ink" type="submit">Continuar para pagamento</button>
      </form>` : ck.step === 2 ? `
      <form id="fPay">
        <h2>Como você quer pagar?</h2>
        <div class="pay">
          <label><input type="radio" name="pay" value="pix" ${ck.pay === "pix" ? "checked" : ""}><span>Pix<small>Aprovação imediata.</small></span></label>
          <label><input type="radio" name="pay" value="boleto" ${ck.pay === "boleto" ? "checked" : ""}><span>Boleto<small>Compensa em até 3 dias úteis.</small></span></label>
          <label><input type="radio" name="pay" value="cartao" ${ck.pay === "cartao" ? "checked" : ""}><span>Cartão de crédito<small>Os dados do cartão seriam pedidos pelo processador de pagamento.</small></span></label>
        </div>
        <p class="note">Esta é uma versão de demonstração: nenhum pagamento é processado e nenhum dado sai do seu navegador.</p>
        <div style="display:flex;gap:10px;margin-top:16px"><button class="btn btn--ghost" type="button" id="back">Voltar</button><button class="btn btn--ink" type="submit">Revisar pedido</button></div>
      </form>` : `
      <h2>Confira antes de confirmar</h2>
      <p><b>Entrega:</b> ${esc(a.nome)} — ${esc(a.rua)}, ${esc(a.num)} · ${esc(a.cidade)}/${esc(a.uf.toUpperCase())} · CEP ${esc(a.cep)} <button class="linkbtn" data-step="1">Alterar</button></p>
      <p><b>Pagamento:</b> ${{ pix: "Pix", boleto: "Boleto", cartao: "Cartão de crédito" }[ck.pay]} <button class="linkbtn" data-step="2">Alterar</button></p>
      ${cart.map(l => { const p = BY_ID.get(l.id); return `<div class="line"><img src="${esc(p.i)}" alt=""><p class="line__n" style="margin:0">${l.qty}× ${esc(p.n)}</p><p class="line__p">${money(p.p * l.qty)}</p></div>`; }).join("")}
      <div style="display:flex;gap:10px;margin-top:16px"><button class="btn btn--ghost" data-step="2">Voltar</button><button class="btn btn--y" id="place">Confirmar pedido (simulação)</button></div>`}
    </section>
    <aside class="panel sum"><h2>Resumo</h2><dl><dt>Produtos</dt><dd>${money(t.sub)}</dd><dt>Frete</dt><dd>${t.ship ? money(t.ship) : "Grátis"}</dd><dt class="tot">Total</dt><dd class="tot">${money(t.tot)}</dd></dl><a class="linkbtn" href="#/carrinho">Editar carrinho</a></aside>
  </div>`;

  $$("[data-step]").forEach(b => b.onclick = () => { ck.step = Number(b.dataset.step); checkout(); });
  const fa = $("#fAddr");
  if (fa) {
    $("#aCep").addEventListener("input", e => { let d = e.target.value.replace(/\D/g, "").slice(0, 8); e.target.value = d.length > 5 ? d.slice(0, 5) + "-" + d.slice(5) : d; });
    fa.addEventListener("submit", e => {
      e.preventDefault();
      const fd = Object.fromEntries(new FormData(fa));
      const bad = [];
      $$(".fld", fa).forEach(i => i.removeAttribute("aria-invalid"));
      for (const [k, v] of Object.entries(fd)) if (!String(v).trim()) bad.push(k);
      if (fd.cep && fd.cep.replace(/\D/g, "").length !== 8) bad.push("cep");
      if (fd.uf && !/^[a-z]{2}$/i.test(fd.uf.trim())) bad.push("uf");
      if (bad.length) {
        bad.forEach(k => fa.elements[k].setAttribute("aria-invalid", "true"));
        $("#addrMsg").textContent = bad.includes("cep") && bad.length === 1 ? "O CEP precisa ter 8 números." : "Preencha os campos destacados.";
        fa.elements[bad[0]].focus(); return;
      }
      const salvar = !!fd.salvar; delete fd.salvar;
      ck.addr = fd; store.set("addr", fd);
      if (salvar && user) {
        const d0 = onlyDig(fd.cep);
        if (!user.enderecos.some(x => x.cep === d0 && x.num === fd.num.trim())) {
          user.enderecos.push({ id: uid(), apelido: user.enderecos.length ? "" : "Casa", nome: fd.nome.trim(), cep: d0, rua: fd.rua.trim(), num: fd.num.trim(), comp: "", bairro: "", cidade: fd.cidade.trim(), uf: fd.uf.trim().toUpperCase(), padrao: !user.enderecos.length });
          saveAcc(); toast("Endereço salvo na sua conta");
        }
      }
      const d = fd.cep.replace(/\D/g, ""); if (!cep) { cep = d; store.set("cep", d); paintCep(); }
      ck.step = 2; checkout(); $("h2", main)?.focus?.();
    });
  }
  const fp = $("#fPay");
  if (fp) {
    $("#back").onclick = () => { ck.step = 1; checkout(); };
    fp.addEventListener("submit", e => { e.preventDefault(); ck.pay = new FormData(fp).get("pay"); ck.step = 3; checkout(); });
  }
  const pl = $("#place");
  if (pl) pl.onclick = () => {
    pl.disabled = true; pl.textContent = "Registrando…";
    setTimeout(() => {
      const id = "OZ" + Date.now().toString(36).toUpperCase().slice(-6);
      orders.unshift({ id, at: Date.now(), items: cart.map(l => ({ ...l })), total: t.tot, pay: ck.pay, addr: ck.addr, uid: user?.id });
      store.set("orders", orders);
      cart = []; saveCart(); ck.step = 1;
      location.hash = "#/pedido/" + id;
    }, 700);
  };
}
function orderDone(id) {
  const o = orders.find(x => x.id === id);
  if (!o) return notFound("Pedido não encontrado", "");
  setTitle("Pedido registrado");
  main.innerHTML = `<div class="panel done">
    <div class="seal">${icon("mercado", 40)}</div>
    <h1>Pedido ${esc(o.id)} registrado</h1>
    <p class="muted">Este pedido é uma simulação e fica salvo apenas neste navegador. Nada foi cobrado.</p>
    <p><b>${money(o.total)}</b> · ${nItens(o.items.reduce((a, l) => a + l.qty, 0))} · entrega para ${esc(o.addr.cidade)}/${esc(o.addr.uf.toUpperCase())}</p>
    <p style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:20px"><a class="btn btn--ink" href="#/conta/pedidos">Ver minhas compras</a><a class="btn btn--ghost" href="#/">Continuar comprando</a></p>
  </div>`;
}

/* ——— conta do consumidor ———
   Tudo fica no localStorage deste navegador. A senha é guardada como hash SHA-256 com sal,
   nunca em texto. Não existe servidor: isso é dito ao usuário nas telas. */
const RE_MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const UFS = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ");
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const onlyDig = s => String(s || "").replace(/\D/g, "");
const fmtCel = s => { const d = onlyDig(s).slice(0, 11); if (d.length <= 2) return d ? `(${d}` : ""; if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`; return `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`; };
const fmtCpf = s => { const d = onlyDig(s).slice(0, 11); return d.replace(/^(\d{3})(\d)/, "$1.$2").replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3").replace(/\.(\d{3})(\d{1,2})$/, ".$1-$2"); };
const fmtCep = s => { const d = onlyDig(s).slice(0, 8); return d.length > 5 ? d.slice(0, 5) + "-" + d.slice(5) : d; };
function cpfOk(v) {
  const d = onlyDig(v); if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  for (const n of [9, 10]) { let s = 0; for (let i = 0; i < n; i++) s += +d[i] * (n + 1 - i); if ((s * 10 % 11) % 10 !== +d[n]) return false; }
  return true;
}
function pwScore(p) {
  if (!p) return 0;
  let s = 0;
  if (p.length >= 8) s++;
  if (p.length >= 12) s++;
  if (/[a-z]/i.test(p) && /\d/.test(p)) s++;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p) || /[^a-z0-9]/i.test(p)) s++;
  return p.length < 8 ? Math.min(s, 1) : s;
}
const PW_LBL = ["", "Fraca", "Razoável", "Boa", "Forte"];
const pwValid = p => p.length >= 8 && /[a-z]/i.test(p) && /\d/.test(p);
async function hashPw(pw, salt) {
  if (!crypto?.subtle) throw new Error("sem-crypto");
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + ":" + pw));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
}
function newAcc({ nome, email }) {
  return normAcc({ id: uid(), nome, email: email.toLowerCase(), cel: "", nasc: "", cpf: "", avatar: "", interesses: [], notif: { ofertas: true, pedidos: true, whatsapp: false }, enderecos: [], salt: "", hash: "", criado: Date.now() });
}
function saveAcc() { store.set("accounts", accounts); }
function setSess(acc) { user = acc; store.set("sess", acc ? acc.id : null); paintUser(); }
const firstName = (n = user?.nome) => { const w = n ? n.trim().split(/\s+/)[0] : ""; return w ? w[0].toLocaleUpperCase("pt-BR") + w.slice(1) : ""; };
/* e-mail com pontos de quebra antes do @ e dos pontos, para caber em colunas estreitas */
const mailHtml = e => esc(e).replace(/([@.])/g, "<wbr>$1");
const defAddr = () => user?.enderecos?.find(e => e.padrao) || user?.enderecos?.[0] || null;
const myOrders = () => user ? orders.filter(o => !o.uid || o.uid === user.id) : [];
function forYou(n = 12) {
  if (!user?.interesses?.length) return [];
  const seen = new Set(hist);
  return ALL.filter(p => user.interesses.includes(p.d)).sort((a, b) => (seen.has(a.id) - seen.has(b.id)) || (b.s - a.s)).slice(0, n);
}
function avatarHtml(cls = "acc__av") {
  return user.avatar ? `<div class="${cls}"><img src="${esc(user.avatar)}" alt=""></div>` : `<div class="${cls}" aria-hidden="true">${esc(user.nome.trim()[0]?.toUpperCase() || "?")}</div>`;
}
/* lê uma foto e devolve um JPEG quadrado de 160px (o original nunca é guardado) */
function readAvatar(file) {
  return new Promise((ok, no) => {
    if (!file || !/^image\//.test(file.type)) return no(new Error("tipo"));
    if (file.size > 8e6) return no(new Error("grande"));
    const r = new FileReader();
    r.onerror = () => no(new Error("leitura"));
    r.onload = () => {
      const im = new Image();
      im.onerror = () => no(new Error("leitura"));
      im.onload = () => {
        const c = document.createElement("canvas"); c.width = c.height = 160;
        const s = Math.min(im.width, im.height);
        c.getContext("2d").drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 160, 160);
        ok(c.toDataURL("image/jpeg", .85));
      };
      im.src = r.result;
    };
    r.readAsDataURL(file);
  });
}
const AV_ERR = { tipo: "Escolha um arquivo de imagem (JPG, PNG ou WebP).", grande: "A imagem passa de 8 MB. Escolha uma menor.", leitura: "Não foi possível ler essa imagem." };
function bindMask(input, fmt) { if (input) input.addEventListener("input", () => { input.value = fmt(input.value); }); }
function bindStrength(input, meter) {
  const paint = () => { const s = pwScore(input.value); meter.dataset.s = s; $(".pw__lbl", meter).textContent = input.value ? PW_LBL[s] || "Fraca" : "Mínimo de 8 caracteres, com letra e número"; };
  input.addEventListener("input", paint); paint();
}
function bindReveal(root) {
  $$("[data-reveal]", root).forEach(b => b.onclick = () => {
    const i = $("#" + b.dataset.reveal); const show = i.type === "password";
    i.type = show ? "text" : "password"; b.setAttribute("aria-pressed", show); b.textContent = show ? "Ocultar" : "Mostrar";
  });
}
function setErr(form, msgEl, bad, text) {
  $$(".fld", form).forEach(i => i.removeAttribute("aria-invalid"));
  bad.forEach(n => form.elements[n]?.setAttribute("aria-invalid", "true"));
  msgEl.className = "fld__msg err"; msgEl.textContent = text;
  if (bad[0]) form.elements[bad[0]]?.focus();
}
const pwField = (id, name, label, ac, meter) => `
  <label class="fld__lbl" for="${id}">${label}</label>
  <div class="pw"><input class="fld" id="${id}" name="${name}" type="password" autocomplete="${ac}" required><button class="pw__eye" type="button" data-reveal="${id}" aria-pressed="false" aria-label="Mostrar ${label.toLowerCase()}">Mostrar</button></div>
  ${meter ? `<div class="pw__meter" id="${id}M" data-s="0"><i></i><i></i><i></i><i></i><span class="pw__lbl"></span></div>` : ""}`;
const interestChips = sel => `<div class="pick" role="group" aria-label="Departamentos de interesse">${DEPS.map(d => `<button type="button" class="chip" data-dep="${d.id}" aria-pressed="${sel.includes(d.id)}"><span class="ic">${icon(d.ic)}</span>${esc(d.label)}</button>`).join("")}</div>`;
const notifSwitches = n => `<div class="sw-list">
  <label class="sw"><input type="checkbox" name="ofertas" ${n.ofertas ? "checked" : ""}><span class="sw__ui" aria-hidden="true"></span><span><b>Ofertas e baixas de preço</b><small>Dos departamentos que você escolheu.</small></span></label>
  <label class="sw"><input type="checkbox" name="pedidos" ${n.pedidos ? "checked" : ""}><span class="sw__ui" aria-hidden="true"></span><span><b>Andamento dos pedidos</b><small>Confirmação, envio e entrega.</small></span></label>
  <label class="sw"><input type="checkbox" name="whatsapp" ${n.whatsapp ? "checked" : ""}><span class="sw__ui" aria-hidden="true"></span><span><b>Receber também pelo WhatsApp</b><small>Usa o celular cadastrado.</small></span></label>
</div>`;
const bindPick = root => $$(".pick .chip", root).forEach(c => c.onclick = () => c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") !== "true"));
const readPick = root => $$(".pick .chip[aria-pressed='true']", root).map(c => c.dataset.dep);
const LOCAL_NOTE = `<p class="note note--local"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg><span>Esta é uma versão de demonstração: sua conta fica salva só neste navegador. Nada é enviado a um servidor, e a senha é guardada criptografada (hash).</span></p>`;

/* entrar / criar conta */
let signup = { step: 1 };
function authShell(tab, inner) {
  return `<div class="auth">
    <div class="auth__side" aria-hidden="true">
      <span class="kick">Conta Orbizzy</span>
      <p class="auth__big">Suas compras, favoritos e endereços no mesmo lugar.</p>
      <ul><li>Acompanhe cada pedido</li><li>Salve endereços para comprar em menos passos</li><li>Receba sugestões dos departamentos que você curte</li></ul>
    </div>
    <div class="auth__main">
      ${tab ? `<div class="auth__tabs" role="tablist"><a role="tab" href="#/conta/entrar" aria-selected="${tab === "entrar"}">Entrar</a><a role="tab" href="#/conta/criar" aria-selected="${tab === "criar"}">Criar conta</a></div>` : ""}
      ${inner}
    </div>
  </div>`;
}
function loginPage() {
  setTitle("Entrar");
  main.innerHTML = authShell("entrar", `
    <form class="panel" id="fLogin" novalidate>
      <h1 class="auth__h">Que bom te ver de novo</h1>
      <label class="fld__lbl" for="lMail">E-mail</label><input class="fld" id="lMail" name="email" type="email" autocomplete="email" required>
      ${pwField("lPw", "senha", "Senha", "current-password")}
      <p class="fld__msg" id="lMsg" role="alert"></p>
      <button class="btn btn--y btn--block" type="submit">Entrar</button>
      <details class="forgot"><summary>Esqueci minha senha</summary><p>Como esta versão não tem servidor, não conseguimos enviar um e-mail de recuperação. Se não lembrar a senha, crie uma nova conta com outro e-mail ou limpe os dados do site no navegador.</p></details>
      <p class="auth__alt">Ainda não tem conta? <a href="#/conta/criar">Criar conta</a></p>
    </form>${LOCAL_NOTE}`);
  const f = $("#fLogin"), msg = $("#lMsg");
  bindReveal(f);
  f.addEventListener("submit", async e => {
    e.preventDefault();
    const email = f.email.value.trim().toLowerCase(), pw = f.senha.value;
    if (!RE_MAIL.test(email)) return setErr(f, msg, ["email"], "Digite um e-mail válido.");
    const acc = accounts.find(a => a.email === email);
    if (!acc) return setErr(f, msg, ["email"], "Não encontramos uma conta com esse e-mail neste navegador.");
    if (acc.hash) {
      if (!pw) return setErr(f, msg, ["senha"], "Digite sua senha.");
      let h; try { h = await hashPw(pw, acc.salt); } catch { return setErr(f, msg, [], "Seu navegador não permite verificar a senha aqui."); }
      if (h !== acc.hash) return setErr(f, msg, ["senha"], "Senha incorreta. Confira e tente de novo.");
    }
    setSess(acc);
    toast(acc.hash ? `Olá, ${esc(firstName())}` : "Entrou. Crie uma senha em Segurança.");
    location.hash = acc.hash ? "#/conta" : "#/conta/seguranca";
  });
}
function signupPage() {
  setTitle("Criar conta");
  if (signup.step > 1 && !user) signup = { step: 1 };
  const steps = ["Acesso", "Perfil", "Interesses"];
  const stepper = `<ol class="steps">${steps.map((s, i) => `<li ${i + 1 === signup.step ? 'aria-current="step"' : ""} class="${i + 1 < signup.step ? "done" : ""}">${s}</li>`).join("")}</ol>`;
  let inner = "";
  if (signup.step === 1) inner = `
    <form class="panel" id="fSign" novalidate>
      ${stepper}
      <h1 class="auth__h">Crie sua conta</h1>
      <p class="muted">Leva menos de um minuto. Os próximos passos são opcionais.</p>
      <label class="fld__lbl" for="sNome">Nome completo</label><input class="fld" id="sNome" name="nome" autocomplete="name" required>
      <label class="fld__lbl" for="sMail">E-mail</label><input class="fld" id="sMail" name="email" type="email" autocomplete="email" required>
      ${pwField("sPw", "senha", "Senha", "new-password", true)}
      ${pwField("sPw2", "senha2", "Confirmar senha", "new-password")}
      <p class="fld__msg" id="sMsg" role="alert"></p>
      <button class="btn btn--y btn--block" type="submit">Criar conta e continuar</button>
      <p class="auth__alt">Já tem conta? <a href="#/conta/entrar">Entrar</a></p>
    </form>${LOCAL_NOTE}`;
  else if (signup.step === 2) inner = `
    <form class="panel" id="fSign2" novalidate>
      ${stepper}
      <h1 class="auth__h">Conte um pouco sobre você</h1>
      <p class="muted">Ajuda na entrega e no contato sobre pedidos. Pode pular e completar depois.</p>
      <div class="avup">${avatarHtml("avup__img")}<div><label class="btn btn--ghost btn--sm avup__btn">Escolher foto<input type="file" accept="image/*" id="s2Av" class="sr"></label><p class="fld__msg" id="avMsg"></p></div></div>
      <div class="row2">
        <div><label class="fld__lbl" for="s2Cel">Celular</label><input class="fld" id="s2Cel" name="cel" inputmode="tel" autocomplete="tel-national" placeholder="(62) 99999-9999" value="${esc(user.cel)}"></div>
        <div><label class="fld__lbl" for="s2Nasc">Data de nascimento</label><input class="fld" id="s2Nasc" name="nasc" type="date" autocomplete="bday" value="${esc(user.nasc)}"></div>
      </div>
      <label class="fld__lbl" for="s2Cpf">CPF <span class="opt">opcional</span></label><input class="fld" id="s2Cpf" name="cpf" inputmode="numeric" placeholder="000.000.000-00" value="${esc(fmtCpf(user.cpf))}">
      <p class="fld__msg" id="s2Msg" role="alert"></p>
      <div class="auth__acts"><button class="btn btn--ghost" type="button" id="skip2">Pular por agora</button><button class="btn btn--ink" type="submit">Continuar</button></div>
    </form>`;
  else if (signup.step === 3) inner = `
    <form class="panel" id="fSign3" novalidate>
      ${stepper}
      <h1 class="auth__h">Do que você gosta?</h1>
      <p class="muted">Escolha departamentos para montar a vitrine “Para você” na página inicial.</p>
      ${interestChips(user.interesses)}
      <h2 class="auth__sub">Avisos</h2>
      ${notifSwitches(user.notif)}
      <div class="auth__acts"><button class="btn btn--ghost" type="button" id="skip3">Pular</button><button class="btn btn--ink" type="submit">Concluir cadastro</button></div>
    </form>`;
  else {
    const fy = forYou(8);
    main.innerHTML = `<div class="panel done welcome">
      ${avatarHtml("welcome__av")}
      <h1>Conta criada, ${esc(firstName())}!</h1>
      <p class="muted">Agora seus pedidos, favoritos e endereços ficam reunidos em <b>Minha conta</b>.</p>
      <p class="welcome__acts"><a class="btn btn--y" href="#/">Começar a comprar</a><a class="btn btn--ghost" href="#/conta/enderecos">Cadastrar endereço</a><a class="btn btn--ghost" href="#/conta">Ver meu perfil</a></p>
    </div>
    ${fy.length ? `<section class="sec"><div class="sec__hd"><div><h2>Para você</h2><p>Com base nos departamentos que você escolheu.</p></div></div><div class="shelf">${fy.map(card).join("")}</div></section>` : ""}`;
    signup = { step: 1 };
    return;
  }
  main.innerHTML = authShell(signup.step === 1 ? "criar" : "", inner);

  const f1 = $("#fSign");
  if (f1) {
    const msg = $("#sMsg");
    bindReveal(f1); bindStrength(f1.senha, $("#sPwM"));
    f1.addEventListener("submit", async e => {
      e.preventDefault();
      const nome = f1.nome.value.trim().replace(/\s+/g, " "), email = f1.email.value.trim().toLowerCase(), pw = f1.senha.value, pw2 = f1.senha2.value;
      if (nome.length < 2) return setErr(f1, msg, ["nome"], "Digite seu nome.");
      if (!RE_MAIL.test(email)) return setErr(f1, msg, ["email"], "Digite um e-mail válido, como nome@exemplo.com.");
      if (accounts.some(a => a.email === email)) return setErr(f1, msg, ["email"], "Já existe uma conta com esse e-mail neste navegador. Use Entrar.");
      if (!pwValid(pw)) return setErr(f1, msg, ["senha"], "A senha precisa de pelo menos 8 caracteres, com letras e números.");
      if (pw !== pw2) return setErr(f1, msg, ["senha2"], "As senhas não são iguais.");
      const btn = $("button[type=submit]", f1); btn.disabled = true; btn.textContent = "Criando…";
      const acc = newAcc({ nome, email });
      acc.salt = uid() + uid();
      try { acc.hash = await hashPw(pw, acc.salt); } catch { btn.disabled = false; btn.textContent = "Criar conta e continuar"; return setErr(f1, msg, [], "Seu navegador não permite criar a senha aqui. Atualize-o e tente de novo."); }
      accounts.push(acc); saveAcc(); setSess(acc);
      signup = { step: 2 }; signupPage(); $(".auth__h")?.focus?.();
    });
  }
  const f2 = $("#fSign2");
  if (f2) {
    bindMask(f2.cel, fmtCel); bindMask(f2.cpf, fmtCpf);
    let av = null;
    $("#s2Av").onchange = async e => {
      const m = $("#avMsg");
      try { av = await readAvatar(e.target.files[0]); $(".avup__img").outerHTML = `<div class="avup__img"><img src="${av}" alt="Prévia da foto"></div>`; m.className = "fld__msg ok"; m.textContent = "Foto pronta."; }
      catch (err) { m.className = "fld__msg err"; m.textContent = AV_ERR[err.message] || AV_ERR.leitura; }
    };
    $("#skip2").onclick = () => { signup.step = 3; signupPage(); };
    f2.addEventListener("submit", e => {
      e.preventDefault();
      const r = profileCheck(f2); if (r.bad.length) return setErr(f2, $("#s2Msg"), r.bad, r.text);
      Object.assign(user, r.vals); if (av) user.avatar = av; saveAcc(); paintUser();
      signup.step = 3; signupPage();
    });
  }
  const f3 = $("#fSign3");
  if (f3) {
    bindPick(f3);
    $("#skip3").onclick = () => { signup.step = 4; signupPage(); };
    f3.addEventListener("submit", e => {
      e.preventDefault();
      user.interesses = readPick(f3);
      user.notif = { ofertas: f3.ofertas.checked, pedidos: f3.pedidos.checked, whatsapp: f3.whatsapp.checked };
      saveAcc(); signup.step = 4; signupPage();
    });
  }
}
/* valida celular, nascimento e CPF (usado no cadastro e em Meus dados) */
function profileCheck(f) {
  const cel = onlyDig(f.cel.value), nasc = f.nasc.value, cpf = onlyDig(f.cpf.value), bad = []; let text = "";
  if (cel && !/^\d{2}9?\d{8}$/.test(cel)) { bad.push("cel"); text = "Confira o celular: DDD e número, como (62) 99999-9999."; }
  if (nasc) {
    const d = new Date(nasc + "T12:00"), age = (Date.now() - d) / 31557600000;
    if (isNaN(d) || age < 0) { bad.push("nasc"); text ||= "A data de nascimento não pode estar no futuro."; }
    else if (age > 120) { bad.push("nasc"); text ||= "Confira o ano de nascimento."; }
  }
  if (cpf && !cpfOk(cpf)) { bad.push("cpf"); text ||= "Esse CPF não é válido. Confira os números ou deixe em branco."; }
  return { bad, text, vals: { cel, nasc, cpf } };
}

/* área logada */
let addrEdit = null;
function account(sub, sub2) {
  if (!user) {
    if (sub === "criar") return signupPage();
    return loginPage();
  }
  if (sub === "criar" && signup.step > 1) return signupPage();
  if (sub === "entrar" || sub === "criar") { location.replace("#/conta"); return; }
  setTitle("Minha conta");
  const sec = ["perfil", "curtidos", "lojas", "rede", "pedidos", "favoritos", "historico", "dados", "enderecos", "preferencias", "seguranca"].includes(sub) ? sub : "resumo";
  if (sec !== "enderecos") addrEdit = null;
  const favList = [...favs].map(id => BY_ID.get(id)).filter(Boolean);
  const histList = hist.map(id => BY_ID.get(id)).filter(Boolean);
  const mine = myOrders();
  const fols = followersOf(user.id), ings = followingOf(user);
  const nav = [["resumo", "Resumo", ""], ["perfil", "Perfil público", ""], ["curtidos", "Vídeos curtidos", user.curtidos.length], ["lojas", "Lojas que sigo", user.segue.length], ["rede", "Seguidores", fols.length], ["pedidos", "Compras", mine.length], ["favoritos", "Favoritos", favList.length], ["historico", "Histórico", histList.length], ["dados", "Meus dados", ""], ["enderecos", "Endereços", user.enderecos.length], ["preferencias", "Preferências", ""], ["seguranca", "Segurança", ""]];
  const orderList = list => list.length ? list.map(o => `<div class="order"><div><h3>Pedido ${esc(o.id)}</h3><p>${new Date(o.at).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })} · ${money(o.total)}</p></div><span class="badge">Simulado</span><div class="thumbs">${o.items.map(l => { const p = BY_ID.get(l.id); return p ? `<a href="#/p/${encodeURIComponent(p.id)}" aria-label="${esc(p.n)}"><img src="${esc(p.i)}" alt=""></a>` : ""; }).join("")}</div></div>`).join("") : `<p class="muted">Você ainda não fez nenhuma compra. <a href="#/">Explorar produtos</a></p>`;

  const checks = [
    ["Nome e e-mail", true, "dados"],
    ["Bio do perfil", !!user.bio, "perfil"],
    ["Senha de acesso", !!user.hash, "seguranca"],
    ["Celular", !!user.cel, "dados"],
    ["Data de nascimento", !!user.nasc, "dados"],
    ["Foto de perfil", !!user.avatar, "dados"],
    ["Endereço de entrega", user.enderecos.length > 0, "enderecos"],
    ["Departamentos de interesse", user.interesses.length > 0, "preferencias"]
  ];
  const pctDone = Math.round(checks.filter(c => c[1]).length / checks.length * 100);
  let body = "";
  if (sec === "resumo") {
    const fy = forYou(10);
    body = `
    ${pctDone < 100 ? `<section class="panel prog">
      <div class="prog__hd"><h2>Seu perfil está ${pctDone}% completo</h2><span class="prog__n">${pctDone}%</span></div>
      <div class="prog__bar" role="progressbar" aria-valuenow="${pctDone}" aria-valuemin="0" aria-valuemax="100" aria-label="Perfil completo"><i style="width:${pctDone}%"></i></div>
      <ul class="prog__list">${checks.map(([l, ok, k]) => `<li class="${ok ? "ok" : ""}">${ok ? `<span>${l}</span>` : `<a href="#/conta/${k}">${l}</a>`}</li>`).join("")}</ul>
    </section>` : ""}
    <div class="stats"><a class="stat" href="#/conta/pedidos"><b>${mine.length}</b><span>compras</span></a><a class="stat" href="#/conta/favoritos"><b>${favList.length}</b><span>favoritos</span></a><a class="stat" href="#/carrinho"><b>${cart.reduce((a, l) => a + l.qty, 0)}</b><span>no carrinho</span></a><a class="stat" href="#/conta/curtidos"><b data-my-likes>${user.curtidos.length}</b><span>vídeos curtidos</span></a><a class="stat" href="#/conta/lojas"><b data-my-stores>${user.segue.length}</b><span>lojas seguidas</span></a><a class="stat" href="#/conta/rede"><b data-fol-count="${esc(user.id)}">${fols.length}</b><span>seguidores</span></a></div>
    <section class="panel me-card" style="--capa:${capaColor(user)}"><div class="me-card__row">${pAv(user, "pav--lg")}<div><h2>${esc(user.nome)}</h2><p class="muted">@${esc(user.handle)}</p>${user.bio ? `<p>${esc(user.bio)}</p>` : ""}</div></div><div class="me-card__acts"><a class="btn btn--ink btn--sm" href="#/u/${esc(user.handle)}">Ver meu perfil público</a><a class="btn btn--ghost btn--sm" href="#/conta/perfil">Editar perfil</a></div></section>
    <section class="panel"><h2>Últimas compras</h2>${orderList(mine.slice(0, 3))}</section>
    ${fy.length ? `<section class="sec"><div class="sec__hd"><div><h2>Para você</h2><p>Dos departamentos que você escolheu.</p></div><a class="more" href="#/conta/preferencias">Ajustar</a></div><div class="shelf">${fy.map(card).join("")}</div></section>` : ""}
    ${histList.length ? `<section class="sec"><div class="sec__hd"><h2>Vistos recentemente</h2><a class="more" href="#/conta/historico">Ver tudo</a></div><div class="shelf">${histList.slice(0, 8).map(card).join("")}</div></section>` : ""}`;
  }
  else if (sec === "perfil") {
    const pv = user.priv;
    body = `<form class="panel" id="fPerfil" novalidate><h2>Perfil público</h2>
      <p class="muted small">É o que outras pessoas veem em <a href="#/u/${esc(user.handle)}">orbizzy/u/${esc(user.handle)}</a>. Seus dados pessoais (e-mail, celular, CPF, endereços) nunca aparecem lá.</p>
      <div class="prof-prev" style="--capa:${capaColor(user)}" id="pPrev"><div class="prof-prev__capa"></div>${pAv(user, "pav--lg")}<div><b>${esc(user.nome)}</b><span>@<i id="pPrevH">${esc(user.handle)}</i></span></div></div>
      <label class="fld__lbl" for="pHandle">Nome de usuário</label>
      <div class="fld-at"><span aria-hidden="true">@</span><input class="fld" id="pHandle" name="handle" value="${esc(user.handle)}" maxlength="20" autocomplete="username" spellcheck="false" aria-describedby="pHandleH"></div>
      <p class="fld__hint" id="pHandleH">3 a 20 caracteres: letras minúsculas, números, ponto ou sublinhado.</p>
      <label class="fld__lbl" for="pBio">Bio <span class="opt" id="pBioN">${(user.bio || "").length}/160</span></label>
      <textarea class="fld" id="pBio" name="bio" rows="3" maxlength="160" placeholder="Conte o que você gosta de comprar, por exemplo.">${esc(user.bio || "")}</textarea>
      <fieldset class="capas"><legend class="fld__lbl">Cor da capa</legend>${Object.entries(CAPAS).map(([k, [l, c]]) => `<label class="capa"><input type="radio" name="capa" value="${k}" ${user.capa === k ? "checked" : ""}><span style="--c:${c}"></span><em>${l}</em></label>`).join("")}</fieldset>
      <h3 class="auth__sub">Privacidade</h3>
      <div class="sw-list">
        <label class="sw"><input type="checkbox" name="publico" ${pv.publico !== false ? "checked" : ""}><span class="sw__ui"></span><span><b>Perfil visível</b><small>Desligado, outras pessoas só veem seu nome e @.</small></span></label>
        <label class="sw"><input type="checkbox" name="curtidas" ${pv.curtidas !== false ? "checked" : ""}><span class="sw__ui"></span><span><b>Mostrar vídeos curtidos</b><small>Aparecem na aba “Curtidos” do seu perfil.</small></span></label>
        <label class="sw"><input type="checkbox" name="lojas" ${pv.lojas !== false ? "checked" : ""}><span class="sw__ui"></span><span><b>Mostrar lojas que sigo</b><small>Aparecem na aba “Lojas” do seu perfil.</small></span></label>
      </div>
      <p class="fld__msg" id="pfMsg" role="status"></p>
      <div class="auth__acts"><a class="btn btn--ghost" href="#/u/${esc(user.handle)}">Ver perfil</a><button class="btn btn--ink" type="submit">Salvar perfil</button></div></form>`;
  }
  else if (sec === "curtidos") { const l = user.curtidos.map(i => VID.get(i)).filter(Boolean); body = `<div class="sec__hd"><div><h2>Vídeos curtidos</h2><p>${plural(l.length, "vídeo", "vídeos")}${user.priv.curtidas === false ? " · ocultos no seu perfil público" : ""}</p></div><a class="more" href="#/videos">Ver vídeos</a></div>${l.length ? `<div class="vgrid">${l.map(vidTile).join("")}</div>` : emptyBox("Nenhum vídeo curtido ainda", "Toque no coração de um vídeo para guardá-lo aqui.", `<a class="btn btn--ink" href="#/videos">Ver vídeos</a>`)}`; }
  else if (sec === "lojas") body = `<div class="sec__hd"><div><h2>Lojas que sigo</h2><p>Você vê os produtos e vídeos delas primeiro.</p></div></div>${user.segue.length ? `<ul class="slist">${user.segue.filter(s => STORES[s]).map(storeRow).join("")}</ul>` : ""}
    ${Object.keys(STORES).some(s => !user.segue.includes(s)) ? `<h3 class="auth__sub">${user.segue.length ? "Outras lojas" : "Lojas na Orbizzy"}</h3><ul class="slist">${Object.keys(STORES).filter(s => !user.segue.includes(s)).map(storeRow).join("")}</ul>` : ""}`;
  else if (sec === "rede") {
    const t = sub2 === "seguindo" ? "seguindo" : "seguidores", l = t === "seguindo" ? ings : fols;
    const sug = allPeople().filter(p => p.id !== user.id && !user.seguindo.includes(p.id)).slice(0, 4);
    body = `<nav class="tabs" aria-label="Rede"><a href="#/conta/rede"${t === "seguidores" ? ' aria-current="page"' : ""}>Seguidores <span data-fol-count="${esc(user.id)}">${fols.length}</span></a><a href="#/conta/rede/seguindo"${t === "seguindo" ? ' aria-current="page"' : ""}>Seguindo <span data-ing-count="${esc(user.id)}">${ings.length}</span></a></nav>
    ${l.length ? `<ul class="people">${l.map(personRow).join("")}</ul>` : emptyBox(t === "seguidores" ? "Ninguém segue você ainda" : "Você ainda não segue ninguém", "Siga pessoas para ver o que elas curtem.")}
    ${sug.length ? `<h3 class="auth__sub">Sugestões para seguir</h3><ul class="people">${sug.map(personRow).join("")}</ul><p class="muted small">Perfis marcados como “perfil de exemplo” são demonstrativos.</p>` : ""}`;
  }
  else if (sec === "pedidos") body = `<section class="panel"><h2>Compras</h2>${orderList(mine)}</section>`;
  else if (sec === "favoritos") body = favList.length ? `<h2 style="margin-bottom:12px">Favoritos</h2><div class="grid">${favList.map(card).join("")}</div>` : `<div class="empty"><h2>Nenhum favorito ainda</h2><p>Toque no coração de um produto para guardá-lo aqui.</p><a class="btn btn--ink" href="#/">Explorar produtos</a></div>`;
  else if (sec === "historico") body = histList.length ? `<div class="sec__hd"><h2>Histórico</h2><button class="linkbtn" id="clrHist">Limpar histórico</button></div><div class="grid">${histList.map(card).join("")}</div>` : `<div class="empty"><h2>Histórico vazio</h2><p>Os produtos que você abrir aparecem aqui.</p></div>`;
  else if (sec === "dados") body = `<form class="panel" id="fDados" novalidate><h2>Meus dados</h2>
      <div class="avup">${avatarHtml("avup__img")}<div><label class="btn btn--ghost btn--sm avup__btn">Trocar foto<input type="file" accept="image/*" id="dAv" class="sr"></label>${user.avatar ? `<button class="linkbtn" type="button" id="dAvRm">Remover foto</button>` : ""}<p class="fld__msg" id="avMsg"></p></div></div>
      <div class="row2">
        <div><label class="fld__lbl" for="dNome">Nome completo</label><input class="fld" id="dNome" name="nome" autocomplete="name" value="${esc(user.nome)}" required></div>
        <div><label class="fld__lbl" for="dMail">E-mail</label><input class="fld" id="dMail" type="email" value="${esc(user.email)}" readonly aria-describedby="dMailH"><p class="fld__hint" id="dMailH">Para trocar, <a href="#/conta/seguranca">confirme sua senha em Segurança</a>.</p></div>
      </div>
      <div class="row2">
        <div><label class="fld__lbl" for="dCel">Celular</label><input class="fld" id="dCel" name="cel" inputmode="tel" autocomplete="tel-national" placeholder="(62) 99999-9999" value="${esc(fmtCel(user.cel))}"></div>
        <div><label class="fld__lbl" for="dNasc">Data de nascimento</label><input class="fld" id="dNasc" name="nasc" type="date" autocomplete="bday" value="${esc(user.nasc)}"></div>
      </div>
      <label class="fld__lbl" for="dCpf">CPF <span class="opt">opcional</span></label><input class="fld" id="dCpf" name="cpf" inputmode="numeric" placeholder="000.000.000-00" value="${esc(fmtCpf(user.cpf))}">
      <p class="fld__msg" id="dMsg" role="status"></p>
      <button class="btn btn--ink" type="submit">Salvar alterações</button>
      <p class="muted small">Conta criada em ${new Date(user.criado).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}.</p></form>`;
  else if (sec === "enderecos") {
    const ed = addrEdit === "new" ? {} : user.enderecos.find(x => x.id === addrEdit);
    body = `<div class="sec__hd"><h2>Endereços</h2>${!ed ? `<button class="btn btn--ink btn--sm" id="addAddr">Adicionar endereço</button>` : ""}</div>
    ${ed ? `<form class="panel" id="fEnd" novalidate>
      <h3>${addrEdit === "new" ? "Novo endereço" : "Editar endereço"}</h3>
      <div class="row2">
        <div><label class="fld__lbl" for="eCep">CEP</label><input class="fld" id="eCep" name="cep" inputmode="numeric" maxlength="9" autocomplete="postal-code" value="${esc(fmtCep(ed.cep))}" required><p class="fld__msg" id="cepMsg" role="status"></p></div>
        <div><label class="fld__lbl" for="eApe">Apelido <span class="opt">ex.: Casa, Trabalho</span></label><input class="fld" id="eApe" name="apelido" value="${esc(ed.apelido || "")}"></div>
      </div>
      <label class="fld__lbl" for="eNome">Nome de quem recebe</label><input class="fld" id="eNome" name="nome" autocomplete="name" value="${esc(ed.nome || user.nome)}" required>
      <div class="row3">
        <div><label class="fld__lbl" for="eRua">Rua</label><input class="fld" id="eRua" name="rua" autocomplete="address-line1" value="${esc(ed.rua || "")}" required></div>
        <div><label class="fld__lbl" for="eNum">Número</label><input class="fld" id="eNum" name="num" value="${esc(ed.num || "")}" required></div>
      </div>
      <div class="row2">
        <div><label class="fld__lbl" for="eComp">Complemento <span class="opt">opcional</span></label><input class="fld" id="eComp" name="comp" autocomplete="address-line2" value="${esc(ed.comp || "")}"></div>
        <div><label class="fld__lbl" for="eBai">Bairro</label><input class="fld" id="eBai" name="bairro" value="${esc(ed.bairro || "")}" required></div>
      </div>
      <div class="row2">
        <div><label class="fld__lbl" for="eCid">Cidade</label><input class="fld" id="eCid" name="cidade" autocomplete="address-level2" value="${esc(ed.cidade || "")}" required></div>
        <div><label class="fld__lbl" for="eUf">Estado (UF)</label><select class="fld" id="eUf" name="uf" required><option value="">Selecione</option>${UFS.map(u => `<option ${String(ed.uf || "").toUpperCase() === u ? "selected" : ""}>${u}</option>`).join("")}</select></div>
      </div>
      <label class="check"><input type="checkbox" name="padrao" ${ed.padrao || !user.enderecos.length ? "checked" : ""}> Usar como endereço padrão</label>
      <p class="fld__msg err" id="eMsg" role="alert"></p>
      <div class="auth__acts"><button class="btn btn--ghost" type="button" id="cancelAddr">Cancelar</button><button class="btn btn--ink" type="submit">Salvar endereço</button></div>
    </form>` : ""}
    ${user.enderecos.length ? `<div class="addrs">${user.enderecos.map(x => `<article class="addr${x.padrao ? " addr--def" : ""}">
      <header><h3>${esc(x.apelido || "Endereço")}</h3>${x.padrao ? `<span class="badge badge--y">Padrão</span>` : ""}</header>
      <p>${esc(x.nome)}<br>${esc(x.rua)}, ${esc(x.num)}${x.comp ? " – " + esc(x.comp) : ""}<br>${esc(x.bairro)} · ${esc(x.cidade)}/${esc(x.uf)}<br>CEP ${esc(fmtCep(x.cep))}</p>
      <footer><button class="linkbtn" data-ed="${x.id}">Editar</button>${!x.padrao ? `<button class="linkbtn" data-def="${x.id}">Tornar padrão</button>` : ""}<button class="linkbtn linkbtn--err" data-rm="${x.id}">Remover</button></footer>
    </article>`).join("")}</div>` : !ed ? `<div class="empty"><h2>Nenhum endereço salvo</h2><p>Salve um endereço para preencher a entrega automaticamente no checkout.</p></div>` : ""}`;
  }
  else if (sec === "preferencias") body = `<form class="panel" id="fPref"><h2>Preferências</h2>
      <h3 class="auth__sub">Departamentos de interesse</h3><p class="muted small">Usados na vitrine “Para você”.</p>
      ${interestChips(user.interesses)}
      <h3 class="auth__sub">Avisos</h3><p class="muted small">Nesta versão nenhuma mensagem é enviada; a escolha fica guardada para quando os avisos existirem.</p>
      ${notifSwitches(user.notif)}
      <p class="fld__msg" id="pMsg" role="status"></p>
      <button class="btn btn--ink" type="submit">Salvar preferências</button></form>`;
  else body = `<form class="panel" id="fMail" novalidate><h2>Alterar e-mail</h2>
      <p class="muted small">E-mail atual: <b>${esc(user.email)}</b>. Você passa a entrar com o novo endereço.</p>
      <label class="fld__lbl" for="mNovo">Novo e-mail</label><input class="fld" id="mNovo" name="novo" type="email" autocomplete="email" required>
      ${user.hash ? pwField("mPw", "senha", "Senha atual", "current-password") : `<p class="muted small">Crie uma senha abaixo para proteger a troca de e-mail.</p>`}
      <p class="fld__msg" id="mMsg" role="alert"></p>
      <button class="btn btn--ink" type="submit">Salvar e-mail</button></form>
    <form class="panel" id="fSenha" novalidate><h2>${user.hash ? "Alterar senha" : "Criar senha"}</h2>
      ${user.hash ? "" : `<p class="muted small">Sua conta foi criada antes do cadastro com senha. Defina uma para proteger o acesso.</p>`}
      ${user.hash ? pwField("gAtual", "atual", "Senha atual", "current-password") : ""}
      ${pwField("gNova", "nova", "Nova senha", "new-password", true)}
      ${pwField("gNova2", "nova2", "Confirmar nova senha", "new-password")}
      <p class="fld__msg" id="gMsg" role="alert"></p>
      <button class="btn btn--ink" type="submit">Salvar senha</button></form>
    <section class="panel"><h2>Sessão</h2><p class="muted small">Sair não apaga sua conta: você pode entrar de novo com e-mail e senha.</p><button class="btn btn--ghost" id="logout">Sair desta conta</button></section>
    <section class="panel panel--danger"><h2>Excluir conta</h2><p class="muted small">Remove seu perfil público, curtidas, lojas seguidas, conexões, endereços e compras desta conta deste navegador. Não dá para desfazer.</p><button class="btn btn--danger" id="delAcc">Excluir minha conta</button></section>
    <dialog class="dlg" id="delDlg" aria-labelledby="delT"><form method="dialog" class="dlg__box"><h2 id="delT">Excluir a conta de ${esc(firstName())}?</h2><p class="muted">Perfil público, ${plural(user.curtidos.length, "curtida", "curtidas")}, ${plural(user.seguindo.length, "conexão", "conexões")}, ${user.enderecos.length} ${user.enderecos.length === 1 ? "endereço" : "endereços"} e ${mine.length} ${mine.length === 1 ? "compra" : "compras"} serão apagados deste navegador. Essa ação não pode ser desfeita.</p><div class="dlg__acts"><button class="btn btn--ghost" value="no">Cancelar</button><button class="btn btn--danger" value="yes">Excluir conta</button></div></form></dialog>`;

  main.innerHTML = `<div class="acc">
    <aside>
      <div class="acc__me">${avatarHtml()}<h2 title="${esc(user.nome)}">Olá, ${esc(firstName())}</h2><p title="${esc(user.email)}">${mailHtml(user.email)}</p>${pctDone < 100 ? `<a class="acc__pct" href="#/conta">Perfil ${pctDone}% completo</a>` : ""}</div>
      <ul class="acc__nav">${nav.map(([k, l, n]) => `<li><a href="#/conta${k === "resumo" ? "" : "/" + k}" ${k === sec ? 'aria-current="page"' : ""}>${l}<span class="n">${n}</span></a></li>`).join("")}</ul>
    </aside>
    <div class="acc__body"><h1 class="sr">Minha conta — ${nav.find(x => x[0] === sec)?.[1] || ""}</h1>${body}</div>
  </div>`;
  $(".acc__nav [aria-current]")?.scrollIntoView?.({ block: "nearest", inline: "center" });

  $("#clrHist") && ($("#clrHist").onclick = () => { hist = []; store.set("hist", hist); account("historico"); });

  const fd = $("#fDados");
  if (fd) {
    bindMask(fd.cel, fmtCel); bindMask(fd.cpf, fmtCpf);
    const m = $("#avMsg");
    $("#dAv").onchange = async e => {
      try { user.avatar = await readAvatar(e.target.files[0]); saveAcc(); account("dados"); toast("Foto atualizada"); }
      catch (err) { m.className = "fld__msg err"; m.textContent = AV_ERR[err.message] || AV_ERR.leitura; }
    };
    $("#dAvRm") && ($("#dAvRm").onclick = () => { user.avatar = ""; saveAcc(); account("dados"); });
    fd.addEventListener("submit", e => {
      e.preventDefault();
      const msg = $("#dMsg"), nome = fd.nome.value.trim().replace(/\s+/g, " ");
      if (nome.length < 2) return setErr(fd, msg, ["nome"], "Digite seu nome.");
      const r = profileCheck(fd); if (r.bad.length) return setErr(fd, msg, r.bad, r.text);
      Object.assign(user, { nome }, r.vals); saveAcc(); paintUser();
      $$(".fld", fd).forEach(i => i.removeAttribute("aria-invalid"));
      msg.className = "fld__msg ok"; msg.textContent = "Dados salvos.";
      $(".acc__me h2").textContent = "Olá, " + firstName(); $(".acc__me p").innerHTML = mailHtml(user.email); $(".acc__me p").title = user.email; $(".acc__me h2").title = user.nome;
    });
  }

  if (sec === "enderecos") {
    $("#addAddr") && ($("#addAddr").onclick = () => { addrEdit = "new"; account("enderecos"); $("#eCep")?.focus(); });
    $$("[data-ed]").forEach(b => b.onclick = () => { addrEdit = b.dataset.ed; account("enderecos"); $("#eCep")?.focus(); });
    $$("[data-def]").forEach(b => b.onclick = () => { user.enderecos.forEach(x => x.padrao = x.id === b.dataset.def); saveAcc(); account("enderecos"); toast("Endereço padrão atualizado"); });
    $$("[data-rm]").forEach(b => b.onclick = () => {
      const i = user.enderecos.findIndex(x => x.id === b.dataset.rm); if (i < 0) return;
      const [gone] = user.enderecos.splice(i, 1);
      if (gone.padrao && user.enderecos[0]) user.enderecos[0].padrao = true;
      saveAcc(); account("enderecos"); toast("Endereço removido");
    });
    const fe = $("#fEnd");
    if (fe) {
      $("#cancelAddr").onclick = () => { addrEdit = null; account("enderecos"); };
      const cm = $("#cepMsg"); let lastCep = "";
      fe.cep.addEventListener("input", async () => {
        fe.cep.value = fmtCep(fe.cep.value);
        const d = onlyDig(fe.cep.value);
        if (d.length !== 8 || d === lastCep) return;
        lastCep = d; cm.className = "fld__msg"; cm.textContent = "Buscando endereço…";
        try {
          const r = await fetch(`https://viacep.com.br/ws/${d}/json/`); const j = await r.json();
          if (onlyDig(fe.cep.value) !== d) return;
          if (j.erro) { cm.className = "fld__msg err"; cm.textContent = "CEP não encontrado. Preencha o endereço manualmente."; return; }
          if (j.logradouro) fe.rua.value = j.logradouro;
          if (j.bairro) fe.bairro.value = j.bairro;
          if (j.localidade) fe.cidade.value = j.localidade;
          if (j.uf) fe.uf.value = j.uf;
          cm.className = "fld__msg ok"; cm.textContent = "Endereço encontrado. Confira e informe o número.";
          (j.logradouro ? fe.num : fe.rua).focus();
        } catch { cm.className = "fld__msg"; cm.textContent = "Não foi possível consultar o CEP agora. Preencha manualmente."; }
      });
      fe.addEventListener("submit", e => {
        e.preventDefault();
        const v = { cep: onlyDig(fe.cep.value), apelido: fe.apelido.value.trim(), nome: fe.nome.value.trim(), rua: fe.rua.value.trim(), num: fe.num.value.trim(), comp: fe.comp.value.trim(), bairro: fe.bairro.value.trim(), cidade: fe.cidade.value.trim(), uf: fe.uf.value, padrao: fe.padrao.checked };
        const bad = ["nome", "rua", "num", "bairro", "cidade", "uf"].filter(k => !v[k]);
        if (v.cep.length !== 8) bad.unshift("cep");
        if (bad.length) return setErr(fe, $("#eMsg"), bad, bad[0] === "cep" ? "O CEP precisa ter 8 números." : "Preencha os campos destacados.");
        if (!user.enderecos.length) v.padrao = true;
        if (v.padrao) user.enderecos.forEach(x => x.padrao = false);
        if (addrEdit === "new") user.enderecos.push({ id: uid(), ...v });
        else { const x = user.enderecos.find(x => x.id === addrEdit); Object.assign(x, v); if (!user.enderecos.some(y => y.padrao)) x.padrao = true; }
        saveAcc(); addrEdit = null; account("enderecos"); toast("Endereço salvo");
      });
    }
  }

  const fpf = $("#fPerfil");
  if (fpf) {
    const h = fpf.handle, bio = fpf.bio;
    h.addEventListener("input", () => { h.value = h.value.toLowerCase().replace(/[^a-z0-9._]/g, ""); $("#pPrevH").textContent = h.value || "…"; });
    bio.addEventListener("input", () => { $("#pBioN").textContent = bio.value.length + "/160"; });
    $$("[name=capa]", fpf).forEach(r => r.onchange = () => $("#pPrev").style.setProperty("--capa", CAPAS[r.value][1]));
    fpf.addEventListener("submit", e => {
      e.preventDefault();
      const msg = $("#pfMsg"), hv = h.value.trim();
      if (!RE_HANDLE.test(hv)) return setErr(fpf, msg, ["handle"], "O nome de usuário precisa ter de 3 a 20 caracteres: letras minúsculas, números, ponto ou sublinhado.");
      if (handleTaken(hv, user.id)) return setErr(fpf, msg, ["handle"], "Esse nome de usuário já está em uso. Tente outro.");
      user.handle = hv; user.bio = bio.value.trim().slice(0, 160);
      user.capa = fpf.capa.value || user.capa;
      user.priv = { publico: fpf.publico.checked, curtidas: fpf.curtidas.checked, lojas: fpf.lojas.checked };
      saveAcc(); $$(".fld", fpf).forEach(i => i.removeAttribute("aria-invalid"));
      msg.className = "fld__msg ok"; msg.innerHTML = `Perfil salvo. <a href="#/u/${esc(user.handle)}">Ver como fica</a>`;
    });
  }

  const fm = $("#fMail");
  if (fm) {
    bindReveal(fm);
    fm.addEventListener("submit", async e => {
      e.preventDefault();
      const msg = $("#mMsg"), novo = fm.novo.value.trim().toLowerCase();
      if (!RE_MAIL.test(novo)) return setErr(fm, msg, ["novo"], "Digite um e-mail válido.");
      if (novo === user.email) return setErr(fm, msg, ["novo"], "Esse já é o seu e-mail atual.");
      if (accounts.some(a => a.email === novo && a.id !== user.id)) return setErr(fm, msg, ["novo"], "Esse e-mail já está em outra conta deste navegador.");
      if (!user.hash) return setErr(fm, msg, [], "Crie uma senha abaixo antes de trocar o e-mail.");
      try { if (await hashPw(fm.senha.value, user.salt) !== user.hash) return setErr(fm, msg, ["senha"], "A senha atual está incorreta."); }
      catch { return setErr(fm, msg, [], "Seu navegador não permite verificar a senha aqui."); }
      user.email = novo; saveAcc(); paintUser(); toast("E-mail alterado"); account("seguranca");
    });
  }

  const fp = $("#fPref");
  if (fp) {
    bindPick(fp);
    fp.addEventListener("submit", e => {
      e.preventDefault();
      user.interesses = readPick(fp);
      user.notif = { ofertas: fp.ofertas.checked, pedidos: fp.pedidos.checked, whatsapp: fp.whatsapp.checked };
      saveAcc(); const m = $("#pMsg"); m.className = "fld__msg ok"; m.textContent = "Preferências salvas.";
    });
  }

  const fs = $("#fSenha");
  if (fs) {
    bindReveal(fs); bindStrength(fs.nova, $("#gNovaM"));
    fs.addEventListener("submit", async e => {
      e.preventDefault();
      const msg = $("#gMsg"), nova = fs.nova.value;
      try {
        if (user.hash && await hashPw(fs.atual.value, user.salt) !== user.hash) return setErr(fs, msg, ["atual"], "A senha atual está incorreta.");
        if (!pwValid(nova)) return setErr(fs, msg, ["nova"], "A nova senha precisa de pelo menos 8 caracteres, com letras e números.");
        if (nova !== fs.nova2.value) return setErr(fs, msg, ["nova2"], "As senhas não são iguais.");
        user.salt = uid() + uid(); user.hash = await hashPw(nova, user.salt);
      } catch { return setErr(fs, msg, [], "Seu navegador não permite salvar a senha aqui."); }
      saveAcc(); fs.reset(); $$(".fld", fs).forEach(i => i.removeAttribute("aria-invalid"));
      toast("Senha salva"); account("seguranca");
    });
    $("#logout").onclick = () => { setSess(null); location.hash = "#/"; toast("Você saiu da conta"); };
    const dlg = $("#delDlg");
    $("#delAcc").onclick = () => { dlg.returnValue = ""; dlg.showModal(); };
    dlg.addEventListener("close", () => {
      if (dlg.returnValue !== "yes") return;
      const id = user.id;
      accounts = accounts.filter(a => a.id !== id); accounts.forEach(a => { a.seguindo = (a.seguindo || []).filter(x => x !== id); }); saveAcc();
      orders = orders.filter(o => o.uid !== id); store.set("orders", orders);
      setSess(null); location.hash = "#/"; toast("Conta excluída deste navegador");
    });
  }
}
function paintUser() {
  $("#accLabel").textContent = user ? `Olá, ${firstName()}` : "Entre";
  $("#accNew").hidden = !!user;
}

/* páginas institucionais curtas — texto factual, sem promessas inventadas */
const PAGES = {
  vender: ["Venda na Orbizzy", "Estamos abrindo espaço para novas lojas. Fale com a equipe pelo WhatsApp para saber como cadastrar seus produtos."],
  afiliados: ["Programa de afiliados", "O programa de afiliados está em preparação. Deixe seu contato pelo WhatsApp para ser avisado quando abrir."],
  ajuda: ["Ajuda", "Dúvidas sobre um produto ou pedido? Fale com a gente pelo WhatsApp ou Instagram. Respondemos em horário comercial."],
  contato: ["Contato", "WhatsApp: (62) 99605-1649 · Instagram: @orbizzy.br · TikTok: @orbizzybr"],
  supermercado: ["Supermercado Orbizzy", "O supermercado ainda não está disponível. Enquanto isso, veja casa e utilidades."],
  orbiplay: ["OrbiPlay", "O OrbiPlay está em construção e será gratuito para clientes Orbizzy."],
  app: ["Orbizzy na tela inicial", "No Android (Chrome): menu ⋮ → “Adicionar à tela inicial”. No iPhone (Safari): botão Compartilhar → “Adicionar à Tela de Início”."]
};
function page(k) {
  const [t, txt] = PAGES[k]; setTitle(t);
  const links = { contato: 1, ajuda: 1, vender: 1, afiliados: 1 }[k];
  main.innerHTML = `<article class="prose"><h1>${t}</h1><p>${txt}</p>
  ${links ? `<p style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px"><a class="btn btn--y" href="https://wa.me/5562996051649" target="_blank" rel="noopener">Abrir WhatsApp</a><a class="btn btn--ghost" href="https://www.instagram.com/orbizzy.br" target="_blank" rel="noopener">Instagram</a></p>` : ""}
  ${k === "supermercado" ? `<p><a class="btn btn--ink" href="#/c/casa">Ver casa e utilidades</a></p>` : ""}</article>`;
}
function notFound(t = "Página não encontrada", s = "O endereço pode estar errado ou a página mudou de lugar.") {
  setTitle(t);
  main.innerHTML = `<div class="empty"><img src="img/vazio-busca.svg" alt=""><h1 style="font-size:24px">${esc(t)}</h1><p>${esc(s)}</p><a class="btn btn--ink" href="#/">Ir para o início</a></div>`;
}

/* ——— lojas, vídeos e perfis públicos ——— */
function storeHead(sid) {
  const s = STORES[sid], vids = VIDEOS.filter(v => v.store === sid);
  return `<section class="shd" aria-label="Sobre a loja">
    ${storeLogo(sid, 72)}
    <div class="shd__txt"><p class="shd__sub">${s.sub}</p><p class="shd__desc">${s.desc}</p>
      <p class="shd__n"><b data-store-count="${sid}">${storeFollowers(sid)}</b> seguidores · <b>${vids.length}</b> vídeos</p></div>
    ${followBtn(sid)}
  </section>
  ${vids.length ? `<section class="sec" aria-labelledby="h-svid"><div class="sec__hd"><div><h2 id="h-svid">Vídeos da loja</h2></div><a class="more" href="#/videos?f=${sid}">Ver todos</a></div><div class="vgrid vgrid--row">${vids.slice(0, 6).map(vidTile).join("")}</div></section>` : ""}`;
}

function videosPage(q) {
  const f = ["orbizzy", "nix-gold", "curtidos"].includes(q.get("f")) ? q.get("f") : "todos";
  let list = VIDEOS;
  if (f === "orbizzy" || f === "nix-gold") list = VIDEOS.filter(v => v.store === f);
  if (f === "curtidos") list = user ? user.curtidos.map(id => VID.get(id)).filter(Boolean) : [];
  setTitle("Vídeos");
  const chips = [["todos", "Todos"], ["orbizzy", "Orbizzy"], ["nix-gold", "Nix Gold"], ["curtidos", "Curtidos por você"]]
    .map(([k, l]) => `<a class="chip" href="#/videos${k === "todos" ? "" : "?f=" + k}" aria-pressed="${f === k}"${f === k ? ' aria-current="page"' : ""}>${l}</a>`).join("");
  const empty = f === "curtidos" && !user
    ? emptyBox("Entre para ver o que você curtiu", "Os vídeos curtidos ficam guardados no seu perfil.", `<a class="btn btn--ink" href="#/conta/entrar">Entrar</a>`)
    : emptyBox("Nenhum vídeo curtido ainda", "Toque no coração de um vídeo para guardá-lo aqui.", `<a class="btn btn--ghost" href="#/videos">Ver todos os vídeos</a>`);
  main.innerHTML = `
  <nav class="crumbs" aria-label="Você está em"><a href="#/">Início</a><span aria-hidden="true">/</span><span>Vídeos</span></nav>
  <div class="lst__hd"><div><h1>Vídeos</h1><p class="count">${plural(list.length, "vídeo", "vídeos")} · prévias demonstrativas feitas com as fotos dos anúncios</p></div></div>
  <nav class="chips chips--flat" aria-label="Filtrar vídeos">${chips}</nav>
  ${list.length ? `<div class="vgrid">${list.map(vidTile).join("")}</div>` : empty}`;
}

function videoPage(id) {
  const v = VID.get(id); if (!v) return notFound("Vídeo não encontrado", "Ele pode ter sido removido.");
  const p = BY_ID.get(v.pid), s = STORES[v.store];
  const i = VIDEOS.indexOf(v), prev = VIDEOS[(i - 1 + VIDEOS.length) % VIDEOS.length], next = VIDEOS[(i + 1) % VIDEOS.length];
  const fans = allPeople().filter(x => x.curtidos.includes(v.id) && x.id !== user?.id).slice(0, 4);
  setTitle(v.title);
  main.innerHTML = `
  <nav class="crumbs" aria-label="Você está em"><a href="#/">Início</a><span aria-hidden="true">/</span><a href="#/videos">Vídeos</a><span aria-hidden="true">/</span><span>${esc(DEP[v.dep]?.label || "")}</span></nav>
  <div class="player">
    <div class="player__stage" style="--d:${v.dur}s" id="stage">
      <img src="${esc(v.img)}" alt="${esc(v.title)}">
      <span class="vid__tag">Vídeo demonstrativo</span>
      <div class="player__bar"><i></i></div>
      <button type="button" class="player__pp" id="pp" aria-label="Pausar">
        <svg class="i-pause" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 5h3v14H7zM14 5h3v14h-3z"/></svg>
        <svg class="i-play" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
      </button>
      <span class="player__t">${vdur(v.dur)}</span>
    </div>
    <div class="player__side">
      <div class="player__store">${storeLogo(v.store, 44)}<div><a href="#/loja/${v.store}"><b>${s.nome}</b></a><small><span data-store-count="${v.store}">${storeFollowers(v.store)}</span> seguidores</small></div>${followBtn(v.store, "follow--sm")}</div>
      <h1 class="player__h">${esc(v.title)}</h1>
      <div class="player__acts">${likeBtn(v, "like--lg")}<span class="muted small">${fans.length ? `Curtido por ${fans.map(x => `<a href="#/u/${esc(x.handle)}">${esc(firstName(x.nome))}</a>`).join(", ")}` : "Seja a primeira pessoa a curtir"}</span></div>
      ${p ? `<div class="player__prod"><a href="#/p/${esc(p.id)}"><img src="${esc(p.i)}" alt="" loading="lazy"></a><div><a href="#/p/${esc(p.id)}" class="player__pn">${esc(p.n)}</a>${priceHTML(p)}<div class="player__btns"><button class="btn btn--y btn--sm" data-add="${esc(p.id)}">Adicionar ao carrinho</button><a class="btn btn--ghost btn--sm" href="#/p/${esc(p.id)}">Ver produto</a></div></div></div>` : ""}
      <p class="muted small">Prévia montada a partir da foto do anúncio. O vídeo do vendedor aparece aqui quando for publicado.</p>
      <nav class="player__nav" aria-label="Outros vídeos"><a class="btn btn--ghost btn--sm" href="#/video/${esc(prev.id)}">← Anterior</a><a class="btn btn--ghost btn--sm" href="#/video/${esc(next.id)}">Próximo →</a></nav>
    </div>
  </div>
  <section class="sec" aria-labelledby="h-mais"><div class="sec__hd"><div><h2 id="h-mais">Mais de ${s.nome}</h2></div><a class="more" href="#/videos?f=${v.store}">Ver todos</a></div>
    <div class="vgrid vgrid--row">${VIDEOS.filter(x => x.store === v.store && x !== v).slice(0, 6).map(vidTile).join("")}</div></section>`;
  const stage = $("#stage"), pp = $("#pp");
  pp.onclick = () => { const paused = stage.classList.toggle("is-paused"); pp.setAttribute("aria-label", paused ? "Reproduzir" : "Pausar"); };
}

function profilePage(handle, tab) {
  const p = findPerson(handle); if (!p) return notFound("Perfil não encontrado", "Confira o @ digitado.");
  const me = user?.id === p.id;
  setTitle(`${p.nome} (@${p.handle})`);
  const priv = p.priv || {};
  const locked = !me && priv.publico === false;
  const canLikes = me || priv.curtidas !== false, canStores = me || priv.lojas !== false;
  const tabs = [["curtidos", "Curtidos", p.curtidos.length, canLikes], ["lojas", "Lojas", p.segue.length, canStores], ["seguidores", "Seguidores", followersOf(p.id).length, true], ["seguindo", "Seguindo", followingOf(p).length, true]].filter(t => t[3]);
  const cur = tabs.find(t => t[0] === tab)?.[0] || tabs[0][0];
  const base = `#/u/${esc(p.handle)}`;
  let body = "";
  if (locked) body = emptyBox("Este perfil é privado", `${esc(firstName(p.nome))} escolheu não mostrar a atividade.`);
  else if (cur === "curtidos") { const l = p.curtidos.map(i => VID.get(i)).filter(Boolean); body = l.length ? `<div class="vgrid">${l.map(vidTile).join("")}</div>` : emptyBox("Nenhum vídeo curtido", me ? "Os vídeos que você curtir aparecem aqui." : "Ainda não há curtidas por aqui.", me ? `<a class="btn btn--ink" href="#/videos">Ver vídeos</a>` : ""); }
  else if (cur === "lojas") body = p.segue.length ? `<ul class="slist">${p.segue.filter(s => STORES[s]).map(storeRow).join("")}</ul>` : emptyBox("Nenhuma loja seguida", "As lojas seguidas aparecem aqui.");
  else { const l = cur === "seguidores" ? followersOf(p.id) : followingOf(p); body = l.length ? `<ul class="people">${l.map(personRow).join("")}</ul>` : emptyBox(cur === "seguidores" ? "Nenhum seguidor ainda" : "Ainda não segue ninguém", "Perfis aparecem aqui quando houver conexões."); }
  const c = capaColor(p);
  main.innerHTML = `
  <section class="prof" style="--capa:${c}">
    <div class="prof__capa" aria-hidden="true"></div>
    <div class="prof__hd">
      ${pAv(p, "pav--xl")}
      <div class="prof__id"><h1>${esc(p.nome)}</h1><p class="prof__h">@${esc(p.handle)}${p.demo ? ` <span class="badge">Perfil de exemplo</span>` : ""}</p>${p.bio ? `<p class="prof__bio">${esc(p.bio)}</p>` : me ? `<p class="prof__bio muted">Você ainda não escreveu uma bio.</p>` : ""}</div>
      <div class="prof__act">${me ? `<a class="btn btn--ghost btn--sm" href="#/conta/perfil">Editar perfil</a>` : personFollowBtn(p)}</div>
    </div>
    <dl class="prof__nums">
      <div><dt>Seguidores</dt><dd data-fol-count="${esc(p.id)}">${followersOf(p.id).length}</dd></div>
      <div><dt>Seguindo</dt><dd data-ing-count="${esc(p.id)}">${followingOf(p).length}</dd></div>
      <div><dt>Curtidos</dt><dd${me ? " data-my-likes" : ""}>${canLikes && !locked ? p.curtidos.length : "—"}</dd></div>
      <div><dt>Lojas</dt><dd${me ? " data-my-stores" : ""}>${canStores && !locked ? p.segue.length : "—"}</dd></div>
    </dl>
  </section>
  ${locked ? "" : `<nav class="tabs" aria-label="Seções do perfil">${tabs.map(([k, l, n]) => `<a href="${base}/${k}"${k === cur ? ' aria-current="page"' : ""}>${l} <span>${n}</span></a>`).join("")}</nav>`}
  <div class="prof__body">${body}</div>`;
}

/* ——— roteador ——— */
let lastPath = "";
function route() {
  const { parts, q } = parseHash();
  const path = parts.join("/");
  if (path !== lastPath) shown = 24;
  const [a, b] = parts;
  paintRail(a === "c" ? b : null);
  $$(".tabbar [data-tab]").forEach(t => t.toggleAttribute("aria-current", t.dataset.tab === (a || "home")));
  $$(".tabbar [aria-current]").forEach(t => t.setAttribute("aria-current", "page"));

  if (!a) home();
  else if (a === "c" && DEP[b]) { setTitle(DEP[b].label); listing({ title: DEP[b].label, crumbs: [`<span>${esc(DEP[b].label)}</span>`], base: ALL.filter(p => p.d === b) }); }
  else if (a === "busca") {
    const term = q.get("q") || ""; qIn.value = term;
    setTitle(`Busca: ${term}`);
    listing({ title: term ? `Resultados para “${esc(term)}”` : "Todos os produtos", crumbs: ["<span>Busca</span>"], base: search(term), q: term, scopeDep: true });
  }
  else if (a === "cupons") { setTitle("Cupons"); listing({ title: "Cupons e ofertas", crumbs: ["<span>Cupons</span>"], base: ALL.filter(p => pct(p) >= 5), scopeDep: true }); }
  else if (a === "letra" && /^[a-z]$/i.test(b || "")) {
    const L = b.toLowerCase(); setTitle(`Produtos com ${L.toUpperCase()}`);
    listing({ title: `Produtos que começam com “${L.toUpperCase()}”`, crumbs: ["<span>Letra inicial</span>"], base: ALL.filter(p => norm(p.n).startsWith(L)), scopeDep: true });
  }
  else if (a === "ofertas") { setTitle("Ofertas"); listing({ title: "Ofertas", crumbs: ["<span>Ofertas</span>"], base: ALL.filter(p => pct(p) >= 5), scopeDep: true }); }
  else if (a === "loja" && (b === "nix-gold" || b === "orbizzy")) {
    const nix = b === "nix-gold"; const t = nix ? "Nix Gold · loja oficial" : "Loja Orbizzy"; setTitle(t);
    listing({ title: t, crumbs: ["<span>Lojas</span>"], base: ALL.filter(p => /nix/i.test(p.sl) === nix), scopeDep: true, head: storeHead(b) });
  }
  else if (a === "p" && b) product(b);
  else if (a === "carrinho") cartPage();
  else if (a === "checkout") checkout();
  else if (a === "pedido" && b) orderDone(b);
  else if (a === "conta") account(b, parts[2]);
  else if (a === "videos") videosPage(q);
  else if (a === "video" && b) videoPage(b);
  else if (a === "u" && b) profilePage(b, parts[2]);
  else if (PAGES[a]) page(a);
  else notFound();

  if (path !== lastPath) { window.scrollTo(0, 0); if (lastPath !== "" || parts.length) main.focus({ preventScroll: true }); }
  lastPath = path;
  if (a !== "busca") qIn.value = "";
}

/* ——— início ——— */
$("#year").textContent = new Date().getFullYear();
paintCount(); paintCep(); paintUser();
if (!ALL.length) { main.innerHTML = `<div class="empty"><h1 style="font-size:24px">Não foi possível carregar o catálogo</h1><p>Recarregue a página. Se continuar, tente mais tarde.</p><button class="btn btn--ink" onclick="location.reload()">Recarregar</button></div>`; return; }
window.addEventListener("hashchange", route);
route();
})();
