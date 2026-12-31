const WORDS = {
fr: ["Tu peux retourner dans Stellar", "Tu peux fermer cette page.", "Connexion annulée", "Retourne dans Stellar pour réessayer."],
en: ["You can go back to Stellar", "You can close this page.", "Sign-in cancelled", "Go back to Stellar to try again."],
es: ["Puedes volver a Stellar", "Puedes cerrar esta página.", "Inicio de sesión cancelado", "Vuelve a Stellar para intentarlo de nuevo."],
de: ["Du kannst zu Stellar zurück", "Du kannst diese Seite schließen.", "Anmeldung abgebrochen", "Geh zurück zu Stellar und versuche es erneut."]
};
const asked = /^#(fr|en|es|de)(-non)?$/.exec(location.hash);
const lang = asked ? asked[1] : "fr", off = Boolean(asked && asked[2]);
document.documentElement.lang = lang;
document.getElementById("what").textContent = WORDS[lang][off ? 2 : 0];
document.getElementById("next").textContent = WORDS[lang][off ? 3 : 1];
document.body.classList.toggle("off", off);
const sky = document.getElementById("sky"), g = sky.getContext("2d");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let stars = [], ratio = 1;
const fill = () => {
ratio = Math.min(devicePixelRatio || 1, 2);
sky.width = innerWidth * ratio;
sky.height = innerHeight * ratio;
stars = Array.from({ length: Math.round(innerWidth * innerHeight / 9000) }, () => ({ x: Math.random(), y: Math.random(), size: Math.random() < .16 ? 2 : 1, light: .15 + Math.random() * .45, speed: .6 + Math.random() * 1.2, from: Math.random() * 6.28 }));
};
const draw = (ms) => {
g.clearRect(0, 0, sky.width, sky.height);
g.fillStyle = "#fff";
for (const s of stars) {
g.globalAlpha = s.light * (.65 + .35 * Math.sin(ms / 1000 * s.speed + s.from));
g.fillRect(Math.round(s.x * sky.width), Math.round(s.y * sky.height), s.size * ratio, s.size * ratio);
}
if (!calm) requestAnimationFrame(draw);
};
addEventListener("resize", () => { fill(); if (calm) draw(0); });
fill();
requestAnimationFrame(draw);
