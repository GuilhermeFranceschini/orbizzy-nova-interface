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
let user = store.get("user", null);
let orders = store.get("orders", []);
let cep = store.get("cep", "");
cart = cart.filter(l => BY_ID.has(l.id));

function saveCart() { store.set("cart", cart); paintCount(); }
function paintCount() {
  const n = cart.reduce((a, l) => a + l.qty, 0);
  for (const el of [$("#cartCount"), $("#cartCount2")]) { el.textContent = n > 99 ? "99+" : n; el.dataset.n = n; }
  $(".hd__cart").setAttribute("aria-label", `Carrinho, ${n} ${n === 1 ? "item" : "itens"}`);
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
}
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
function paintCep() { $("#cepLabel").textContent = cep ? `CEP ${cep.slice(0, 5)}-${cep.slice(5)}` : "Informe seu CEP"; }
function openCep() { cepIn.value = cep ? `${cep.slice(0, 5)}-${cep.slice(5)}` : ""; cepMsg.textContent = ""; cepMsg.className = "fld__msg"; cepIn.removeAttribute("aria-invalid"); cepDlg.showModal(); cepIn.focus(); }
$("#cepBtn").onclick = openCep;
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

/* ——— cliques delegados ——— */
document.addEventListener("click", e => {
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

  ${seen.length ? shelf("Vistos por você", "Continue de onde parou.", seen, "#/conta/historico") : ""}
  ${shelf("Preço abaixo do anterior", "Produtos com o preço atual menor que o preço de referência do vendedor.", deals, "#/ofertas")}
  ${shelf("Mais vendidos", "", best, "#/c/celulares?ordem=vendidos")}

  <section class="sec" aria-labelledby="h-lojas">
    <div class="sec__hd"><div><h2 id="h-lojas">Lojas na Orbizzy</h2></div></div>
    <div class="stores">
      <a class="store" href="#/loja/orbizzy"><span class="sym"><img src="img/simbolo.svg?v=2" alt=""></span><div><h3>Orbizzy</h3><p>${ALL.length - nix} produtos · loja da casa</p></div></a>
      <a class="store" href="#/loja/nix-gold"><img src="assets/nixgold-logo.jpg" alt=""><div><h3>Nix Gold</h3><p>${nix} produtos · loja oficial</p></div></a>
    </div>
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
function listing({ title, crumbs, base, q, scopeDep }) {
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
  $("#more") && ($("#more").onclick = () => { shown += 24; const y = scrollY; listing({ title, crumbs, base, q, scopeDep }); scrollTo(0, y); $("#grid .card:nth-child(" + (shown - 23) + ") a")?.focus({ preventScroll: true }); });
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
        <div class="seller">${nix ? `<img src="assets/nixgold-logo.jpg" alt="">` : `<span class="sym"><img src="img/simbolo.svg?v=2" alt="" width="44" height="44"></span>`}<p>Vendido por <b>${nix ? "Nix Gold · loja oficial" : "Orbizzy"}</b><a href="#/loja/${nix ? "nix-gold" : "orbizzy"}">Ver outros produtos</a></p></div>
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
  const a = ck.addr;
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
      ck.addr = fd; store.set("addr", fd);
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
      orders.unshift({ id, at: Date.now(), items: cart.map(l => ({ ...l })), total: t.tot, pay: ck.pay, addr: ck.addr });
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

/* conta */
function account(sub) {
  setTitle("Minha conta");
  if (!user) {
    main.innerHTML = `<div class="cart" style="grid-template-columns:minmax(0,520px)">
      <form class="panel" id="fUser" novalidate>
        <h1 style="font-size:26px;font-weight:900">Entre ou crie sua conta</h1>
        <p class="muted">Nesta versão a conta é local: fica guardada só neste navegador, sem senha e sem envio de dados.</p>
        <label class="fld__lbl" for="uNome">Seu nome</label><input class="fld" id="uNome" name="nome" autocomplete="given-name" required>
        <label class="fld__lbl" for="uMail">E-mail</label><input class="fld" id="uMail" name="email" type="email" autocomplete="email" required>
        <p class="fld__msg err" id="uMsg" role="alert"></p>
        <button class="btn btn--y btn--block" type="submit">Continuar</button>
      </form></div>`;
    $("#fUser").addEventListener("submit", e => {
      e.preventDefault();
      const f = e.target, nome = f.nome.value.trim(), email = f.email.value.trim();
      f.nome.toggleAttribute("aria-invalid", !nome); f.email.toggleAttribute("aria-invalid", !/^\S+@\S+\.\S+$/.test(email));
      if (!nome) { $("#uMsg").textContent = "Digite seu nome."; return f.nome.focus(); }
      if (!/^\S+@\S+\.\S+$/.test(email)) { $("#uMsg").textContent = "Confira o e-mail."; return f.email.focus(); }
      user = { nome, email }; store.set("user", user); paintUser(); route();
    });
    return;
  }
  const sec = sub || "resumo";
  const favList = [...favs].map(id => BY_ID.get(id)).filter(Boolean);
  const histList = hist.map(id => BY_ID.get(id)).filter(Boolean);
  const nav = [["resumo", "Resumo", ""], ["pedidos", "Compras", orders.length], ["favoritos", "Favoritos", favList.length], ["historico", "Histórico", histList.length], ["dados", "Meus dados", ""]];
  const orderList = list => list.length ? list.map(o => `<div class="order"><div><h3>Pedido ${esc(o.id)}</h3><p>${new Date(o.at).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })} · ${money(o.total)}</p></div><span class="badge">Simulado</span><div class="thumbs">${o.items.map(l => { const p = BY_ID.get(l.id); return p ? `<a href="#/p/${encodeURIComponent(p.id)}" aria-label="${esc(p.n)}"><img src="${esc(p.i)}" alt=""></a>` : ""; }).join("")}</div></div>`).join("") : `<p class="muted">Você ainda não fez nenhuma compra. <a href="#/">Explorar produtos</a></p>`;
  let body = "";
  if (sec === "resumo") body = `
    <div class="stats"><a class="stat" href="#/conta/pedidos"><b>${orders.length}</b><span>compras</span></a><a class="stat" href="#/conta/favoritos"><b>${favList.length}</b><span>favoritos</span></a><a class="stat" href="#/carrinho"><b>${cart.reduce((a, l) => a + l.qty, 0)}</b><span>no carrinho</span></a></div>
    <section class="panel"><h2>Últimas compras</h2>${orderList(orders.slice(0, 3))}</section>
    ${histList.length ? `<section class="sec"><div class="sec__hd"><h2>Vistos recentemente</h2><a class="more" href="#/conta/historico">Ver tudo</a></div><div class="shelf">${histList.slice(0, 8).map(card).join("")}</div></section>` : ""}`;
  else if (sec === "pedidos") body = `<section class="panel"><h2>Compras</h2>${orderList(orders)}</section>`;
  else if (sec === "favoritos") body = favList.length ? `<h2 style="margin-bottom:12px">Favoritos</h2><div class="grid">${favList.map(card).join("")}</div>` : `<div class="empty"><h2>Nenhum favorito ainda</h2><p>Toque no coração de um produto para guardá-lo aqui.</p><a class="btn btn--ink" href="#/">Explorar produtos</a></div>`;
  else if (sec === "historico") body = histList.length ? `<div class="sec__hd"><h2>Histórico</h2><button class="linkbtn" id="clrHist">Limpar histórico</button></div><div class="grid">${histList.map(card).join("")}</div>` : `<div class="empty"><h2>Histórico vazio</h2><p>Os produtos que você abrir aparecem aqui.</p></div>`;
  else body = `<form class="panel" id="fDados" novalidate><h2>Meus dados</h2>
      <label class="fld__lbl" for="dNome">Nome</label><input class="fld" id="dNome" name="nome" value="${esc(user.nome)}" required>
      <label class="fld__lbl" for="dMail">E-mail</label><input class="fld" id="dMail" name="email" type="email" value="${esc(user.email)}" required>
      <p class="fld__msg" id="dMsg" role="status"></p>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn--ink" type="submit">Salvar</button><button class="btn btn--ghost" type="button" id="logout">Sair desta conta</button></div></form>`;

  main.innerHTML = `<div class="acc">
    <aside>
      <div class="acc__me"><div class="acc__av" aria-hidden="true">${esc(user.nome[0].toUpperCase())}</div><h2>Olá, ${esc(user.nome.split(" ")[0])}</h2><p>${esc(user.email)}</p></div>
      <ul class="acc__nav">${nav.map(([k, l, n]) => `<li><a href="#/conta${k === "resumo" ? "" : "/" + k}" ${k === sec ? 'aria-current="page"' : ""}>${l}<span class="n">${n}</span></a></li>`).join("")}</ul>
    </aside>
    <div style="min-width:0"><h1 class="sr">Minha conta — ${nav.find(x => x[0] === sec)?.[1] || ""}</h1>${body}</div>
  </div>`;
  $("#clrHist") && ($("#clrHist").onclick = () => { hist = []; store.set("hist", hist); account("historico"); });
  const fd = $("#fDados");
  if (fd) {
    fd.addEventListener("submit", e => { e.preventDefault(); const nome = fd.nome.value.trim(), email = fd.email.value.trim(); if (!nome || !/^\S+@\S+\.\S+$/.test(email)) { $("#dMsg").className = "fld__msg err"; $("#dMsg").textContent = "Confira nome e e-mail."; return; } user = { nome, email }; store.set("user", user); paintUser(); $("#dMsg").className = "fld__msg ok"; $("#dMsg").textContent = "Dados salvos."; });
    $("#logout").onclick = () => { user = null; store.set("user", null); paintUser(); location.hash = "#/"; toast("Você saiu da conta"); };
  }
}
function paintUser() { $("#accLabel").textContent = user ? user.nome.split(" ")[0] : "Entrar"; }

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
  else if (a === "ofertas") { setTitle("Ofertas"); listing({ title: "Ofertas", crumbs: ["<span>Ofertas</span>"], base: ALL.filter(p => pct(p) >= 5), scopeDep: true }); }
  else if (a === "loja" && (b === "nix-gold" || b === "orbizzy")) {
    const nix = b === "nix-gold"; const t = nix ? "Nix Gold · loja oficial" : "Loja Orbizzy"; setTitle(t);
    listing({ title: t, crumbs: ["<span>Lojas</span>"], base: ALL.filter(p => /nix/i.test(p.sl) === nix), scopeDep: true });
  }
  else if (a === "p" && b) product(b);
  else if (a === "carrinho") cartPage();
  else if (a === "checkout") checkout();
  else if (a === "pedido" && b) orderDone(b);
  else if (a === "conta") account(b);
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
