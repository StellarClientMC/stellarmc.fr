const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const lang = document.documentElement.lang;
const T = {
fr: { none: "Aucun avis pour l'instant. Laisse le premier.", rate: "Note : {n} sur 5", waiting: "En attente. Ton avis sera visible sur le site une fois validé.", public: "Ton avis est en ligne.", refused: "Ton avis n'a pas été retenu. Tu peux le modifier et le renvoyer.", stars: "Choisis une note.", short: "Écris au moins 10 caractères.", long: "Ton texte est trop long : 280 caractères au maximum.", words: "Un mot ne passe pas. Enlève les insultes et les mots crus, puis renvoie ton avis.", link: "Les liens, les adresses et les numéros ne sont pas acceptés.", code: "Le code et les balises ne sont pas acceptés.", slow: "Doucement : attends une minute avant de réessayer.", down: "Le serveur ne répond pas pour l'instant. Réessaie dans un moment.", kept: "Le serveur ne répond pas, ton avis n'est pas parti. Ton texte est toujours là : réessaie dans un moment.", signedOut: "Ta connexion a expiré. Écris ton pseudo pour envoyer ton avis.", name: "Écris un pseudo de 2 à 20 lettres ou chiffres.", pseudo: "Ce pseudo n'est pas accepté. Choisis-en un autre.", enough: "Trop d'avis sont partis de ta connexion aujourd'hui. Réessaie demain.", busy: "Beaucoup d'avis arrivent en ce moment. Réessaie dans une heure.", gone: "Ton avis est supprimé. Il peut encore s'afficher une minute.", sending: "Envoi…", send: "Envoyer" },
en: { none: "No reviews yet. Leave the first one.", rate: "Rating: {n} out of 5", waiting: "Waiting. Your review will show on the site once approved.", public: "Your review is online.", refused: "Your review was not accepted. You can edit it and send it again.", stars: "Choose a rating.", short: "Write at least 10 characters.", long: "Your text is too long: 280 characters at most.", words: "A word is not allowed. Remove insults and crude words, then send your review again.", link: "Links, addresses and phone numbers are not accepted.", code: "Code and tags are not accepted.", slow: "Easy: wait a minute before trying again.", down: "The server is not answering right now. Try again in a moment.", kept: "The server is not answering, your review was not sent. Your text is still here: try again in a moment.", signedOut: "Your sign-in has expired. Write a name to send your review.", name: "Write a name of 2 to 20 letters or digits.", pseudo: "This name is not accepted. Choose another one.", enough: "Too many reviews were sent from your connection today. Try again tomorrow.", busy: "Many reviews are coming in right now. Try again in an hour.", gone: "Your review is deleted. It may still show for a minute.", sending: "Sending…", send: "Send" },
es: { none: "Todavía no hay opiniones. Deja la primera.", rate: "Nota: {n} de 5", waiting: "Pendiente. Tu opinión se verá en la web cuando se apruebe.", public: "Tu opinión está publicada.", refused: "Tu opinión no se ha aceptado. Puedes cambiarla y enviarla otra vez.", stars: "Elige una nota.", short: "Escribe al menos 10 caracteres.", long: "Tu texto es demasiado largo: 280 caracteres como máximo.", words: "Hay una palabra que no se permite. Quita los insultos y las palabrotas y envía tu opinión otra vez.", link: "No se aceptan enlaces, direcciones ni números de teléfono.", code: "No se aceptan código ni etiquetas.", slow: "Tranquilo: espera un minuto antes de volver a intentarlo.", down: "El servidor no responde ahora mismo. Inténtalo en un momento.", kept: "El servidor no responde y tu opinión no se ha enviado. Tu texto sigue aquí: inténtalo en un momento.", signedOut: "Tu sesión ha caducado. Escribe un nombre para enviar tu opinión.", name: "Escribe un nombre de 2 a 20 letras o números.", pseudo: "Este nombre no se acepta. Elige otro.", enough: "Hoy se han enviado demasiadas opiniones desde tu conexión. Inténtalo mañana.", busy: "Están llegando muchas opiniones ahora mismo. Inténtalo dentro de una hora.", gone: "Tu opinión se ha borrado. Puede seguir viéndose un minuto.", sending: "Enviando…", send: "Enviar" },
de: { none: "Noch keine Meinungen. Schreib die erste.", rate: "Bewertung: {n} von 5", waiting: "Wartet auf Freigabe. Danach ist deine Meinung auf der Website zu sehen.", public: "Deine Meinung ist online.", refused: "Deine Meinung wurde nicht angenommen. Du kannst sie ändern und noch einmal senden.", stars: "Wähle eine Bewertung.", short: "Schreib mindestens 10 Zeichen.", long: "Dein Text ist zu lang: höchstens 280 Zeichen.", words: "Ein Wort ist nicht erlaubt. Entferne Beleidigungen und derbe Wörter und sende deine Meinung noch einmal.", link: "Links, Adressen und Telefonnummern sind nicht erlaubt.", code: "Code und Tags sind nicht erlaubt.", slow: "Langsam: warte eine Minute, bevor du es noch einmal versuchst.", down: "Der Server antwortet gerade nicht. Versuch es gleich noch einmal.", kept: "Der Server antwortet nicht, deine Meinung wurde nicht gesendet. Dein Text ist noch da: versuch es gleich noch einmal.", signedOut: "Deine Anmeldung ist abgelaufen. Schreib einen Namen, um deine Meinung zu senden.", name: "Schreib einen Namen mit 2 bis 20 Buchstaben oder Ziffern.", pseudo: "Dieser Name wird nicht angenommen. Wähle einen anderen.", enough: "Heute wurden zu viele Meinungen über deine Verbindung gesendet. Versuch es morgen wieder.", busy: "Gerade kommen viele Meinungen an. Versuch es in einer Stunde noch einmal.", gone: "Deine Meinung ist gelöscht. Sie kann noch eine Minute zu sehen sein.", sending: "Wird gesendet…", send: "Senden" }
}[lang] || {};
const t = (k, n) => (T[k] || k).replace("{n}", n);
async function call(p, body) {
try {
const r = await fetch("/api/shop/" + p, { credentials: "same-origin", cache: "no-store", signal: AbortSignal.timeout(15000), ...(body === undefined ? {} : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }) });
return { s: r.status, j: await r.json() };
} catch {
return { s: 0, j: {} };
}
}
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const star = $(".rv-rate .star");
function face(head, name) {
const el = make("span", "rv-head");
el.setAttribute("aria-hidden", "true");
try {
const rgb = atob(head);
if (rgb.length !== 192) throw 0;
const c = make("canvas"), px = new ImageData(8, 8);
c.width = c.height = 8;
for (let i = 0; i < 64; i++) px.data.set([rgb.charCodeAt(i * 3), rgb.charCodeAt(i * 3 + 1), rgb.charCodeAt(i * 3 + 2), 255], i * 4);
c.getContext("2d").putImageData(px, 0, 0);
el.append(c);
} catch {
el.textContent = name.slice(0, 1).toUpperCase();
}
return el;
}
function card(r) {
const li = make("li", "rv-card"), who = make("div", "rv-who"), id = make("p"), rate = make("span", "rv-stars");
const [y, m] = r.at.split("-").map(Number);
id.append(make("b", "", r.name), make("small", "", new Date(y, m - 1, 1).toLocaleDateString(lang, { month: "long", year: "numeric" })));
rate.setAttribute("role", "img");
rate.setAttribute("aria-label", t("rate", r.stars));
for (let i = 1; i <= 5; i++) { const s = star.cloneNode(true); s.classList.toggle("on", i <= r.stars); rate.append(s); }
who.append(face(r.head, r.name), id, rate);
const text = make("p", "rv-text", r.text);
text.dir = "auto";
li.append(who, text);
return li;
}
const valid = (r) => r && typeof r.name === "string" && typeof r.text === "string" && Number.isInteger(r.stars) && /^\d{4}-\d{2}$/.test(r.at);
const key = (r) => r.name + "\n" + r.text;
const SHOWN = 3;
const list = $("[data-rv-list]"), more = $("[data-rv-more]"), lede = $("[data-rv-lede]");
let pool = [], seen = new Set();
let own = null, me = "";
try { seen = new Set(JSON.parse(sessionStorage.getItem("stellar-seen") || "[]")); } catch {   }
function draw(first) {
const order = pool.map((r) => [first && key(r) === key(first) ? -1 : seen.has(key(r)) + Math.random(), r]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).slice(0, SHOWN);
if (order.some((r) => seen.has(key(r)))) seen = new Set();
order.forEach((r) => seen.add(key(r)));
try { sessionStorage.setItem("stellar-seen", JSON.stringify([...seen])); } catch {   }
list.replaceChildren(...order.map(card));
list.hidden = !order.length;
lede.hidden = order.length > 0;
more.hidden = pool.length <= SHOWN;
if (!order.length) lede.textContent = t("none");
}
more.addEventListener("click", () => {
const top = more.getBoundingClientRect().top;
list.setAttribute("aria-live", "polite");
draw();
scrollBy({ top: more.getBoundingClientRect().top - top, behavior: "instant" });
});
new IntersectionObserver(async ([e], o) => {
if (!e.isIntersecting) return;
o.disconnect();
const r = await call("reviews");
if (r.s !== 200 || !Array.isArray(r.j.list)) return;
pool = r.j.list.filter(valid);
if (own && own.state === "public" && !pool.some((o) => key(o) === key(own))) pool.unshift(own);
draw(own);
}, { rootMargin: "800px 0px" }).observe($("[data-reviews]"));
const dlg = $("[data-rv]"), form = $("form", dlg), text = $("[data-rv-text]"), pseudo = $("[data-rv-pseudo]"), sendBtn = $("[data-rv-send]"), msg = $("[data-rv-msg]");
function say(words, good = false) {
msg.textContent = words || "";
msg.classList.toggle("good", good);
if (words) msg.scrollIntoView({ block: "nearest" });
}
function show(pane) {
for (const p of $$("[data-rv-pane]", dlg)) p.hidden = p.dataset.rvPane !== pane;
dlg.dataset.on = pane;
}
const count = () => { $("[data-rv-count]").textContent = text.value.length + " / 280"; };
text.addEventListener("input", count);
const rating = (n) => { for (const r of $$("input[name=stars]", form)) r.checked = +r.value === n; };
function signed() {
$("[data-rv-name]").textContent = me;
for (const e of $$("[data-rv-guest]", form)) e.hidden = !!me;
$("[data-rv-member]", form).hidden = !me;
}
function write(from) {
signed();
$("[data-rv-cancel]").hidden = !own;
if (from) { rating(from.stars); text.value = from.text; if (from.name) pseudo.value = from.name; }
count();
show("form");
($("input[name=stars]:checked", form) || $("input[name=stars]", form)).focus();
}
function mine() {
$("[data-rv-own]").replaceChildren(card(own));
$("[data-rv-acts]").hidden = false;
$("[data-rv-sure]").hidden = true;
show("mine");
say(t(own.state), own.state === "public");
}
async function open() {
if (!dlg.open) dlg.showModal();
say("");
show("load");
const r = await call("review");
if (r.s !== 200) { show("down"); say(t(r.s === 429 ? "slow" : "down")); return; }
me = r.j.me ? r.j.me.name : "";
own = valid(r.j.review) ? r.j.review : null;
if (own) mine();
else write();
}
$("[data-rv-open]").addEventListener("click", open);
$("[data-rv-again]").addEventListener("click", open);
$("[data-rv-close]").addEventListener("click", () => dlg.close());
dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
form.addEventListener("submit", async (e) => {
e.preventDefault();
const stars = +new FormData(form).get("stars");
if (!stars) { say(t("stars")); $("input[name=stars]", form).focus(); return; }
if (!me && pseudo.value.trim().length < 2) { say(t("name")); pseudo.focus(); return; }
if (text.value.trim().length < 10) { say(t("short")); text.focus(); return; }
say("");
sendBtn.disabled = true;
sendBtn.textContent = t("sending");
const r = await call("review", { stars, text: text.value, ...(me ? {} : { name: pseudo.value }) });
sendBtn.disabled = false;
sendBtn.textContent = t("send");
if (r.s === 200 && valid(r.j.review)) {
forget();
own = r.j.review;
if (own.state === "public") { pool.unshift(own); draw(own); }
mine();
$("[data-rv-edit]").focus();
} else if (r.s === 401) { me = ""; signed(); say(t("signedOut")); pseudo.focus(); }
else if (r.s === 400 && ["name", "pseudo"].includes(r.j.error)) { say(t(r.j.error)); pseudo.focus(); }
else if (r.s === 429 && ["enough", "busy"].includes(r.j.error)) say(t(r.j.error));
else if (r.s === 400 && ["stars", "short", "long", "link", "code", "words"].includes(r.j.error)) { say(t(r.j.error)); text.focus(); }
else say(t(r.s === 413 ? "long" : r.s === 429 ? "slow" : "kept"));
});
$("[data-rv-cancel]").addEventListener("click", mine);
$("[data-rv-edit]").addEventListener("click", () => { say(""); write(own); });
function forget() {
if (!own || !pool.some((r) => key(r) === key(own))) return;
pool = pool.filter((r) => key(r) !== key(own));
draw();
}
const sure = (on) => { $("[data-rv-acts]").hidden = on; $("[data-rv-sure]").hidden = !on; $(on ? "[data-rv-yes]" : "[data-rv-delete]").focus(); };
$("[data-rv-delete]").addEventListener("click", () => sure(true));
$("[data-rv-keep]").addEventListener("click", () => sure(false));
$("[data-rv-yes]").addEventListener("click", async (e) => {
e.target.disabled = true;
const r = await call("review/delete", {});
e.target.disabled = false;
if (r.s === 401) return open();
if (r.s !== 200) return say(t(r.s === 429 ? "slow" : "down"));
forget();
own = null;
write({ stars: 0, text: "" });
say(t("gone"), true);
});
