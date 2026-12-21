import { turns } from "./turn.js?v=f3827c11";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const API = "/api/shop/";
const lang = document.documentElement.lang;
const T = {
fr: { add: "Ajouter au panier", inCart: "Dans le panier", owned: "Possédé", remove: "Retirer", ends: "Nouvelles promos dans {d}", days: "{n} j", hours: "{n} h", signIn: "Ouvre la boutique depuis le jeu pour payer ton panier.", missing: "Il te manque {n} Stellars. Achète un pack juste au-dessus.", done: "C'est à toi ! Tes cosmétiques sont déjà dans le client.", ownedErr: "Tu as déjà un de ces cosmétiques : il a été retiré du panier.", expired: "Ce lien a déjà servi ou a expiré : rouvre la boutique depuis le jeu.", error: "Le paiement n'a pas pu se faire. Réessaie dans un instant.", pay: "Payer en Stellars", down: "La boutique ne répond pas pour l'instant. Réessaie dans un moment : rien n'a été payé.", signedOut: "Ta connexion a expiré. Rouvre la boutique depuis le jeu pour te reconnecter.", slow: "Doucement : attends quelques secondes avant de réessayer." },
en: { add: "Add to cart", inCart: "In your cart", owned: "Owned", remove: "Remove", ends: "New deals in {d}", days: "{n} d", hours: "{n} h", signIn: "Open the shop from the game to pay for your cart.", missing: "You need {n} more Stellars. Get a pack just above.", done: "It's yours! Your cosmetics are already in the client.", ownedErr: "You already own one of these cosmetics: it was taken out of the cart.", expired: "This link was already used or has expired: open the shop again from the game.", error: "The payment could not go through. Try again in a moment.", pay: "Pay with Stellars", down: "The shop is not answering right now. Try again in a moment: nothing was paid.", signedOut: "Your sign-in has expired. Open the shop again from the game to sign back in.", slow: "Easy: wait a few seconds before trying again." },
es: { add: "Añadir al carrito", inCart: "En el carrito", owned: "Tuyo", remove: "Quitar", ends: "Nuevas ofertas en {d}", days: "{n} d", hours: "{n} h", signIn: "Abre la tienda desde el juego para pagar tu carrito.", missing: "Te faltan {n} Stellars. Compra un pack justo arriba.", done: "¡Es tuyo! Tus cosméticos ya están en el cliente.", ownedErr: "Ya tienes uno de estos cosméticos: se ha quitado del carrito.", expired: "Este enlace ya se usó o ha caducado: vuelve a abrir la tienda desde el juego.", error: "No se pudo hacer el pago. Inténtalo de nuevo en un momento.", pay: "Pagar con Stellars", down: "La tienda no responde ahora mismo. Inténtalo en un momento: no se ha pagado nada.", signedOut: "Tu sesión ha caducado. Vuelve a abrir la tienda desde el juego para conectarte.", slow: "Tranquilo: espera unos segundos antes de volver a intentarlo." },
de: { add: "In den Warenkorb", inCart: "Im Warenkorb", owned: "Gehört dir", remove: "Entfernen", ends: "Neue Angebote in {d}", days: "{n} T", hours: "{n} Std", signIn: "Öffne den Shop im Spiel, um deinen Warenkorb zu bezahlen.", missing: "Dir fehlen {n} Stellars. Hol dir oben ein Paket.", done: "Gehört dir! Deine Kosmetik ist schon im Client.", ownedErr: "Du besitzt schon eine dieser Kosmetiken: sie wurde aus dem Warenkorb genommen.", expired: "Dieser Link wurde schon benutzt oder ist abgelaufen: öffne den Shop erneut im Spiel.", error: "Die Zahlung hat nicht geklappt. Versuch es gleich noch einmal.", pay: "Mit Stellars bezahlen", down: "Der Shop antwortet gerade nicht. Versuch es gleich noch einmal: es wurde nichts bezahlt.", signedOut: "Deine Anmeldung ist abgelaufen. Öffne den Shop erneut im Spiel, um dich wieder anzumelden.", slow: "Langsam: warte ein paar Sekunden, bevor du es noch einmal versuchst." }
}[lang] || {};
const t = (k, v = {}) => (T[k] || k).replace(/\{(\w+)\}/g, (m, n) => v[n] ?? m);
const nf = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
let state = { me: null, items: {}, deals: [], ends: 0 };
let cart = [];
try { cart = JSON.parse(localStorage.getItem("stellar-cart") || "[]").filter((i) => typeof i === "string").slice(0, 60); } catch { cart = []; }
const save = () => { try { localStorage.setItem("stellar-cart", JSON.stringify(cart)); } catch {   } };
async function call(p, body) {
const r = await fetch(API + p, body === undefined ? { credentials: "same-origin" } : { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
let j = {};
try { j = await r.json(); } catch {   }
return { s: r.status, j };
}
const cards = $$("[data-item]");
const card = (id) => cards.find((c) => c.dataset.item === id);
const nameOf = (id) => { const c = card(id); return c ? $(".sitem-txt b", c).textContent : id; };
const turnOf = (id) => { const c = card(id); const t = c && $("[data-film] img, .r3d img", c); return t ? t.currentSrc || t.src : ""; };
const priceOf = (id) => (state.items[id] ? state.items[id].price : Number(($("[data-price]", card(id) || document) || {}).textContent?.replace(/\s/g, "")) || 0);
function paintCards() {
const owned = new Set(state.me ? state.me.owned : []);
for (const c of cards) {
const id = c.dataset.item, it = state.items[id];
if (it) {
$("[data-price]", c).textContent = nf(it.price);
const base = $("[data-base]", c);
base.textContent = nf(it.base);
base.hidden = it.price === it.base;
$("[data-deal]", c).hidden = it.price === it.base;
}
const b = $("[data-add]", c);
const mine = owned.has(id) || owned.has("*");
const inCart = cart.includes(id);
b.disabled = mine || (Object.keys(state.items).length > 0 && !it);
b.classList.toggle("on", inCart);
$("span", b).textContent = mine ? t("owned") : inCart ? t("inCart") : t("add");
c.classList.toggle("mine", mine);
$("[data-owned]", c).hidden = !mine;
}
}
function paintDeals() {
const box = $("[data-deals]"), list = $("[data-deal-list]");
if (!state.deals.length) return;
list.replaceChildren(...state.deals.map((id) => card(id)).filter(Boolean).map((c) => {
const copy = c.cloneNode(true);
copy.removeAttribute("id");
$$("[data-film]", copy).forEach((t) => { delete t.dataset.live; t.classList.remove("on", "turning"); $$("video", t).forEach((v) => v.remove()); });
return copy;
}));
box.hidden = false;
turns(list);
const left = Math.max(0, state.ends - Date.now()), d = Math.floor(left / 86400000), h = Math.floor(left / 3600000) % 24;
$("[data-ends]").textContent = t("ends", { d: (d ? t("days", { n: d }) + " " : "") + t("hours", { n: h }) });
bindAdd(list);
}
let faceFor = "";
async function showFace(me) {
const el = $("[data-face]");
if (faceFor === me.uuid + me.face) return;
faceFor = me.uuid + me.face;
el.classList.remove("photo");
el.textContent = (me.name || "?").slice(0, 1).toUpperCase();
try {
const r = await fetch(`/api/shop/face?u=${me.uuid}&t=${me.face || 0}`, { credentials: "same-origin" });
if (!r.ok) return;
const kind = r.headers.get("x-face");
const img = await createImageBitmap(await r.blob());
const c = document.createElement("canvas");
c.width = c.height = 64;
const g = c.getContext("2d");
g.imageSmoothingEnabled = kind === "photo";
if (kind === "skin") {
if (img.width < 64 || img.height < 32) return;
g.drawImage(img, 8, 8, 8, 8, 0, 0, 64, 64);
g.drawImage(img, 40, 8, 8, 8, 0, 0, 64, 64);
} else g.drawImage(img, 0, 0, 64, 64);
el.textContent = "";
el.classList.toggle("photo", kind === "photo");
el.appendChild(c);
} catch {   }
}
function accAlert(text, info) {
const a = $("[data-acc-alert]");
a.textContent = text || "";
a.hidden = !text;
a.classList.toggle("info", !!info);
}
function paintAccount() {
const me = state.me;
$("[data-out]").hidden = !!me;
$("[data-in]").hidden = !me;
if (me) {
$("[data-name]").textContent = me.name;
showFace(me);
$("[data-balance]").textContent = nf(me.stellars);
}
}
const dlg = $("[data-cart]");
function paintCart(msg = "", good = false) {
cart = cart.filter((id) => !Object.keys(state.items).length || state.items[id]);
save();
$("[data-cart-count]").textContent = cart.length;
$("[data-cart-open]").classList.toggle("full", cart.length > 0);
const list = $("[data-cart-list]");
list.replaceChildren(...cart.map((id) => {
const li = document.createElement("li");
const pic = document.createElement("span"); pic.className = "cart-pic";
if (turnOf(id)) { pic.style.backgroundImage = `url("${turnOf(id)}")`; pic.style.backgroundSize = "cover"; }
const n = document.createElement("b"); n.textContent = nameOf(id);
const p = document.createElement("span"); p.className = "cart-price"; p.textContent = nf(priceOf(id));
const x = document.createElement("button"); x.type = "button"; x.className = "link small"; x.textContent = t("remove");
x.addEventListener("click", () => { cart = cart.filter((i) => i !== id); paintCart(); paintCards(); });
li.append(pic, n, p, x);
return li;
}));
const total = cart.reduce((s, id) => s + priceOf(id), 0);
$("[data-cart-empty]").hidden = cart.length > 0;
$("[data-cart-sum]").hidden = !cart.length;
$("[data-cart-total]").textContent = nf(total);
$("[data-cart-bal]").hidden = !state.me;
if (state.me) $("[data-cart-have]").textContent = nf(state.me.stellars);
const pay = $("[data-cart-pay]");
pay.disabled = !cart.length || !state.me || state.me.stellars < total;
const m = $("[data-cart-msg]");
const say = msg || (cart.length && !state.me ? t("signIn") : cart.length && state.me.stellars < total ? t("missing", { n: nf(total - state.me.stellars) }) : "");
m.textContent = say;
m.hidden = !say;
m.classList.toggle("good", good);
}
function fly(button) {
const fab = $("[data-cart-open]");
const bump = () => { fab.classList.remove("bump"); void fab.offsetWidth; fab.classList.add("bump"); };
const host = button.closest("[data-item]");
const pic = host && $("[data-film], .r3d", host);
if (!pic || matchMedia("(prefers-reduced-motion: reduce)").matches) return bump();
const a = pic.getBoundingClientRect(), b = fab.getBoundingClientRect();
const ghost = pic.cloneNode(true);
ghost.className = pic.className + " flying";
ghost.removeAttribute("data-film");
$$("video", ghost).forEach((v) => v.remove());
Object.assign(ghost.style, { left: a.left + "px", top: a.top + "px", width: a.width + "px", height: a.height + "px" });
document.body.appendChild(ghost);
const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
ghost.animate([
{ transform: "translate(0, 0) scale(1)", opacity: 1, borderRadius: "16px" },
{ transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 120}px) scale(.55) rotate(-8deg)`, opacity: 1, borderRadius: "40px", offset: 0.5 },
{ transform: `translate(${dx}px, ${dy}px) scale(.08) rotate(-20deg)`, opacity: 0.4, borderRadius: "50%" }
], { duration: 720, easing: "cubic-bezier(.55, .05, .55, .95)" }).onfinish = () => {
ghost.remove();
bump();
const plus = document.createElement("span");
plus.className = "cart-plus";
plus.textContent = "+1";
fab.appendChild(plus);
setTimeout(() => plus.remove(), 900);
};
}
function bindAdd(root = document) {
$$("[data-add]", root).forEach((b) => {
if (b.dataset.bound) return;
b.dataset.bound = "1";
b.addEventListener("click", () => {
const id = b.dataset.add;
cart = cart.includes(id) ? cart.filter((i) => i !== id) : [...cart, id];
paintCart(); paintCards();
if (cart.includes(id)) fly(b);
});
});
}
bindAdd();
$("[data-cart-open]").addEventListener("click", () => { paintCart(); dlg.showModal(); });
$("[data-cart-close]").addEventListener("click", () => dlg.close());
dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
$("[data-cart-clear]").addEventListener("click", () => { cart = []; paintCart(); paintCards(); });
$("[data-cart-pay]").addEventListener("click", async () => {
const pay = $("[data-cart-pay]");
pay.disabled = true;
const r = await call("buy", { items: cart });
if (r.s === 200) {
state.me.stellars = r.j.stellars;
state.me.owned = r.j.owned;
cart = [];
paintAccount(); paintCards(); paintCart(t("done"), true);
} else if (r.s === 402) {
if (state.me) state.me.stellars = r.j.stellars;
paintAccount(); paintCart();
} else if (r.s === 409) {
await load();
paintCart(t("ownedErr"));
} else if (r.s === 401) {
state.me = null;
paintAccount(); paintCart(t("signIn")); accAlert(t("signedOut"), true);
} else if (r.s === 429) paintCart(t("slow"));
else paintCart(t("error"));
});
$("[data-logout]").addEventListener("click", async () => {
await call("logout", {});
state.me = null;
paintAccount(); paintCards(); paintCart();
});
const who = $("[data-who]");
const W = {
fr: { check: "Vérification…", unknown: "Ce pseudo n'existe pas dans Minecraft.", bad: "Un pseudo fait de 3 à 16 lettres, chiffres ou _.", down: "Impossible de vérifier pour l'instant. Réessaie dans un instant.", found: "Trouvé : {n}. Ouverture du paiement…" },
en: { check: "Checking…", unknown: "This name does not exist in Minecraft.", bad: "A name is 3 to 16 letters, digits or _.", down: "Cannot check right now. Try again in a moment.", found: "Found: {n}. Opening the payment…" },
es: { check: "Comprobando…", unknown: "Este nombre no existe en Minecraft.", bad: "Un nombre tiene de 3 a 16 letras, cifras o _.", down: "No se puede comprobar ahora. Inténtalo en un momento.", found: "Encontrado: {n}. Abriendo el pago…" },
de: { check: "Wird geprüft…", unknown: "Diesen Namen gibt es in Minecraft nicht.", bad: "Ein Name hat 3 bis 16 Buchstaben, Ziffern oder _.", down: "Gerade nicht prüfbar. Versuch es gleich noch einmal.", found: "Gefunden: {n}. Zahlung wird geöffnet…" }
}[lang] || {};
let buyLink = "";
$$("a[data-buy]").forEach((a) => a.addEventListener("click", (e) => {
e.preventDefault();
buyLink = a.getAttribute("href");
$("[data-who-pack]").textContent = $(".pack-name b", a.closest(".pack-row")).textContent;
$("[data-who-name]").value = state.me ? state.me.name : "";
$("[data-who-msg]").hidden = true;
who.showModal();
$("[data-who-name]").focus();
}));
$("[data-who-close]").addEventListener("click", () => who.close());
who.addEventListener("click", (e) => { if (e.target === who) who.close(); });
$("[data-who-form]").addEventListener("submit", async (e) => {
e.preventDefault();
const name = $("[data-who-name]").value.trim(), msg = $("[data-who-msg]"), go = $("[data-who-go]");
const say = (t, good) => { msg.textContent = t; msg.hidden = false; msg.classList.toggle("good", !!good); };
if (!/^[A-Za-z0-9_]{3,16}$/.test(name)) return say(W.bad);
go.disabled = true;
say(W.check);
const r = await fetch("/api/shop/player?name=" + encodeURIComponent(name)).then(async (x) => ({ s: x.status, j: await x.json().catch(() => ({})) })).catch(() => ({ s: 0 }));
go.disabled = false;
if (r.s === 404) return say(W.unknown);
if (r.s !== 200 || !/^[0-9a-f]{32}$/.test(r.j.uuid || "")) return say(W.down);
say(W.found.replace("{n}", r.j.name), true);
const url = new URL(buyLink);
if (url.hostname !== "buy.stripe.com") return;
url.searchParams.set("client_reference_id", r.j.uuid);
location.href = url.toString();
});
async function load() {
let ok = false;
try {
const r = await call("state");
if (r.s === 200 && r.j && r.j.items) { state = r.j; ok = true; }
} catch {   }
if (!ok) { accAlert(t("down")); state.me = null; }
else if ($("[data-acc-alert]").textContent === t("down")) accAlert("");
paintAccount(); paintCards(); paintDeals(); paintCart();
}
(async () => {
const code = /^#c=([A-Za-z0-9_-]{30,40})$/.exec(location.hash);
if (code) {
history.replaceState(null, "", location.pathname + location.search);
const r = await call("login", { code: code[1] }).catch(() => ({ s: 0 }));
if (r.s !== 200) accAlert(r.s === 0 || r.s >= 500 ? t("down") : t("expired"));
}
if (new URLSearchParams(location.search).has("merci")) $("[data-thanks]").hidden = false;
await load();
if (code) $("#stellars").scrollIntoView({ block: "start" });
})();
paintCart();
