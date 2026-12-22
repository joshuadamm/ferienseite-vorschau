{
const $ = id => document.getElementById(id);
const D = DATEN, MIN = D.mindestNaechte;

/* ---------- Datum ---------- */
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const tag = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const plus = (s, n) => { const d = tag(s); d.setDate(d.getDate() + n); return iso(d); };
const naechte = (a, b) => Math.round((tag(b) - tag(a)) / 864e5);
const lang = s => tag(s).toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "long", year: "numeric" });
const euro = n => n.toLocaleString("de-DE") + " €";
const heute = iso(new Date());
const ende = plus(heute, 548);

/* ---------- Zustand ---------- */
let von = null, bis = null, variante = D.variante, monat = tag(heute);
monat.setDate(1);

const belegt = s => D.belegt.some(b => s >= b.von && s < b.bis);
const alleFrei = (a, n) => { for (let i = 0; i < n; i++) if (belegt(plus(a, i))) return false; return true; };
const anreiseOk = s => s > heute && s <= ende && alleFrei(s, MIN);
const abreiseOk = s => von && s >= plus(von, MIN) && alleFrei(von, naechte(von, s));

/* ---------- Kalender ---------- */
function kalender() {
  const teil = versatz => {
    const m = new Date(monat.getFullYear(), monat.getMonth() + versatz, 1);
    const leer = (m.getDay() + 6) % 7, anzahl = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    let h = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map(t => `<span>${t}</span>`).join("") + "<i></i>".repeat(leer);
    for (let i = 1; i <= anzahl; i++) {
      const s = iso(new Date(m.getFullYear(), m.getMonth(), i));
      const waehltAbreise = von && !bis;
      const zuKurz = waehltAbreise && s > von && s < plus(von, MIN);
      const geht = !zuKurz && ((waehltAbreise && abreiseOk(s)) || anreiseOk(s));
      const voll = belegt(s) && s >= heute;
      const kl = [voll && !(waehltAbreise && abreiseOk(s)) && s !== bis ? "belegt" : "", s === von || s === bis ? "rand" : "", bis && s > von && s < bis ? "in" : ""].join(" ").trim();
      const wort = s === von ? "Anreise" : s === bis ? "Abreise" : voll && !geht ? "belegt" : geht ? "wählbar" : "nicht wählbar";
      h += `<button type="button" data-d="${s}" class="${kl}" ${geht || s === von || s === bis ? "" : "disabled"} aria-label="${lang(s)}, ${wort}">${i}</button>`;
    }
    return `<div class="monat"><h3>${m.toLocaleDateString("de-DE", { month: "long", year: "numeric" })}</h3><div class="tage">${h}</div></div>`;
  };
  $("kalender").innerHTML = teil(0) + teil(1);
  $("zurueck").disabled = iso(monat) <= heute;
  $("vor").disabled = iso(monat) >= ende;
  $("anleitung").textContent = !von ? `Tippen Sie auf Ihren Anreisetag. Der Mindestaufenthalt beträgt ${MIN} Nächte.`
    : !bis ? "Jetzt noch die Dauer wählen oder im Kalender auf den Abreisetag tippen."
    : "Ihr Zeitraum ist frei. Es fehlen nur noch wenige Angaben.";
}
function waehle(s) {
  if (von && !bis && abreiseOk(s)) bis = s;
  else if (anreiseOk(s)) { von = s; bis = null; }
  else return;
  alles();
  document.querySelector(`[data-d="${s}"]`)?.focus({ preventScroll: true });
  zeige("rechts");
}
// Am Handy liegt der nächste Schritt unter dem Kalender: dorthin springen
const zeige = id => { if (innerWidth <= 1000) $(id).scrollIntoView({ block: "start" }); };
$("kalender").addEventListener("click", e => { const b = e.target.closest("[data-d]"); if (b) waehle(b.dataset.d); });
const blaettern = n => { monat = new Date(monat.getFullYear(), monat.getMonth() + n, 1); kalender(); };
$("zurueck").onclick = () => blaettern(-1);
$("vor").onclick = () => blaettern(1);

/* ---------- Rechte Seite ---------- */
const summe = () => naechte(von, bis) * D.preis;
const text = (name = "", kontakt = "", notiz = "") =>
  `Guten Tag Familie Damm,\n\nwir möchten gern im Ferienapartment Urlaub machen:\n\nAnreise: ${lang(von)}\nAbreise: ${lang(bis)}\n${naechte(von, bis)} Nächte, Preis laut Website ${euro(summe())}\n` +
  (notiz ? `\n${notiz}\n` : "") + (name ? `\nViele Grüße\n${name}` : "\nIst der Zeitraum noch frei?") + (kontakt ? `\n${kontakt}` : "");
const mailLink = t => `mailto:${D.email}?subject=${encodeURIComponent(`Anfrage Apartment ${tag(von).toLocaleDateString("de-DE")} bis ${tag(bis).toLocaleDateString("de-DE")}`)}&body=${encodeURIComponent(t)}`;
const uebersicht = () => `<h3>Ihr Aufenthalt</h3><dl><dt>Anreise</dt><dd>${lang(von)}</dd><dt>Abreise</dt><dd>${lang(bis)}</dd><dt>${naechte(von, bis)} × ${euro(D.preis)}</dt><dd class="summe">${euro(summe())}</dd></dl>
  <p class="klein">Für 2 Personen, inklusive Endreinigung, Bettwäsche, Handtüchern und Nebenkosten.</p><button type="button" class="text-knopf" id="neu">Anderen Zeitraum wählen</button>`;

const formular = {
  1: () => `<form id="f"><label>Ihr Name<input id="name" autocomplete="name" required></label>
    <label>E-Mail oder Telefon<input id="kontaktweg" required></label>
    <label>Möchten Sie uns etwas sagen? (freiwillig)<textarea id="notiz" rows="2"></textarea></label>
    <button class="knopf">Unverbindlich anfragen</button><p class="klein">Wir antworten persönlich. Erst mit unserer Zusage ist gebucht.</p></form>`,
  2: () => `<form id="f"><label>Ihr Name<input id="name" autocomplete="name" required></label>
    <label>E-Mail<input id="mail" type="email" autocomplete="email" required></label>
    <label>Telefon<input id="tel" type="tel" autocomplete="tel" required></label>
    <fieldset><legend>Bezahlen mit</legend><label><input type="radio" name="z" id="z1" checked>Karte</label><label><input type="radio" name="z" id="z2">PayPal</label></fieldset>
    <button class="knopf">Zahlungspflichtig buchen</button><p class="klein">Vorschau: Es wird nichts gebucht oder abgebucht. Stornoregeln fehlen noch.</p></form>`,
  3: () => `<p>Diese Nachricht ist fertig vorbereitet:</p><div class="nachricht"></div>
    <a class="knopf" id="wa" href="https://wa.me/${D.whatsapp}?text=${encodeURIComponent(text())}">Per WhatsApp senden</a>
    <a class="knopf zweit" href="${mailLink(text())}">Per E-Mail senden</a>
    <a class="knopf zweit" href="tel:${D.telefon}">Anrufen: 039822 296040</a>
    ${D.whatsapp ? "" : `<p class="klein">Für WhatsApp fehlt noch die Nummer.</p>`}`
};

function rechts() {
  const r = $("rechts");
  if (!von) { r.innerHTML = `<h3>Ihr Aufenthalt</h3><p>Sobald Sie einen Anreisetag gewählt haben, sehen Sie hier den Gesamtpreis.</p><p class="klein">Lieber persönlich? Rufen Sie an: <a href="tel:${D.telefon}">039822 296040</a></p>`; return; }
  if (!bis) {
    const wahl = [6, 7, 10, 14].filter(n => n >= MIN && alleFrei(von, n));
    r.innerHTML = `<h3>Anreise ${lang(von)}</h3><p>Wie lange möchten Sie bleiben?</p><div class="schnell">${wahl.map(n => `<button type="button" data-n="${n}"><span>${n} Nächte</span><span>${euro(n * D.preis)}</span></button>`).join("")}</div>`;
    return;
  }
  r.innerHTML = uebersicht() + formular[variante]();
  const n = r.querySelector(".nachricht"); if (n) n.textContent = text();
}
$("rechts").addEventListener("click", e => {
  const n = e.target.closest("[data-n]");
  if (n) { bis = plus(von, +n.dataset.n); alles(); zeige("rechts"); }
  if (e.target.id === "neu") { von = bis = null; alles(); zeige("anleitung"); }
  if (e.target.id === "kopieren") navigator.clipboard.writeText($("rechts").querySelector(".nachricht").textContent)
    .then(() => e.target.textContent = "Kopiert").catch(() => e.target.textContent = "Bitte Text markieren und kopieren");
});
$("rechts").addEventListener("submit", async e => {
  e.preventDefault();
  const r = $("rechts");
  if (variante === 2) { r.innerHTML = `<h3>Hier käme die Buchungsbestätigung</h3><p>Das ist nur eine Vorschau. Es wurde nichts gebucht und nichts bezahlt.</p><p>Im Betrieb übernimmt an dieser Stelle ein Buchungssystem: Zahlung, Bestätigung per E-Mail und Sperren des Zeitraums.</p><button type="button" class="text-knopf" id="neu">Noch einmal ansehen</button>`; return; }
  const t = text($("name").value.trim(), $("kontaktweg").value.trim(), $("notiz").value.trim());
  if (D.formularUrl) {
    const k = e.target.querySelector(".knopf"); k.disabled = true; k.textContent = "Wird gesendet …";
    try {
      const a = await fetch(D.formularUrl, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ name: $("name").value, kontakt: $("kontaktweg").value, anreise: von, abreise: bis, nachricht: t }) });
      if (!a.ok) throw 0;
      r.innerHTML = `<h3>Danke, Ihre Anfrage ist da</h3><p>Wir melden uns persönlich bei Ihnen.</p>`; return;
    } catch { /* weiter mit E-Mail */ }
  }
  r.innerHTML = `<h3>${D.formularUrl ? "Das Senden hat nicht geklappt" : "Fast geschafft"}</h3><p>Ihre Anfrage ist fertig geschrieben. Senden Sie sie bitte per E-Mail an ${D.email}.</p><div class="nachricht"></div><a class="knopf" id="m">E-Mail öffnen</a><button type="button" class="knopf zweit" id="kopieren">Text kopieren</button>` +
    (D.vorschau ? `<p class="klein">Vorschau: Mit angeschlossenem Formular-Dienst entfällt dieser Schritt, die Anfrage geht dann direkt raus.</p>` : "");
  r.querySelector(".nachricht").textContent = t; $("m").href = mailLink(t);
});
function alles() { kalender(); rechts(); }

/* ---------- Vorschau der drei Wege ---------- */
const WEGE = {
  1: ["Anfrage", "Gäste sehen freie Tage und Preis und schicken eine Anfrage mit zwei Angaben. Ihr sagt zu oder ab."],
  2: ["Sofort buchen", "Gäste buchen und zahlen direkt. Dafür braucht ihr ein Buchungssystem mit Monatsgebühr."],
  3: ["Nachricht", "Gäste schicken eine fertige Nachricht per WhatsApp oder E-Mail oder rufen an. Ganz ohne Formular."]
};
function wege() {
  $("wege").innerHTML = Object.entries(WEGE).map(([k, w]) => `<button type="button" data-w="${k}" aria-pressed="${+k === variante}">${w[0]}</button>`).join("");
  $("weg-text").textContent = WEGE[variante][1];
}
if (D.vorschau) {
  $("vorschau").hidden = false; wege();
  $("wege").addEventListener("click", e => { const b = e.target.closest("[data-w]"); if (!b) return; variante = +b.dataset.w; wege(); rechts(); document.querySelector(`[data-w="${variante}"]`).focus(); });
}
$("beispiel").hidden = !D.beispielBelegung;
alles();

/* ---------- Touren ---------- */
const TOUREN = [
  ["Zwischen Wiesen und Wäldern", "zu Fuß", 7.5, "Auf einer Holzbrücke über den Pagelsee, hinter Krienke weiter bis zur Zartwitzer Hütte. Gute Plätze, um Wasservögel zu beobachten."],
  ["Rund um den Käbelicksee", "zu Fuß", 14, "Über den ehemaligen Truppenübungsplatz, den sich der Wald zurückholt, dann am Ost- und Südufer entlang."],
  ["Um die Zotzenseeniederung", "mit dem Rad", 21, "Über Babke, 1266 erstmals erwähnt, nach Schillersdorf und Zartwitz. An den Fischteichen sind oft Greifvögel zu sehen."],
  ["Havelquellgebiet", "3 Tage im Boot", 59, "Von Kratzeburg über Wesenberg bis Fürstenberg."],
  ["Müritz-Rundweg", "mit dem Rad", 120, "Über Boek, Rechlin, Röbel und Waren. Unterwegs lohnt der Aussichtsturm auf dem Käflingsberg."]
];
$("touren").innerHTML = TOUREN.map(([n, a, km, t]) => `<div class="tour"><p><b>${n}</b>${t}</p><div class="strecke"><i style="width:calc((100% - 215px) * ${(km / 120).toFixed(3)})"></i>${km === 120 ? "ca. " : ""}${km.toLocaleString("de-DE")} km, ${a}</div></div>`).join("");

/* ---------- Galerie ---------- */
const G = D.galerie, gl = $("bilder"), dlg = $("gross");
let gi = 0;
G.forEach((g, i) => {
  const b = document.createElement("button"), im = new Image();
  b.type = "button"; im.src = "bilder/" + g.datei; im.alt = g.text; if (i > 3) im.loading = "lazy";
  b.append(im, g.text); b.onclick = () => { gi = i; zeig(); dlg.showModal(); }; gl.append(b);
});
const zeig = () => { dlg.querySelector("img").src = "bilder/" + G[gi].datei; dlg.querySelector("img").alt = G[gi].text; dlg.querySelector("p").textContent = `${G[gi].text} (${gi + 1} von ${G.length})`; };
const dreh = n => { gi = (gi + n + G.length) % G.length; zeig(); };
dlg.addEventListener("click", e => { if (e.target === dlg) return dlg.close(); const r = e.target.dataset?.r; if (r === "0") dlg.close(); else if (r) dreh(+r); });
dlg.addEventListener("keydown", e => { if (e.key === "ArrowLeft") dreh(-1); if (e.key === "ArrowRight") dreh(1); });
$("g-zurueck").onclick = () => gl.scrollBy({ left: -gl.clientWidth * .8, behavior: "smooth" });
$("g-vor").onclick = () => gl.scrollBy({ left: gl.clientWidth * .8, behavior: "smooth" });

/* Leiste am Handy ausblenden, solange der Kalender zu sehen ist */
const io = new IntersectionObserver(([x]) => document.querySelector(".leiste").classList.toggle("weg", x.isIntersecting));
io.observe($("buchen"));
}
