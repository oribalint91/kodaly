// =====================================================================
//  FELVÉTELI GYAKORLÓ – KÖZÖS MOTOR (magyar és matek oldal is ezt használja)
//
//  Az oldal a saját feladat-fájljában (pl. magyar_feladatok.js) megadja a GYAKORLO objektumot:
//    oldal       – "magyar" / "matek" (ez kerül a táblázatba)
//    keszsegek   – [{ id, nev, leiras }]
//    korMeret    – hány feladat legyen egy körben
//    general(keszsegId, szint) – feladatok tömbje egy körhöz (a motor nem vág belőle)
//    diagnosztika()            – a felmérő kör feladatai
//
//  Feladattípusok (tipus mező): valaszt, tobb, lyukas, sorrend, szam, merleg, sajat
//  Közös mezők: kerdes, idezet?, szovegBlokk? {id, cim, html}, tipp?, magyarazat?, azon?
// =====================================================================

// A Google Apps Script webalkalmazás címe (Telepítés → Webalkalmazás URL, .../exec a vége).
// Ha üres, minden csak ezen a gépen (a böngészőben) mentődik, és nem kerül a táblázatba.
const FV_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzQrDgRHa6ziuT6kJGmKyxKYEr2p90V87iFLZ0zZa7OtPNomHhI_LtmBidEq-mP7fLX/exec";

// Jegy: minden (készség, szint) pár legjobb eredménye számít: 80%-tól 1 egész, 60%-tól fél "csillag".
// A csillagok aránya adja a jegyet – ugyanazok a határok, mint a többi gyakorlón.
const FV_JEGYHATAROK = [[85, 5], [70, 4], [55, 3], [40, 2]];
const FV_TELJES = 80, FV_FEL = 60;
// Egy (készség, szint) pár ennyi csillagpontot ér: a magasabb szint és a felvételi témakörök többet,
// így az alapozó készségekből több csillag kell ugyanannyi ponthoz.
const FV_SZINT_SULY = { 1: 1, 2: 2, 3: 3 };
const FV_CSOPORT_SULY = { alap: 1, tema: 1.5 };
const FV_CSOPORT_NEV = { alap: "🧱 Alapozó készségek", tema: "🎯 Felvételi témakörök" };

// ---------------------------------------------------------------- segédfüggvények (a feladatfájlok is használják)
const $fv = id => document.getElementById(id);
function veletlen(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function valassz(t) { return t[Math.floor(Math.random() * t.length)]; }
function kever(t) { const m = [...t]; for (let i = m.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [m[i], m[j]] = [m[j], m[i]]; } return m; }
function mintaVesz(t, n) { return kever(t).slice(0, n); }
function escFv(s) { return String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function szamSzoveg(x) { return String(Math.round(x * 1000) / 1000).replace(".", ","); }
function vesszo(x) {
    return String(x ?? "").replace(/(^|>)([^<]*)/g, (m, a, b) => a + b.replace(/(\d)\.(\d)/g, "$1,$2"));
}
function maiNap() { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
const tarolo = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } },
};

// ---------------------------------------------------------------- racionális számok (a mérleghez)
function lnko(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; }
class Q {
    constructor(n, d = 1) { if (d < 0) { n = -n; d = -d; } const g = lnko(n, d); this.n = n / g; this.d = d / g; }
    static of(x) { return x instanceof Q ? x : new Q(x, 1); }
    add(o) { o = Q.of(o); return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
    sub(o) { o = Q.of(o); return new Q(this.n * o.d - o.n * this.d, this.d * o.d); }
    mul(o) { o = Q.of(o); return new Q(this.n * o.n, this.d * o.d); }
    div(o) { o = Q.of(o); return new Q(this.n * o.d, this.d * o.n); }
    neg() { return new Q(-this.n, this.d); }
    abs() { return new Q(Math.abs(this.n), this.d); }
    nulla() { return this.n === 0; }
    egy() { return this.n === 1 && this.d === 1; }
    egyenlo(o) { o = Q.of(o); return this.n === o.n && this.d === o.d; }
    ertek() { return this.n / this.d; }
    html() { // előjel nélkül, ha kell, a hívó teszi ki
        const n = Math.abs(this.n);
        return this.d === 1 ? String(n) : `<span class="tort"><span>${n}</span><span>${this.d}</span></span>`;
    }
}
function qOlvas(s) {
    s = String(s).trim().replace(/\s/g, "").replace(/−/g, "-").replace(",", ".");
    if (/^-?\d+\/\d+$/.test(s)) { const [a, b] = s.split("/").map(Number); return b ? new Q(a, b) : null; }
    if (/^-?\d+(\.\d+)?$/.test(s)) { const tiz = (s.split(".")[1] || "").length; return new Q(Math.round(Number(s) * 10 ** tiz), 10 ** tiz); }
    return null;
}
// Egy egyenletoldal: k·(ix·x + ic) + ox·x + oc   (k = null, ha nincs zárójel)
function oldal(o) {
    return { k: o.k != null ? Q.of(o.k) : null, ix: Q.of(o.ix ?? 0), ic: Q.of(o.ic ?? 0), ox: Q.of(o.ox ?? 0), oc: Q.of(o.oc ?? 0) };
}
function tagokHTML(tagok) { // tagok: [{c:Q, x:bool}]
    let s = "";
    tagok.filter(t => !t.c.nulla()).forEach((t, i) => {
        const neg = t.c.n < 0;
        const egyutthato = t.x ? (t.c.abs().egy() ? "" : t.c.abs().html()) : t.c.abs().html();
        s += i === 0 ? (neg ? "−" : "") : (neg ? " − " : " + ");
        s += egyutthato + (t.x ? "<i>x</i>" : "");
    });
    return s;
}
function oldalHTML(o) {
    let s = "";
    if (o.k) {
        const belso = tagokHTML([{ c: o.ix, x: true }, { c: o.ic, x: false }]) || "0";
        s = (o.k.egyenlo(-1) ? "−" : (o.k.n < 0 ? "−" : "") + o.k.abs().html()) + "(" + belso + ")";
        const kint = tagokHTML([{ c: o.ox, x: true }, { c: o.oc, x: false }]);
        if (kint) s += (kint.startsWith("−") ? " − " + kint.slice(1) : " + " + kint);
        return s;
    }
    return tagokHTML([{ c: o.ox, x: true }, { c: o.oc, x: false }]) || "0";
}
function egyenletHTML(b, j) { return `<span class="matek">${oldalHTML(b)} = ${oldalHTML(j)}</span>`; }

// ---------------------------------------------------------------- állapot
const FV = {
    cfg: null,
    nev: "",
    all: null,            // a diák teljes állapota
    kor: null,            // az éppen futó kör
    online: false,
};

function ujAllapot(nev) {
    return { v: 1, nev, figura: null, erme: 0, xp: 0, targyak: {}, felvett: {}, fogyo: {}, napok: [], oldalak: {}, fuggo: [], frissitve: 0 };
}
function oldalAllapot() {
    const o = FV.cfg.oldal;
    FV.all.oldalak[o] = FV.all.oldalak[o] || { kombok: {}, stat: {}, diag: null, korok: 0 };
    return FV.all.oldalak[o];
}
function helyiKulcs(nev) { return "felveteli-allapot|" + nev.trim().toLowerCase(); }
function helyiMentes() { FV.all.frissitve = Date.now(); tarolo.set(helyiKulcs(FV.nev), JSON.stringify(FV.all)); }

// ---------------------------------------------------------------- szerver
async function szerverGet(param) {
    if (!FV_SCRIPT_URL) throw new Error("nincs szerver");
    const r = await fetch(FV_SCRIPT_URL + "?" + new URLSearchParams(param));
    return r.json();
}
async function szerverPost(adat) {
    if (!FV_SCRIPT_URL) throw new Error("nincs szerver");
    const r = await fetch(FV_SCRIPT_URL, { method: "POST", body: JSON.stringify(adat) });
    return r.json();
}
let mentesIdozito = null;
function mentesKesobb() { // pl. bolti vásárlás után: ne küldjünk minden kattintásra
    helyiMentes();
    clearTimeout(mentesIdozito);
    mentesIdozito = setTimeout(() => szinkron(), 2500);
}
async function szinkron(korNaplo) {
    if (korNaplo) FV.all.fuggo.push(korNaplo);
    helyiMentes();
    if (!FV_SCRIPT_URL) return;
    try {
        const kuldendo = FV.all.fuggo.slice();
        const v = await szerverPost({ action: "mentes", nev: FV.nev, oldal: FV.cfg.oldal, korok: kuldendo, allapot: { ...FV.all, fuggo: [] } });
        if (v.ok) { FV.all.fuggo = FV.all.fuggo.slice(kuldendo.length); helyiMentes(); kapcsolatJelzo(true); }
        else kapcsolatJelzo(false, v.hiba);
    } catch (e) { kapcsolatJelzo(false); }
}
function kapcsolatJelzo(ok, hiba) {
    const el = $fv("kapcsolat");
    if (!el) return;
    if (!FV_SCRIPT_URL) { el.textContent = "💾 Az eredményeid ezen a gépen mentődnek."; return; }
    const fuggo = FV.all ? FV.all.fuggo.length : 0;
    el.textContent = ok ? "✅ Az eredményeid elküldve a tanárodnak." :
        `⚠️ Most nem érem el a szervert${hiba ? " (" + hiba + ")" : ""}. ${fuggo ? fuggo + " kör eredménye ezen a gépen vár, " : ""}legközelebb automatikusan elküldöm.`;
}

// ---------------------------------------------------------------- belépés
async function belepesInit() {
    const hely = $fv("belepes-terulet");
    const utolso = tarolo.get("felveteli-nev") || "";
    hely.innerHTML = `<div class="belepes"><input id="nev-mezo" class="fv-input" placeholder="a teljes neved, pl. Kovács Anna" autocomplete="off" value="${escFv(utolso)}">
        <button class="fv-gomb" id="belep-gomb">Belépés</button></div>
        <p id="belepes-hiba" class="hiba-uzenet"></p><p class="kapcsolat-jelzo halvany" id="kapcsolat"></p>`;
    kapcsolatJelzo(false);
    if (FV_SCRIPT_URL) {
        $fv("kapcsolat").textContent = "Névsor betöltése…";
        try {
            const v = await szerverGet({ action: "nevek" });
            if (v.ok && v.nevek && v.nevek.length) {
                $fv("nev-mezo").outerHTML = `<select id="nev-mezo" class="fv-select"><option value="">– válaszd ki a neved –</option>
                    ${v.nevek.map(n => `<option ${n === utolso ? "selected" : ""}>${escFv(n)}</option>`).join("")}</select>`;
            }
            $fv("kapcsolat").textContent = "";
        } catch (e) { $fv("kapcsolat").textContent = "⚠️ A szerver most nem érhető el – a gyakorlás így is megy, később elküldöm az eredményeidet."; }
    }
    $fv("belep-gomb").addEventListener("click", belep);
    hely.addEventListener("keydown", e => { if (e.key === "Enter") belep(); });
}

async function belep() {
    const nev = $fv("nev-mezo").value.trim().replace(/\s+/g, " ");
    if (nev.length < 3) { $fv("belepes-hiba").textContent = "Írd be (vagy válaszd ki) a teljes nevedet!"; return; }
    $fv("belepes-hiba").textContent = "";
    $fv("belep-gomb").disabled = true; $fv("belep-gomb").textContent = "Betöltés…";
    FV.nev = nev;
    tarolo.set("felveteli-nev", nev);
    let helyi = null;
    try { helyi = JSON.parse(tarolo.get(helyiKulcs(nev)) || "null"); } catch (e) { }
    let szerveren = null;
    if (FV_SCRIPT_URL) {
        try { const v = await szerverGet({ action: "betolt", nev }); if (v.ok) { szerveren = v.allapot; FV.online = true; } } catch (e) { }
    }
    // A frissebb állapot nyer; a helyben még el nem küldött körök megmaradnak
    if (helyi && (!szerveren || (helyi.frissitve || 0) > (szerveren.frissitve || 0))) FV.all = helyi;
    else if (szerveren) { FV.all = szerveren; FV.all.fuggo = helyi ? (helyi.fuggo || []) : []; }
    else FV.all = ujAllapot(nev);
    FV.all = Object.assign(ujAllapot(nev), FV.all);
    $fv("belep-gomb").disabled = false; $fv("belep-gomb").textContent = "Belépés";
    $fv("belepes-kartya").hidden = true;
    if (FV.all.fuggo.length) szinkron();
    if (!FV.all.figura) figuraValaszto(); else pultMutat();
}

// ---------------------------------------------------------------- figura választás
function figuraValaszto(csere = false) {
    const t = $fv("fo-terulet");
    t.innerHTML = `<div class="task-card"><h3>${csere ? "🔁 Figura cseréje" : "👋 Szia, " + escFv(FV.nev.split(" ").slice(-1)[0]) + "! Válassz egy figurát!"}</h3>
        <p>Minden helyes válaszért <b>🪙 érmét</b> kapsz, amiből a boltban tárgyakat vehetsz neki, és ahogy gyakorolsz, a figurád is <b>szintet lép</b>. A magyar és a matek gyakorlón ugyanaz a figurád és ugyanazok az érméid.
        ${csere ? "<br>Ha cserélsz, a régi figura tárgyai megmaradnak, bármikor visszaválthatsz." : "Később is cserélheted."}</p>
        <div class="figura-valaszto">${Object.entries(FIGURAK).map(([id, f]) => `
            <div class="figura-kartya" data-fig="${id}">${figuraSVG(id, new Set(), 3, 2, 150)}
                <h4>${f.ikon} ${f.nev}</h4><p>${f.leiras}</p></div>`).join("")}</div>
        ${csere ? `<div class="gomb-sor"><button class="fv-gomb masodlagos" id="csere-megse">Mégse</button></div>` : ""}</div>`;
    t.querySelectorAll(".figura-kartya").forEach(k => k.addEventListener("click", () => {
        FV.all.figura = k.dataset.fig;
        if (!FV.all.fogyo[FV.all.figura]) FV.all.fogyo[FV.all.figura] = Date.now();
        mentesKesobb();
        pultMutat();
    }));
    if (csere) $fv("csere-megse").addEventListener("click", pultMutat);
}

// ---------------------------------------------------------------- statisztikák
function komboKulcs(k, sz) { return k + "-" + sz; }
function kesszegJartassag(kId) { // utolsó 12 feladat átlaga (0–1) vagy null
    const s = oldalAllapot().stat[kId];
    if (!s || !s.length) return null;
    const utolso = s.slice(-12);
    return utolso.reduce((a, b) => a + b, 0) / utolso.length;
}
function csillagErtek(legjobb) { return legjobb >= FV_TELJES ? 1 : legjobb >= FV_FEL ? 0.5 : 0; }
function komboSuly(k, sz) { return FV_SZINT_SULY[sz] * (FV_CSOPORT_SULY[k.csoport || "alap"] ?? 1); }
function tizedes(x) { return String(Math.round(x * 10) / 10).replace(".", ","); }
function jegyKonfig() {
    const kombok = {};
    FV.cfg.keszsegek.forEach(k => [1, 2, 3].forEach(sz => kombok[k.id + "|" + sz] = komboSuly(k, sz)));
    return { kombok, hatarok: FV_JEGYHATAROK, teljes: FV_TELJES, fel: FV_FEL };
}
function jegySzamol(oa = oldalAllapot()) {
    let osszes = 0, pont = 0;
    FV.cfg.keszsegek.forEach(k => [1, 2, 3].forEach(sz => {
        osszes += komboSuly(k, sz);
        const kb = oa.kombok[komboKulcs(k.id, sz)]; if (kb) pont += csillagErtek(kb.legjobb) * komboSuly(k, sz);
    }));
    pont = Math.round(pont * 10) / 10;
    const szazalek = Math.round(pont / osszes * 100);
    let jegy = 1;
    for (const [h, j] of FV_JEGYHATAROK) if (szazalek >= h) { jegy = j; break; }
    return { pont, osszes, szazalek, jegy };
}
function ajanlas() {
    const oa = oldalAllapot();
    if (!oa.diag) return { diag: true };
    let legjobb = null;
    FV.cfg.keszsegek.forEach(k => {
        const j = kesszegJartassag(k.id) ?? (oa.diag.eredmeny[k.id] ?? 50) / 100;
        let sz = [1, 2, 3].find(s => !(oa.kombok[komboKulcs(k.id, s)] && oa.kombok[komboKulcs(k.id, s)].legjobb >= FV_TELJES));
        const mindKesz = !sz;
        if (mindKesz) sz = 3;
        const prioritas = j + (mindKesz ? 1 : 0) + sz * 0.05;
        if (!legjobb || prioritas < legjobb.prioritas) legjobb = { keszseg: k, szint: sz, prioritas, j };
    });
    return legjobb;
}
function mesterSzin(j) { return j == null ? "#bdc3c7" : j >= .8 ? "#27ae60" : j >= .6 ? "#f1c40f" : j >= .4 ? "#e67e22" : "#e74c3c"; }

// ---------------------------------------------------------------- vezérlőpult
function figuraPanelHTML() {
    const f = FIGURAK[FV.all.figura];
    const sav = figuraSzintSav(FV.all.xp);
    const hang = figuraHangulat(FV.all.fogyo[FV.all.figura]);
    const felvett = new Set(FV.all.felvett[FV.all.figura] || []);
    return `<div class="task-card figura-panel">
        ${figuraSVG(FV.all.figura, felvett, sav.sz, hang, 240)}
        <div class="figura-nev">${f.ikon} ${f.nev}</div>
        <div class="statusz-sor"><span>⭐ ${sav.sz}. szint</span><span>🪙 ${FV.all.erme}</span></div>
        <div class="xp-sav" title="${sav.hatra ? "Még " + sav.hatra + " XP a következő szintig" : "Legmagasabb szint!"}"><div style="width:${sav.szazalek}%"></div></div>
        <div class="halvany">${sav.hatra ? "még " + sav.hatra + " XP a következő szintig" : "elérted a legmagasabb szintet!"}</div>
        <p class="hangulat">${f.hangulatSzoveg[hang]}</p>
        <div class="gomb-sor" style="justify-content:center">
            <button class="fv-gomb kicsi" id="bolt-gomb">🛒 Bolt</button>
            <button class="fv-gomb kicsi masodlagos" id="fogyo-gomb" title="${escFv(f.fogyo.info)}">${f.fogyo.nev} (🪙${f.fogyo.ar})</button>
            <button class="fv-gomb kicsi masodlagos" id="figura-csere">🔁</button>
        </div></div>`;
}

function pultMutat() {
    FV.kor = null;
    const oa = oldalAllapot();
    const j = jegySzamol();
    const aj = ajanlas();
    const t = $fv("fo-terulet");
    let ajanlasHTML = "";
    if (aj.diag) ajanlasHTML = `<div class="ajanlas"><b>🩺 Kezdd a felméréssel!</b> 10 vegyes feladat, ami megmutatja, miben vagy erős és mit érdemes gyakorolnod. Ezután a gép mindig ajánlja a következő kört.
        <div class="gomb-sor"><button class="fv-gomb kiemelt" id="diag-gomb">🩺 Felmérés indítása</button></div></div>`;
    else ajanlasHTML = `<div class="ajanlas"><b>⭐ Neked most ezt ajánlom:</b> ${aj.keszseg.nev} – ${aj.szint}. szint
        <div class="gomb-sor"><button class="fv-gomb kiemelt" id="ajanlott-gomb">▶ Ajánlott kör indítása</button>
        <button class="fv-gomb masodlagos kicsi" id="diag-gomb">🩺 Felmérés újra</button></div></div>`;

    let elozoCsoport = null;
    const sorok = FV.cfg.keszsegek.map(k => {
        const cs0 = k.csoport || "alap";
        const fejlec = cs0 !== elozoCsoport ? `<tr class="csoport-sor"><td colspan="4">${FV_CSOPORT_NEV[cs0] || cs0}</td></tr>` : "";
        elozoCsoport = cs0;
        const jar = kesszegJartassag(k.id);
        const diag = oa.diag ? oa.diag.eredmeny[k.id] : null;
        const cellak = [1, 2, 3].map(sz => {
            const kb = oa.kombok[komboKulcs(k.id, sz)];
            const cs = kb ? csillagErtek(kb.legjobb) : 0;
            return `<td class="szint-cella ${cs === 1 ? "kesz" : cs ? "fel" : ""}" data-k="${k.id}" data-sz="${sz}" title="${sz}. szint indítása – a teljes csillag ${tizedes(komboSuly(k, sz))} csillagpontot ér">
                <span class="csillag">${cs === 1 ? "⭐" : cs ? "✨" : "▶"}</span><span class="legjobb">${kb ? kb.legjobb + "%" : "–"}</span><span class="ertek">${tizedes(komboSuly(k, sz))} p</span></td>`;
        }).join("");
        return fejlec + `<tr><td><b>${k.nev}</b><div class="keszseg-leiras">${k.leiras}</div>
            <div class="mastery" title="Jártasság az utolsó feladatok alapján"><div style="width:${jar == null ? 0 : Math.round(jar * 100)}%;background:${mesterSzin(jar)}"></div></div>
            <div class="keszseg-leiras">${jar == null ? (diag != null ? "felmérés: " + diag + "%" : "") : "jártasság: " + Math.round(jar * 100) + "%" + (diag != null ? " · felmérés: " + diag + "%" : "")}</div></td>${cellak}</tr>`;
    }).join("");

    t.innerHTML = `<div class="pult">
        <div id="figura-hely">${figuraPanelHTML()}</div>
        <div>
            <div class="task-card">
                <h3 style="margin-top:0">${FV.cfg.cim}</h3>
                <p>Szia, <b>${escFv(FV.nev)}</b>! <span class="halvany">(Nem te vagy? <a href="#" id="kilep">Kilépés</a>)</span></p>
                ${ajanlasHTML}
                <div class="table-wrap"><table class="keszseg-racs"><thead><tr><th>Készség</th><th>1. szint</th><th>2. szint</th><th>3. szint</th></tr></thead><tbody>${sorok}</tbody></table></div>
                <p class="halvany">⭐ = legalább ${FV_TELJES}%, ✨ = legalább ${FV_FEL}% (fél csillag) a legjobb körödben. A cellák alján látod, hány csillagpontot ér a teljes csillag: a magasabb szintek és a felvételi témakörök többet érnek. Bármelyik cellára kattintva elindíthatod azt a kört.</p>
                ${FV.cfg.villam ? `<div class="villam-doboz"><b>⚡ Villámkör:</b> ${FV.cfg.villam.leiras} Nem számít a jegybe, de érmét kapsz érte, és megdöntheted a saját rekordodat${oa.villamRekord ? ` (eddig: <b>${oa.villamRekord}</b>)` : ""}!
                    <div class="gomb-sor"><button class="fv-gomb kiemelt kicsi" id="villam-gomb">⚡ Villámkör indítása (${FV.cfg.villam.ido % 60 ? FV.cfg.villam.ido + " mp" : FV.cfg.villam.ido / 60 + " perc"})</button></div></div>` : ""}
                <p><b>Gyűjtött csillagpontok:</b> ${tizedes(j.pont)} / ${tizedes(j.osszes)} (${j.szazalek}%) <span class="jegy-doboz" title="Ha a szünet végéig így marad">várható jegy: ${j.pont ? j.jegy : "–"}</span></p>
                <p class="kapcsolat-jelzo halvany" id="kapcsolat"></p>
            </div>
        </div></div>`;
    kapcsolatJelzo(!FV.all.fuggo.length);
    $fv("diag-gomb").addEventListener("click", () => korIndit(null, null, true));
    if ($fv("villam-gomb")) $fv("villam-gomb").addEventListener("click", villamKor);
    if ($fv("ajanlott-gomb")) $fv("ajanlott-gomb").addEventListener("click", () => korIndit(aj.keszseg.id, aj.szint));
    t.querySelectorAll(".szint-cella").forEach(c => c.addEventListener("click", () => korIndit(c.dataset.k, Number(c.dataset.sz))));
    $fv("kilep").addEventListener("click", e => { e.preventDefault(); location.reload(); });
    panelGombok();
    miniStatusz();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function panelGombok() {
    $fv("bolt-gomb").addEventListener("click", boltMutat);
    $fv("figura-csere").addEventListener("click", () => figuraValaszto(true));
    $fv("fogyo-gomb").addEventListener("click", () => {
        const f = FIGURAK[FV.all.figura];
        if (FV.all.erme < f.fogyo.ar) { alert("Ehhez még nincs elég érméd. Gyakorolj egy kört! 🙂"); return; }
        FV.all.erme -= f.fogyo.ar;
        FV.all.fogyo[FV.all.figura] = Date.now();
        mentesKesobb();
        $fv("figura-hely").innerHTML = figuraPanelHTML();
        panelGombok(); miniStatusz();
        alert("💡 " + f.fogyo.info);
    });
}

function miniStatusz() {
    let m = $fv("mini-statusz");
    if (!m) { m = document.createElement("div"); m.id = "mini-statusz"; m.title = "Bolt"; document.body.appendChild(m); m.addEventListener("click", boltMutat); }
    m.textContent = `${FIGURAK[FV.all.figura].ikon} ${figuraSzint(FV.all.xp)}. szint · 🪙 ${FV.all.erme}`;
}
function ermeFelugro(szoveg, elem) {
    const r = elem ? elem.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2 };
    const d = document.createElement("div");
    d.className = "erme-felugro"; d.textContent = szoveg;
    d.style.left = Math.min(innerWidth - 120, r.left + 20) + "px"; d.style.top = Math.max(60, Math.min(innerHeight - 80, r.top)) + "px";
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 1500);
}

// ---------------------------------------------------------------- bolt
function boltMutat() {
    if (!FV.all || !FV.all.figura) return;
    const figId = FV.all.figura, f = FIGURAK[figId];
    const van = new Set(FV.all.targyak[figId] || []);
    const fel = new Set(FV.all.felvett[figId] || []);
    const szint = figuraSzint(FV.all.xp);
    let h = $fv("bolt");
    if (!h) { h = document.createElement("div"); h.id = "bolt"; h.className = "bolt-hatter"; document.body.appendChild(h); h.addEventListener("click", e => { if (e.target === h) boltBezar(); }); }
    h.innerHTML = `<div class="bolt-ablak">
        <div class="bolt-fej"><h3 style="margin:0">🛒 Bolt – ${f.ikon} ${f.nev}</h3><div><b>🪙 ${FV.all.erme}</b> <button class="fv-gomb kicsi masodlagos" id="bolt-bezar">✖ Bezárás</button></div></div>
        <div class="bolt-tartalom">
            <div style="text-align:center">${figuraSVG(figId, fel, szint, figuraHangulat(FV.all.fogyo[figId]), 230)}<div class="halvany">${szint}. szint</div><p id="bolt-info" class="bolt-info"></p></div>
            <div class="bolt-lista">${f.targyak.map(t => {
        const zarva = (t.minSzint || 1) > szint;
        const megvan = van.has(t.id), felveve = fel.has(t.id);
        let gomb;
        if (zarva) gomb = `<button class="fv-gomb kicsi masodlagos" disabled>🔒 ${t.minSzint}. szinttől</button>`;
        else if (!megvan) gomb = `<button class="fv-gomb kicsi" data-vesz="${t.id}" ${FV.all.erme < t.ar ? "disabled" : ""}>Megveszem</button>`;
        else gomb = `<button class="fv-gomb kicsi ${felveve ? "masodlagos" : ""}" data-felvesz="${t.id}">${felveve ? "Leveszem" : "Felveszem"}</button>`;
        return `<div class="bolt-elem ${megvan ? "van" : ""} ${felveve ? "felveve" : ""} ${zarva ? "zarva" : ""}">
                    <div><b>${t.nev}</b></div><div class="ar">${megvan ? "✔ megvan" : "🪙 " + t.ar}</div>${gomb}
                    ${t.info && megvan ? `<div class="bolt-info">💡 ${t.info}</div>` : ""}</div>`;
    }).join("")}</div></div></div>`;
    $fv("bolt-bezar").addEventListener("click", boltBezar);
    h.querySelectorAll("[data-vesz]").forEach(b => b.addEventListener("click", () => {
        const t = f.targyak.find(x => x.id === b.dataset.vesz);
        if (FV.all.erme < t.ar) return;
        FV.all.erme -= t.ar;
        FV.all.targyak[figId] = [...van, t.id];
        felvesz(figId, t);
        mentesKesobb(); boltMutat();
        if (t.info) $fv("bolt-info").textContent = "💡 " + t.info;
    }));
    h.querySelectorAll("[data-felvesz]").forEach(b => b.addEventListener("click", () => {
        const t = f.targyak.find(x => x.id === b.dataset.felvesz);
        if (fel.has(t.id)) FV.all.felvett[figId] = [...fel].filter(x => x !== t.id);
        else felvesz(figId, t);
        mentesKesobb(); boltMutat();
    }));
}
function felvesz(figId, t) {
    let fel = (FV.all.felvett[figId] || []).filter(x => x !== t.id);
    if (t.csoport) { const egyCsoport = FIGURAK[figId].targyak.filter(x => x.csoport === t.csoport).map(x => x.id); fel = fel.filter(x => !egyCsoport.includes(x)); }
    FV.all.felvett[figId] = [...fel, t.id];
}
function boltBezar() {
    const h = $fv("bolt"); if (h) h.remove();
    if (!FV.kor) pultMutat(); else miniStatusz();
}

// ---------------------------------------------------------------- kör indítása, feladatok megjelenítése
function korIndit(kId, szint, diag = false) {
    let feladatok;
    try { feladatok = diag ? FV.cfg.diagnosztika() : FV.cfg.general(kId, szint); }
    catch (e) { console.error(e); alert("Hiba a feladatok előállításakor. Szólj a tanárodnak! (" + e.message + ")"); return; }
    feladatok.forEach((f, i) => { f.sorszam = i + 1; f.keszseg = f.keszseg || kId; f.szint = f.szint || szint; });
    FV.kor = { kId, szint, diag, feladatok, ertekelok: [], kesz: false, kezdes: Date.now() };
    const k = FV.cfg.keszsegek.find(x => x.id === kId);
    const t = $fv("fo-terulet");
    t.innerHTML = `<div class="task-card">
        <div class="kor-fejlec"><h3 style="margin:0">${diag ? "🩺 Felmérés" : k.nev + ` <span class="szint-badge sz${szint}">${szint}. szint</span>`}</h3>
            <button class="fv-gomb kicsi masodlagos" id="vissza-gomb">⬅ Vissza</button></div>
        ${diag ? `<p>Ez a felmérés megmutatja, mit tudsz már jól, és mit érdemes gyakorolnod. Itt nincsenek tippek – oldd meg, amit tudsz, a többit hagyd üresen nyugodtan!</p>`
            : `<p class="halvany">${k.leiras}</p>`}
        <div id="kor-feladatok"></div>
        <div class="gomb-sor"><button class="fv-gomb" id="ellenoriz-gomb">✔ Ellenőrzés</button></div>
        <div id="kor-eredmeny"></div></div>`;
    const hely = $fv("kor-feladatok");
    const latottSzoveg = new Set();
    feladatok.forEach(f => {
        if (f.szovegBlokk && !latottSzoveg.has(f.szovegBlokk.id)) {
            latottSzoveg.add(f.szovegBlokk.id);
            const d = document.createElement("div");
            d.className = "olvasoszoveg";
            d.innerHTML = (f.szovegBlokk.cim ? `<h4>📖 ${f.szovegBlokk.cim}</h4>` : "") + f.szovegBlokk.html;
            hely.appendChild(d);
        }
        const kartya = document.createElement("div");
        kartya.className = "feladat-kartya";
        hely.appendChild(kartya);
        FV.kor.ertekelok.push(feladatMegjelenit(f, kartya, diag));
    });
    $fv("ellenoriz-gomb").addEventListener("click", korEllenoriz);
    $fv("vissza-gomb").addEventListener("click", () => { if (FV.kor.kesz || confirm("Kilépsz a körből? Ami eddig beírtál, elvész.")) pultMutat(); });
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function feladatMegjelenit(f, el, diag) {
    const fejlec = `<span class="pont-jelzo" data-pont></span><div class="kerdes">${f.sorszam}. ${vesszo(f.kerdes)}</div>${f.idezet ? `<span class="idezet">${f.idezet}</span>` : ""}`;
    const tipp = !diag && f.tipp ? `<details class="tipp"><summary>💡 Segítség kérek</summary>${f.tipp}</details>` : "";
    const vj = `<div class="visszajelzes" hidden></div>`;
    const nev = "f" + f.sorszam + "_" + Math.random().toString(36).slice(2, 7);
    let ertekel, kitoltott;

    if (f.tipus === "valaszt" || f.tipus === "tobb") {
        const sorrend = f.kever === false ? f.opciok.map((_, i) => i) : kever(f.opciok.map((_, i) => i));
        const tipus = f.tipus === "valaszt" ? "radio" : "checkbox";
        el.innerHTML = fejlec + (f.tipus === "tobb" ? `<div class="halvany">Több jó válasz is lehet – jelöld be mindet!</div>` : "") +
            `<div class="opciok">${sorrend.map(i => `<label><input type="${tipus}" name="${nev}" value="${i}"> ${vesszo(f.opciok[i])}</label>`).join("")}</div>` + tipp + vj;
        const jelolt = () => [...el.querySelectorAll("input:checked")].map(x => Number(x.value));
        kitoltott = () => jelolt().length > 0;
        ertekel = () => {
            const j = jelolt();
            const helyes = f.tipus === "valaszt" ? [f.helyes] : f.helyes;
            const jo = j.length === helyes.length && helyes.every(h => j.includes(h));
            el.querySelectorAll("label").forEach(l => {
                const v = Number(l.querySelector("input").value);
                if (helyes.includes(v)) l.classList.add("jo"); else if (j.includes(v)) l.classList.add("rossz");
            });
            return { pont: jo ? 1 : 0, max: 1 };
        };
    }
    else if (f.tipus === "lyukas") {
        let html = f.szoveg;
        f.resek.forEach((r, i) => {
            const opc = r.kever === false ? r.opciok.map((_, j) => j) : kever(r.opciok.map((_, j) => j));
            html = html.replace(`[[${i}]]`, `<select data-res="${i}"><option value="">– válassz –</option>${opc.map(j => `<option value="${j}">${vesszo(r.opciok[j])}</option>`).join("")}</select>`);
        });
        el.innerHTML = fejlec + `<div class="lyukas">${html}</div>` + tipp + vj;
        const sel = [...el.querySelectorAll("select")];
        kitoltott = () => sel.some(s => s.value !== "");
        ertekel = () => {
            let p = 0;
            sel.forEach(s => {
                const r = f.resek[Number(s.dataset.res)];
                const jo = s.value !== "" && Number(s.value) === r.helyes;
                if (jo) p++;
                s.classList.add(jo ? "jo" : "rossz");
                if (!jo) s.title = "Helyesen: " + r.opciok[r.helyes].replace(/<[^>]+>/g, "");
            });
            return { pont: f.egyPont ? (p === sel.length ? 1 : 0) : p, max: f.egyPont ? 1 : sel.length };
        };
    }
    else if (f.tipus === "sorrend") {
        const kevert = kever(f.elemek.map((_, i) => i));
        el.innerHTML = fejlec + f.elemek.map((_, poz) => `<div class="sorrend-sor"><b>${poz + 1}.</b><select data-poz="${poz}"><option value="">– válassz –</option>
            ${kevert.map(i => `<option value="${i}">${f.elemek[i]}</option>`).join("")}</select></div>`).join("") + tipp + vj;
        const sel = [...el.querySelectorAll("select")];
        kitoltott = () => sel.some(s => s.value !== "");
        ertekel = () => {
            let jo = true;
            sel.forEach(s => { const ok = s.value !== "" && Number(s.value) === Number(s.dataset.poz); s.classList.add(ok ? "jo" : "rossz"); if (!ok) jo = false; });
            return { pont: jo ? 1 : 0, max: 1 };
        };
    }
    else if (f.tipus === "szam") {
        el.innerHTML = fejlec + f.mezok.map((m, i) => `<div class="szam-sor"><label>${m.cimke}</label><input data-m="${i}" inputmode="decimal" autocomplete="off"><span class="egyseg">${m.egyseg || ""}</span></div>`).join("") + tipp + vj;
        const inp = [...el.querySelectorAll("input")];
        kitoltott = () => inp.some(x => x.value.trim());
        ertekel = () => {
            let p = 0;
            inp.forEach(x => {
                const m = f.mezok[Number(x.dataset.m)];
                const q = qOlvas(x.value);
                const jo = q && Math.abs(q.ertek() - m.helyes) <= (m.tures ?? 0.011);
                if (jo) p++;
                x.classList.add(jo ? "jo" : "rossz");
                if (!jo) x.title = "Helyesen: " + (m.kiir ?? szamSzoveg(m.helyes));
            });
            return { pont: p, max: inp.length };
        };
    }
    else if (f.tipus === "sajat") {
        el.innerHTML = fejlec + `<textarea class="sajat-szoveg" placeholder="Írd ide a saját szavaiddal…"></textarea>` + tipp + vj;
        const ta = el.querySelector("textarea");
        kitoltott = () => ta.value.trim().length > 0;
        ertekel = () => {
            const ok = ta.value.trim().length >= (f.minHossz || 30);
            ta.readOnly = true;
            FV.kor.szabad = FV.kor.szabad || [];
            FV.kor.szabad.push({ kerdes: (f.kerdes || "").replace(/<[^>]+>/g, "").slice(0, 120), valasz: ta.value.trim() });
            return { pont: ok ? 1 : 0, max: 1, sajat: true };
        };
    }
    else if (f.tipus === "jelol") {
        // A szövegben {{így}} jelölt részek a helyesek; minden más szó is kattintható.
        const darabok = f.szoveg.split(/(\{\{[^}]+\}\}|<[^>]+>|[0-9A-Za-zÁÉÍÓÖŐÚÜŰáéíóöőúüű-]+)/).filter(x => x !== "");
        let html = "";
        darabok.forEach(d => {
            if (d.startsWith("{{")) html += `<span class="jelolheto" data-jo="1">${d.slice(2, -2)}</span>`;
            else if (d.startsWith("<")) html += d;
            else if (/^[0-9A-Za-zÁÉÍÓÖŐÚÜŰáéíóöőúüű-]+$/.test(d)) html += `<span class="jelolheto">${d}</span>`;
            else html += d;
        });
        el.innerHTML = fejlec + `<div class="halvany">Kattints a szavakra! Ha meggondoltad magad, kattints újra.</div><div class="jelolo-szoveg">${html}</div>` + tipp + vj;
        const spanok = [...el.querySelectorAll(".jelolheto")];
        let zarva = false;
        spanok.forEach(sp => sp.addEventListener("click", () => { if (!zarva) sp.classList.toggle("kijelolt"); }));
        kitoltott = () => spanok.some(sp => sp.classList.contains("kijelolt"));
        ertekel = () => {
            zarva = true;
            let talalt = 0, teves = 0, cel = 0;
            spanok.forEach(sp => {
                const jo = sp.dataset.jo === "1", jelolt = sp.classList.contains("kijelolt");
                if (jo) cel++;
                if (jo && jelolt) { talalt++; sp.classList.add("jo"); }
                else if (jo) sp.classList.add("kimaradt");
                else if (jelolt) { teves++; sp.classList.add("rossz"); }
            });
            return { pont: Math.max(0, talalt - teves), max: cel };
        };
    }
    else if (f.tipus === "beir") {
        let html = f.szoveg;
        f.resek.forEach((r, i) => {
            const sz = r.szeles || Math.max(2, ...r.helyes.map(h => h.length)) + 1;
            html = html.replace(`[[${i}]]`, `<input class="beir-mezo" data-res="${i}" size="${sz}" autocomplete="off" autocapitalize="off" spellcheck="false">`);
        });
        el.innerHTML = fejlec + `<div class="lyukas">${html}</div>` + tipp + vj;
        const inp = [...el.querySelectorAll("input")];
        kitoltott = () => inp.some(x => x.value.trim());
        const norm = s => { s = s.trim().replace(/\s+/g, " "); return f.kisNagy === false ? s.toLowerCase() : s; };
        ertekel = () => {
            let p = 0;
            inp.forEach(x => {
                const r = f.resek[Number(x.dataset.res)];
                const jo = r.helyes.some(h => norm(h) === norm(x.value));
                if (jo) p++;
                x.classList.add(jo ? "jo" : "rossz");
                if (!jo) x.title = "Helyesen: " + r.helyes[0];
            });
            return { pont: p, max: inp.length };
        };
    }
    else if (f.tipus === "merleg") {
        return merlegMegjelenit(f, el, fejlec, tipp, vj);
    }

    return {
        f, kitoltott,
        ertekel: () => {
            const e = ertekel();
            el.querySelectorAll("input, select").forEach(x => x.disabled = true);
            visszajelzesKiir(el, f, e);
            return e;
        }
    };
}

function visszajelzesKiir(el, f, e) {
    const d = el.querySelector(".visszajelzes");
    const tip = e.pont === e.max ? "jo" : e.pont > 0 ? "reszben" : "rossz";
    let s = e.sajat
        ? (e.pont ? "📝 <b>Köszönöm!</b> Nézd meg a mintát, és pipáld ki, amit a te válaszod is tartalmaz:" : "📝 <b>Ez még nagyon rövid.</b> Nézd meg a mintát:")
        : (tip === "jo" ? "✔️ <b>Helyes!</b> " : tip === "reszben" ? "🟡 <b>Részben jó.</b> " : "❌ <b>Nem egészen.</b> ");
    if (e.sajat) s += `<div class="idezet">${f.minta}</div><div class="onellenorzes">${(f.ellenorzo || []).map(x => `<label><input type="checkbox"> ${x}</label>`).join("")}</div>`;
    if (f.tipus === "lyukas" && tip !== "jo") s += "A piros mezőknél a helyes válasz: " + f.resek.map((r, i) => `<b>${i + 1}.</b> ${r.opciok[r.helyes]}`).join(" · ") + "<br>";
    if (f.tipus === "sorrend" && tip !== "jo") s += "A helyes sorrend: " + f.elemek.map((x, i) => `<b>${i + 1}.</b> ${x}`).join(" → ") + "<br>";
    if (f.tipus === "beir" && tip !== "jo") s += "Helyesen: " + f.resek.map((r, i) => `<b>${i + 1}.</b> ${r.helyes[0]}`).join(" · ") + "<br>";
    if (f.tipus === "jelol" && tip !== "jo") s += "Zölddel a jól megtalált, sárgán aláhúzva a kimaradt, pirossal a tévesen kijelölt részek. ";
    if (f.tipus === "szam" && tip !== "jo") s += "Helyesen: " + f.mezok.map(m => `${m.cimke ? m.cimke.replace(/:\s*$/, "").replace(/=\s*$/, "=") + " " : ""}<b>${m.kiir ?? szamSzoveg(m.helyes)}</b> ${m.egyseg || ""}`).join(" · ") + "<br>";
    if (f.magyarazat) s += " " + f.magyarazat;
    d.innerHTML = vesszo(s);
    d.className = "visszajelzes " + (e.sajat ? "reszben" : tip);
    d.hidden = false;
    const pj = el.querySelector("[data-pont]");
    if (pj) pj.textContent = `${e.pont} / ${e.max} pont`;
    if (e.sajat) d.querySelectorAll("input").forEach(x => x.disabled = false);
}

// ---------------------------------------------------------------- mérleg (egyenletrendezés)
function merlegMegjelenit(f, el, fejlec, tipp, vj) {
    let allapot = { b: oldal(f.bal), j: oldal(f.jobb) };
    const elozmeny = []; // [{b, j, muvelet}]
    el.innerHTML = fejlec + `<div class="merleg">
        <div class="merleg-kep"><div class="merleg-tal" data-o="b"></div><div class="merleg-kozep">=</div><div class="merleg-tal" data-o="j"></div></div>
        <div class="merleg-vezerlo">
            <b>Mindkét oldalon:</b>
            <select data-m="op"><option value="+">hozzáadok (+)</option><option value="-">elveszek (−)</option><option value="*">megszorzom (·)</option><option value="/">elosztom (:)</option></select>
            <input data-m="ertek" placeholder="pl. 3" inputmode="decimal" autocomplete="off">
            <select data-m="tag"><option value="szam">számot</option><option value="x">x-et (pl. 2 → 2x)</option></select>
            <button class="fv-gomb kicsi" data-m="vegrehajt">Mehet!</button>
            <button class="fv-gomb kicsi masodlagos" data-m="zarojel" hidden>Zárójel felbontása</button>
            <button class="fv-gomb kicsi masodlagos" data-m="vissza">↶ Vissza</button>
        </div>
        <div class="merleg-uzenet"></div>
        <div class="merleg-naplo"></div></div>` + tipp + vj;
    const q = s => el.querySelector(`[data-m="${s}"]`);
    const uzen = (s, hiba) => { const u = el.querySelector(".merleg-uzenet"); u.innerHTML = s; u.className = "merleg-uzenet " + (hiba ? "hiba-uzenet" : ""); };
    let kesz = false;
    function megoldva(a) {
        const xOldal = o => !o.k && o.ox.egy() && o.oc.nulla();
        const szamOldal = o => !o.k && o.ox.nulla();
        return (xOldal(a.b) && szamOldal(a.j)) || (xOldal(a.j) && szamOldal(a.b));
    }
    function rajzol(villan) {
        el.querySelector('[data-o="b"]').innerHTML = `<span class="matek">${oldalHTML(allapot.b)}</span>`;
        el.querySelector('[data-o="j"]').innerHTML = `<span class="matek">${oldalHTML(allapot.j)}</span>`;
        if (villan) el.querySelectorAll(".merleg-tal").forEach(t => { t.classList.remove("villan"); void t.offsetWidth; t.classList.add("villan"); });
        q("zarojel").hidden = !(allapot.b.k || allapot.j.k);
        el.querySelector(".merleg-naplo").innerHTML = elozmeny.map(e => `<div><span>${egyenletHTML(e.b, e.j)}</span><span class="muvelet">${e.muvelet}</span></div>`).join("")
            + `<div><span>${egyenletHTML(allapot.b, allapot.j)}</span><span>${megoldva(allapot) ? "✔" : ""}</span></div>`;
        q("tag").disabled = q("op").value === "*" || q("op").value === "/";
        if (q("tag").disabled) q("tag").value = "szam";
    }
    q("op").addEventListener("change", () => rajzol(false));
    function alkalmaz(o, op, v, x) {
        o = { ...o };
        if (op === "+" || op === "-") {
            const d = op === "+" ? v : v.neg();
            if (x) o.ox = o.ox.add(d); else o.oc = o.oc.add(d);
        } else {
            const m = op === "*" ? v : new Q(v.d, v.n);
            if (o.k) o.k = o.k.mul(m);
            o.ox = o.ox.mul(m); o.oc = o.oc.mul(m);
            if (o.k && o.k.egy()) { o.ox = o.ox.add(o.ix); o.oc = o.oc.add(o.ic); o.k = null; }
        }
        return o;
    }
    q("vegrehajt").addEventListener("click", () => {
        if (kesz) return;
        const op = q("op").value, v = qOlvas(q("ertek").value), x = q("tag").value === "x";
        if (!v) { uzen("Írj be egy számot a mezőbe (lehet negatív vagy tört is, pl. −2 vagy 1/2)!", true); return; }
        if ((op === "*" || op === "/") && v.nulla()) { uzen("Nullával nem szabad szorozni (minden eltűnne) és osztani sem lehet!", true); return; }
        if (v.n < 0 && (op === "+" || op === "-")) { /* engedjük, de szólunk */ }
        const jel = { "+": "+", "-": "−", "*": "·", "/": ":" }[op];
        const ertekHTML = (v.n < 0 ? "(−" + v.abs().html() + ")" : v.html()) + (x ? "<i>x</i>" : "");
        elozmeny.push({ b: allapot.b, j: allapot.j, muvelet: "| " + jel + " " + ertekHTML });
        allapot = { b: alkalmaz(allapot.b, op, v, x), j: alkalmaz(allapot.j, op, v, x) };
        q("ertek").value = "";
        uzen(megoldva(allapot) ? "🎉 Kész! Megvan az x értéke. Most nyomd meg az Ellenőrzés gombot (vagy folytasd a többi feladattal)." :
            (allapot.b.ox.nulla() && allapot.j.ox.nulla() && !allapot.b.k && !allapot.j.k) ? "Hoppá, eltűnt az x mindkét oldalról! Lépj vissza (↶)." : "");
        rajzol(true);
    });
    q("ertek").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); q("vegrehajt").click(); } });
    q("zarojel").addEventListener("click", () => {
        if (kesz) return;
        elozmeny.push({ b: allapot.b, j: allapot.j, muvelet: "zárójelbontás" });
        const bont = o => o.k ? { ...o, ox: o.ox.add(o.k.mul(o.ix)), oc: o.oc.add(o.k.mul(o.ic)), k: null } : o;
        allapot = { b: bont(allapot.b), j: bont(allapot.j) };
        uzen(""); rajzol(true);
    });
    q("vissza").addEventListener("click", () => {
        if (kesz || !elozmeny.length) return;
        const e = elozmeny.pop(); allapot = { b: e.b, j: e.j }; uzen(""); rajzol(false);
    });
    rajzol(false);
    return {
        f, kitoltott: () => elozmeny.length > 0,
        ertekel: () => {
            kesz = true;
            el.querySelectorAll("input, select, button").forEach(x => x.disabled = true);
            const ok = megoldva(allapot);
            const ertek = ok ? (allapot.b.ox.nulla() ? allapot.b.oc : allapot.j.oc) : null;
            const lepes = elozmeny.length;
            let pont = 0;
            if (ok && Math.abs(ertek.ertek() - f.megoldas) < 1e-9) pont = lepes <= (f.optimalis || 2) + 1 ? 2 : 1;
            const e = { pont, max: 2 };
            const extra = ok ? (pont === 2 ? `Ügyes, ${lepes} lépésből megvolt!` : `Jó a megoldás, de ${lepes} lépés kellett hozzá – ${f.optimalis || 2} lépésből is kijön. `) : "Nem jutottál el az x = szám alakig. ";
            const fRegi = f.magyarazat; f.magyarazat = extra + (fRegi || ""); visszajelzesKiir(el, f, e); f.magyarazat = fRegi;
            return e;
        }
    };
}

// ---------------------------------------------------------------- villámkör (időre, nem számít a jegybe)
// A GYAKORLO.villam = { ido: másodperc, leiras, feladat() } ; feladat() → { kerdes, valasz: [elfogadott szövegek] } vagy { kerdes, opciok, helyes }
function villamKor() {
    const v = FV.cfg.villam;
    const kor = { villam: true, pont: 0, rossz: 0, kezd: Date.now(), hibak: [] };
    FV.kor = kor;
    const t = $fv("fo-terulet");
    t.innerHTML = `<div class="task-card villam-kartya">
        <div class="kor-fejlec"><h3 style="margin:0">⚡ Villámkör</h3><button class="fv-gomb kicsi masodlagos" id="vissza-gomb">⬅ Vissza</button></div>
        <div class="villam-ido"><div id="villam-sav"></div></div>
        <div class="villam-allas"><span>✔ <b id="v-jo">0</b></span><span>✘ <b id="v-rossz">0</b></span><span>⏱ <b id="v-mp">${v.ido}</b> mp</span></div>
        <div id="villam-feladat" class="villam-feladat"></div>
        <div id="villam-visszajelzes" class="villam-vj"></div></div>`;
    $fv("vissza-gomb").addEventListener("click", () => { clearInterval(kor.ora); pultMutat(); });
    let akt = null;
    const kovetkezo = () => {
        akt = v.feladat();
        const h = $fv("villam-feladat");
        if (akt.opciok) {
            const sorrend = kever(akt.opciok.map((_, i) => i));
            h.innerHTML = `<div class="villam-kerdes">${akt.kerdes}</div><div class="villam-gombok">${sorrend.map(i => `<button class="fv-gomb" data-i="${i}">${akt.opciok[i]}</button>`).join("")}</div>`;
            h.querySelectorAll("button").forEach(b => b.addEventListener("click", () => valaszol(Number(b.dataset.i) === akt.helyes, akt.opciok[akt.helyes])));
        } else {
            h.innerHTML = `<div class="villam-kerdes">${akt.kerdes}</div><input id="villam-input" class="fv-input" autocomplete="off" inputmode="${akt.szoveges ? "text" : "decimal"}" placeholder="válasz + Enter"><button class="fv-gomb" id="villam-ok">OK</button>`;
            const inp = $fv("villam-input"); inp.focus();
            const kuld = () => {
                const be = inp.value.trim().replace(/\s+/g, " ");
                if (!be) return;
                const jo = akt.valasz.some(x => {
                    if (akt.szoveges) return x.toLowerCase() === be.toLowerCase();
                    const a = qOlvas(be), b = qOlvas(x);
                    return a && b && Math.abs(a.ertek() - b.ertek()) < 1e-9;
                });
                valaszol(jo, akt.valasz[0]);
            };
            inp.addEventListener("keydown", e => { if (e.key === "Enter") kuld(); });
            $fv("villam-ok").addEventListener("click", kuld);
        }
    };
    const valaszol = (jo, helyes) => {
        if (kor.vege) return;
        if (jo) kor.pont++; else { kor.rossz++; if (kor.hibak.length < 15) kor.hibak.push(akt.kerdes.replace(/<[^>]+>/g, "")); }
        $fv("v-jo").textContent = kor.pont; $fv("v-rossz").textContent = kor.rossz;
        const vj = $fv("villam-visszajelzes");
        vj.innerHTML = jo ? "✔" : `✘ helyesen: <b>${helyes}</b>`;
        vj.className = "villam-vj " + (jo ? "jo" : "rossz");
        kovetkezo();
    };
    kor.ora = setInterval(() => {
        const hatra = Math.max(0, v.ido - Math.floor((Date.now() - kor.kezd) / 1000));
        $fv("v-mp").textContent = hatra;
        $fv("villam-sav").style.width = (hatra / v.ido * 100) + "%";
        if (hatra <= 0) villamVege(kor);
    }, 250);
    kovetkezo();
}
function villamVege(kor) {
    if (kor.vege) return;
    kor.vege = true; clearInterval(kor.ora);
    const oa = oldalAllapot();
    const regi = oa.villamRekord || 0;
    const rekord = kor.pont > regi;
    if (rekord) oa.villamRekord = kor.pont;
    // a rossz válaszok levonódnak, hogy ne érje meg találgatni
    const erme = Math.max(0, Math.min(30, kor.pont - kor.rossz)) + (rekord && regi ? 5 : 0);
    FV.all.erme += erme; FV.all.xp += kor.pont;
    szinkron({ ido: new Date().toISOString(), oldal: FV.cfg.oldal, keszseg: "VILLÁM", szint: "", pont: kor.pont, max: kor.pont + kor.rossz,
        szazalek: kor.pont + kor.rossz ? Math.round(kor.pont / (kor.pont + kor.rossz) * 100) : 0, perc: Math.round(FV.cfg.villam.ido / 60), hibak: kor.hibak.join(" | "), szabad: [], jegyKonfig: jegyKonfig() });
    $fv("villam-feladat").innerHTML = `<div class="eredmeny-kartya"><div class="nagy">${kor.pont} jó válasz</div>
        <p>${kor.rossz} rossz · ${rekord ? (regi ? "🏆 <b>Új rekord!</b> (+5 🪙)" : "Ez az első rekordod!") : "A rekordod: " + regi}</p>
        <p><b>+${erme} 🪙</b> <span class="halvany">(jó válaszok mínusz rossz válaszok, legfeljebb 30)</span></p>
        ${kor.hibak.length ? `<details><summary>Amit elrontottál</summary><ul>${kor.hibak.map(h => `<li>${escFv(h)}</li>`).join("")}</ul></details>` : ""}
        <div class="gomb-sor" style="justify-content:center"><button class="fv-gomb" id="villam-ujra">⚡ Újra</button><button class="fv-gomb masodlagos" id="pult-gomb">🏠 Vissza a pulthoz</button></div></div>`;
    $fv("villam-visszajelzes").innerHTML = "";
    $fv("villam-ujra").addEventListener("click", villamKor);
    $fv("pult-gomb").addEventListener("click", pultMutat);
    miniStatusz();
}

// ---------------------------------------------------------------- kiértékelés
function korEllenoriz() {
    const kor = FV.kor;
    if (kor.kesz) return;
    const ures = kor.ertekelok.filter(e => !e.kitoltott()).length;
    if (ures && !confirm(`${ures} feladathoz még nem írtál semmit. Biztosan ellenőrizzem?`)) return;
    kor.kesz = true;
    $fv("ellenoriz-gomb").disabled = true;
    const eredm = kor.ertekelok.map(e => ({ ...e.ertekel(), f: e.f }));
    const pont = eredm.reduce((a, e) => a + e.pont, 0), max = eredm.reduce((a, e) => a + e.max, 0);
    const szazalek = max ? Math.round(pont / max * 100) : 0;
    const oa = oldalAllapot();

    // statisztika készségenként
    const kesszegenkent = {};
    eredm.forEach(e => {
        const k = e.f.keszseg;
        (oa.stat[k] = oa.stat[k] || []).push(e.max ? Math.round(e.pont / e.max * 100) / 100 : 0);
        if (oa.stat[k].length > 30) oa.stat[k] = oa.stat[k].slice(-30);
        kesszegenkent[k] = kesszegenkent[k] || [0, 0];
        kesszegenkent[k][0] += e.pont; kesszegenkent[k][1] += e.max;
    });

    // érmék és XP
    let erme = pont, xp = pont * 2, bonuszok = [];
    const ma = maiNap();
    if (!FV.all.napok.includes(ma)) { FV.all.napok.push(ma); erme += 5; bonuszok.push("+5 🪙 napi első kör"); }
    let ujCsillag = false;
    if (kor.diag) {
        erme += 10; xp += 10; bonuszok.push("+10 🪙 a felmérésért");
        oa.diag = { datum: ma, eredmeny: Object.fromEntries(Object.entries(kesszegenkent).map(([k, [p, m]]) => [k, m ? Math.round(p / m * 100) : 0])) };
    } else {
        const kulcs = komboKulcs(kor.kId, kor.szint);
        const kb = oa.kombok[kulcs] || { legjobb: 0, db: 0 };
        const regiCsillag = csillagErtek(kb.legjobb);
        kb.db++; kb.legjobb = Math.max(kb.legjobb, szazalek); kb.utolso = ma;
        oa.kombok[kulcs] = kb;
        if (szazalek >= FV_TELJES) { erme += 5; xp += 5; bonuszok.push("+5 🪙 legalább " + FV_TELJES + "%"); }
        if (csillagErtek(kb.legjobb) > regiCsillag) { const b = Math.round(10 * komboSuly(FV.cfg.keszsegek.find(x => x.id === kor.kId), kor.szint)); erme += b; ujCsillag = true; bonuszok.push(`+${b} 🪙 új csillag!`); }
    }
    oa.korok = (oa.korok || 0) + 1;
    const regiSzint = figuraSzint(FV.all.xp);
    FV.all.erme += erme; FV.all.xp += xp;
    const ujSzint = figuraSzint(FV.all.xp);

    // naplózás a szerverre
    const rosszak = eredm.filter(e => e.pont < e.max).map(e => (e.f.azon || e.f.keszseg + "?") + (e.pont ? "~" : "")).join(", ");
    const j = jegySzamol();
    szinkron({
        ido: new Date().toISOString(), oldal: FV.cfg.oldal, keszseg: kor.diag ? "FELMÉRÉS" : kor.kId, szint: kor.diag ? "" : kor.szint,
        pont, max, szazalek, perc: Math.round((Date.now() - kor.kezdes) / 6e4), hibak: rosszak, szabad: kor.szabad || [],
        diag: kor.diag ? oa.diag.eredmeny : null, csillag: j.pont, csillagMax: j.osszes, jegy: j.jegy, jegyKonfig: jegyKonfig(),
        jartassag: Object.fromEntries(FV.cfg.keszsegek.map(k => [k.nev, kesszegJartassag(k.id) == null ? "" : Math.round(kesszegJartassag(k.id) * 100)])),
    });

    // eredmény kártya
    let diagHTML = "";
    if (kor.diag) {
        diagHTML = `<h4>Az eredményed készségenként</h4>` + FV.cfg.keszsegek.map(k => {
            const v = oa.diag.eredmeny[k.id] ?? 0;
            return `<div class="diag-sav"><span>${k.nev}</span><div class="sav"><div style="width:${v}%;background:${mesterSzin(v / 100)}"></div></div><b>${v}%</b></div>`;
        }).join("") + `<p>Ahol rövid a csík, ott érdemes kezdeni – a pulton a gép ezt fogja ajánlani.</p>`;
    }
    $fv("kor-eredmeny").innerHTML = `<div class="task-card eredmeny-kartya">
        <div class="nagy">${pont} / ${max} pont (${szazalek}%)</div>
        <p>${szazalek >= FV_TELJES ? "🏆 Szuper! " + (kor.diag ? "" : "Ez a kör ⭐ csillagot ér.") : szazalek >= FV_FEL ? "👍 Szép! " + (kor.diag ? "" : `${FV_TELJES}%-tól jár a teljes csillag – próbáld újra!`) : "Nézd át a magyarázatokat a feladatoknál, aztán próbáld újra – minden kör új feladatokat sorsol!"}</p>
        <p><b>+${erme} 🪙</b> és <b>+${xp} XP</b> ${bonuszok.length ? "<br><span class='halvany'>" + bonuszok.join(" · ") + "</span>" : ""}</p>
        ${ujSzint > regiSzint ? `<p class="kiemeles">🎉 A figurád szintet lépett: ${ujSzint}. szint! Nézz be a boltba, lehet, hogy új tárgy is elérhető lett.</p>` : ""}
        ${diagHTML}
        <div class="gomb-sor" style="justify-content:center">
            ${kor.diag ? "" : `<button class="fv-gomb" id="ujra-gomb">🔄 Még egy ilyen kör</button>`}
            <button class="fv-gomb ${kor.diag ? "" : "masodlagos"}" id="pult-gomb">🏠 Vissza a pulthoz</button>
            <button class="fv-gomb kiemelt" id="bolt2-gomb">🛒 Bolt</button></div></div>`;
    if ($fv("ujra-gomb")) $fv("ujra-gomb").addEventListener("click", () => korIndit(kor.kId, kor.szint));
    $fv("pult-gomb").addEventListener("click", pultMutat);
    $fv("bolt2-gomb").addEventListener("click", boltMutat);
    miniStatusz();
    ermeFelugro("+" + erme + " 🪙", $fv("kor-eredmeny"));
    $fv("kor-eredmeny").scrollIntoView({ behavior: "smooth", block: "center" });
}

// ---------------------------------------------------------------- véletlen átállítás elleni védelem
// Ha a diák rákattint egy válaszra, majd a nyilakkal görgetné az oldalt, a böngésző a nyíllal
// a választ is átállítaná (rádiógomb, legördülő lista). Ezért választás után levesszük róla a fókuszt,
// és a rádiógombokon a nyilak az oldalt görgetik.
document.addEventListener("change", e => {
    const t = e.target;
    if (t.closest && t.closest("#kor-feladatok") && t.matches("input[type=radio], input[type=checkbox], select")) t.blur();
});
document.addEventListener("keydown", e => {
    const t = e.target;
    if (!t.matches || !t.matches("#kor-feladatok input[type=radio]")) return;
    const lepes = { ArrowDown: 60, ArrowUp: -60, ArrowRight: 0, ArrowLeft: 0 }[e.key];
    if (lepes === undefined) return;
    e.preventDefault();
    if (lepes) window.scrollBy({ top: lepes });
});

// ---------------------------------------------------------------- indulás
document.addEventListener("DOMContentLoaded", () => {
    if (typeof GYAKORLO === "undefined" || window.FV_TANARI) return;
    FV.cfg = GYAKORLO;
    belepesInit();
});
