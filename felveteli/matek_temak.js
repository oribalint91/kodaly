// =====================================================================
//  MATEK FELVÉTELI GYAKORLÓ – FELVÉTELI TÉMAKÖRÖK (2. csomag)
//  A matek_feladatok.js után kell betölteni: annak segédfüggvényeit (V, T, L, N, X, rag, SZOR…) használja,
//  és a végén hozzáadja az új készségeket a GYAKORLO-hoz.
// =====================================================================

const S = (kerdes, elemek, magyarazat = "", extra = {}) => ({ tipus: "sorrend", kerdes, elemek, magyarazat, ...extra });
const BEIR = (kerdes, szoveg, resek, magyarazat = "", extra = {}) => ({ tipus: "beir", kerdes, szoveg, resek: resek.map(h => ({ helyes: Array.isArray(h) ? h.map(String) : [String(h)] })), magyarazat, ...extra });
const PONTOS = { tures: 1e-9 };
const sz = x => szamSzoveg(x);                       // 2.5 → "2,5"
const ft = x => x.toLocaleString("hu-HU") + " Ft";
function tortSz(n, d) { const q = new Q(n, d); return q.d === 1 ? String(q.n) : `${q.n}/${q.d}`; }
function tortH(n, d) { const q = new Q(n, d); return (q.n < 0 ? "−" : "") + q.abs().html(); }
function rawTort(n, d) { return (n < 0 ? "−" : "") + `<span class="tort"><span>${Math.abs(n)}</span><span>${d}</span></span>`; }
const minusz = x => String(x).replace("-", "−");
function kerekit(x, h) { return Math.round(x / h) * h; }

// ---------------------------------------------------------------- SVG ábrák
function oszlopSVG(cimkek, ertekek, cim, egyseg) {
    const W = 520, H = 270, bal = 46, alul = 40, fent = 30;
    const max = Math.max(...ertekek), lepes = max > 100 ? 20 : 5;
    const felso = Math.ceil(max / lepes) * lepes;
    const y = v => H - alul - (v / felso) * (H - alul - fent);
    const bw = (W - bal - 20) / cimkek.length;
    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" class="abra" role="img" aria-label="${escFv(cim)}">
        <text x="${W / 2}" y="18" text-anchor="middle" font-weight="bold" font-size="14">${cim}</text>`;
    for (let v = 0; v <= felso; v += lepes) s += `<line x1="${bal}" x2="${W - 10}" y1="${y(v)}" y2="${y(v)}" stroke="#999" stroke-width="${v ? 0.5 : 1.5}" stroke-dasharray="${v ? "3 3" : ""}"/><text x="${bal - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11">${v}</text>`;
    cimkek.forEach((c, i) => {
        const x = bal + i * bw + bw * 0.18, w = bw * 0.64;
        s += `<rect x="${x}" y="${y(ertekek[i])}" width="${w}" height="${y(0) - y(ertekek[i])}" fill="#3498db" rx="2"/>
            <text x="${x + w / 2}" y="${H - alul + 16}" text-anchor="middle" font-size="12">${c}</text>`;
    });
    s += `<text x="12" y="${fent - 8}" font-size="11">${egyseg}</text></svg>`;
    return s;
}
function teglalapSVG(a, b, ea = "cm") {
    return `<svg viewBox="0 0 300 170" width="300" class="abra"><rect x="50" y="25" width="200" height="110" fill="rgba(52,152,219,.15)" stroke="#2c3e50" stroke-width="2"/>
        <text x="150" y="155" text-anchor="middle" font-size="14">${sz(a)} ${ea}</text><text x="268" y="85" font-size="14">${sz(b)} ${ea}</text></svg>`;
}
function haromszogSVG(cA, cB, cC) { // a három szög felirata (szöveg, lehet "?")
    return `<svg viewBox="0 0 320 190" width="320" class="abra"><polygon points="30,165 290,165 110,25" fill="rgba(46,204,113,.15)" stroke="#2c3e50" stroke-width="2"/>
        <text x="58" y="158" font-size="14">${cA}</text><text x="238" y="158" font-size="14">${cB}</text><text x="100" y="62" font-size="14">${cC}</text></svg>`;
}
function magassagosSVG(tipus, a, m, c) {
    let alak, cimke = "";
    if (tipus === "haromszog") alak = `<polygon points="30,150 270,150 180,30" fill="rgba(155,89,182,.15)" stroke="#2c3e50" stroke-width="2"/><line x1="180" y1="30" x2="180" y2="150" stroke="#c0392b" stroke-dasharray="5 4" stroke-width="2"/>`;
    else if (tipus === "paralelogramma") alak = `<polygon points="30,150 230,150 290,40 90,40" fill="rgba(155,89,182,.15)" stroke="#2c3e50" stroke-width="2"/><line x1="90" y1="40" x2="90" y2="150" stroke="#c0392b" stroke-dasharray="5 4" stroke-width="2"/>`;
    else { alak = `<polygon points="30,150 290,150 220,40 90,40" fill="rgba(155,89,182,.15)" stroke="#2c3e50" stroke-width="2"/><line x1="90" y1="40" x2="90" y2="150" stroke="#c0392b" stroke-dasharray="5 4" stroke-width="2"/>`; cimke = `<text x="155" y="32" text-anchor="middle" font-size="14">c = ${sz(c)} cm</text>`; }
    const mx = tipus === "haromszog" ? 186 : 96;
    return `<svg viewBox="0 0 320 180" width="320" class="abra">${alak}${cimke}<text x="160" y="172" text-anchor="middle" font-size="14">a = ${sz(a)} cm</text><text x="${mx}" y="100" font-size="14" fill="#c0392b">m = ${sz(m)} cm</text></svg>`;
}
function teglatestSVG(a, b, c) {
    return `<svg viewBox="0 0 320 210" width="320" class="abra">
        <polygon points="40,70 210,70 270,25 100,25" fill="rgba(52,152,219,.25)" stroke="#2c3e50" stroke-width="2"/>
        <polygon points="210,70 270,25 270,145 210,190" fill="rgba(52,152,219,.35)" stroke="#2c3e50" stroke-width="2"/>
        <rect x="40" y="70" width="170" height="120" fill="rgba(52,152,219,.15)" stroke="#2c3e50" stroke-width="2"/>
        <text x="125" y="206" text-anchor="middle" font-size="14">${sz(a)} cm</text><text x="248" y="182" font-size="14">${sz(b)} cm</text><text x="6" y="135" font-size="14">${sz(c)} cm</text></svg>`;
}
function lAlakSVG(A, B, a, b) { // A×B téglalapból kivágva a×b a jobb felső sarokból
    const k = 220 / Math.max(A, B), w = A * k, h = B * k, cw = a * k, ch = b * k, x0 = 50, y0 = 20;
    return `<svg viewBox="0 0 330 ${h + 60}" width="330" class="abra">
        <polygon points="${x0},${y0} ${x0 + w - cw},${y0} ${x0 + w - cw},${y0 + ch} ${x0 + w},${y0 + ch} ${x0 + w},${y0 + h} ${x0},${y0 + h}" fill="rgba(230,126,34,.18)" stroke="#2c3e50" stroke-width="2"/>
        <text x="${x0 + w / 2}" y="${y0 + h + 18}" text-anchor="middle" font-size="13">${A} cm</text><text x="${x0 - 8}" y="${y0 + h / 2}" text-anchor="end" font-size="13">${B} cm</text>
        <text x="${x0 + w - cw / 2}" y="${y0 + ch - 6}" text-anchor="middle" font-size="12" fill="#c0392b">${a} cm</text><text x="${x0 + w + 4}" y="${y0 + ch / 2 + 4}" font-size="12" fill="#c0392b">${b} cm</text>
        <rect x="${x0 + w - cw}" y="${y0}" width="${cw}" height="${ch}" fill="none" stroke="#c0392b" stroke-dasharray="4 4"/></svg>`;
}

// =====================================================================
//  6. SZÁMOLÁS SZÁMOLÓGÉP NÉLKÜL
// =====================================================================
const SZAMOLAS = {
    1: [
        () => {
            const a = veletlen(2, 20), b = veletlen(2, 9), c = veletlen(2, 9), d = veletlen(2, 9);
            const t = valassz([
                [`${a} + ${b} · ${c}`, a + b * c, `Előbb a szorzás: ${b} · ${c} = ${b * c}, utána ${a} + ${b * c} = ${a + b * c}.`],
                [`(${a} + ${b}) · ${c}`, (a + b) * c, `A zárójel az első: ${a} + ${b} = ${a + b}, aztán · ${c} = ${(a + b) * c}.`],
                [`${a + b * c} − ${b * c} : ${c}`, a + b * c - b, `Előbb az osztás: ${b * c} : ${c} = ${b}, aztán ${a + b * c} − ${b} = ${a + b * c - b}.`],
                [`${b} · ${c} − ${d} · 2`, b * c - d * 2, `Mindkét szorzást előbb: ${b * c} − ${d * 2} = ${b * c - d * 2}.`],
                [`${a} − ${b} + ${c}`, a - b + c, `Összeadás és kivonás balról jobbra: ${a} − ${b} = ${a - b}, + ${c} = ${a - b + c}. (Nem ${a} − ${b + c}!)`]]);
            return N(`Számold ki! ${X(t[0])}`, [["Eredmény:", t[1], ""]], t[2] + " <b>Műveleti sorrend:</b> zárójel → szorzás, osztás → összeadás, kivonás; az azonos rangú műveleteket balról jobbra.");
        },
        () => {
            const a = veletlen(2, 15), b = veletlen(2, 15);
            const t = valassz([[`${a} + (−${b})`, a - b], [`−${a} − ${b}`, -a - b], [`−${a} + ${b}`, b - a], [`${a} − (−${b})`, a + b], [`−${a} − (−${b})`, b - a]]);
            return N(`Számold ki! ${X(t[0])}`, [["Eredmény:", t[1], ""]], `Az eredmény: ${minusz(t[1])}. Negatív szám hozzáadása olyan, mint a kivonás: + (−${b}) = − ${b}. Negatív szám kivonása olyan, mint az összeadás: − (−${b}) = + ${b}. Ha bizonytalan vagy, gondolj a hőmérőre: lefelé mínusz, felfelé plusz.`);
        },
        () => {
            const x = veletlen(1000, 9999) + veletlen(1, 9) / 10;
            return N(`Kerekítsd a ${X(sz(x))} számot!`, [["tízesekre:", kerekit(x, 10), ""], ["százasokra:", kerekit(x, 100), ""], ["egészekre:", Math.round(x), ""]],
                "Kerekítésnél azt a számjegyet nézd, amelyik <b>közvetlenül utána</b> jön: ha 5, 6, 7, 8 vagy 9, felfelé kerekítünk, ha 0–4, lefelé.");
        },
        () => {
            const t = valassz([[1, 2, "0,5"], [1, 4, "0,25"], [3, 4, "0,75"], [1, 5, "0,2"], [2, 5, "0,4"], [3, 5, "0,6"], [1, 10, "0,1"], [7, 10, "0,7"], [1, 8, "0,125"], [1, 20, "0,05"], [3, 20, "0,15"]]);
            const rossz = egyedi([`${t[0]},${t[1]}`, `0,${t[0]}${t[1]}`, `${t[1]},${t[0]}`, `0,${t[1]}`]).filter(x => x !== t[2]).slice(0, 3);
            return V(`Melyik tizedes tört egyenlő ezzel: ${X(tortH(t[0], t[1]))}?`, [t[2], ...rossz],
                `A tört azt jelenti: számláló osztva a nevezővel. ${t[0]} : ${t[1]} = ${t[2]}. A törtvonal nem „vessző”!`);
        },
        () => {
            const d = valassz([2, 3, 4, 5, 6]), n = veletlen(1, 8), k = valassz([2, 3, 4, 5]);
            const nn = n * k, dd = d * k;
            if (lnko(n, d) !== 1) return SZAMOLAS[1][4]();
            return BEIR(`Egyszerűsítsd a lehető legjobban a törtet!`, `${X(rawTort(nn, dd))} = [[0]] <span class="halvany">(írd így: 2/3)</span>`, [[`${n}/${d}`]],
                `A számlálót és a nevezőt is elosztjuk a legnagyobb közös osztójukkal, ${rag(k, "val")}: ${nn} : ${k} = ${n}, ${dd} : ${k} = ${d}.`);
        }
    ],
    2: [
        () => {
            const nev = [2, 3, 4, 5, 6, 8, 10, 12];
            const b = valassz(nev), d = valassz(nev.filter(x => x !== b)), a = veletlen(1, b - 1) || 1, c = veletlen(1, d - 1) || 1;
            const op = valassz(["+", "−"]);
            const ered = op === "+" ? new Q(a, b).add(new Q(c, d)) : new Q(a, b).sub(new Q(c, d));
            const k = b * d / lnko(b, d);
            return N(`Számold ki! ${X(rawTort(a, b) + " " + op + " " + rawTort(c, d))} <span class="halvany">(Az eredményt írd tört alakban, pl. 7/12, vagy egész számként.)</span>`, [["Eredmény:", ered.ertek(), "", { ...PONTOS, kiir: tortSz(ered.n, ered.d) }]],
                `Közös nevezőre hozunk (${k}): ${rawTort(a * k / b, k)} ${op} ${rawTort(c * k / d, k)} = ${rawTort(op === "+" ? a * k / b + c * k / d : a * k / b - c * k / d, k)}${ered.d !== k ? ` = ${tortH(ered.n, ered.d)}` : ""}. Csak a <b>számlálókat</b> adjuk össze (vonjuk ki), a nevezőt nem!`);
        },
        () => {
            const d = valassz([3, 4, 5, 6, 8]), n = veletlen(1, d - 1), x = d * veletlen(3, 15);
            if (lnko(n, d) !== 1) return SZAMOLAS[2][1]();
            return N(`Mennyi a(z) ${X(String(x))} ${X(tortH(n, d))} része? (Mennyi ${X(tortH(n, d) + " · " + x)}?)`, [["Eredmény:", x * n / d, ""]],
                `Egy szám ${tortH(n, d)} részét úgy kapod, hogy elosztod ${d}-${RAGOK.val[d]}, és megszorzod ${n}-${RAGOK.val[n]}: ${x} : ${d} = ${x / d}, · ${n} = ${x * n / d}.`);
        },
        () => {
            const x = veletlen(12, 999) / 100, m = valassz([10, 100, 1000]), op = valassz(["·", ":"]);
            const e = op === "·" ? x * m : x / m;
            return N(`Számold ki! ${X(sz(x) + " " + op + " " + m)}`, [["Eredmény:", Math.round(e * 1e6) / 1e6, "", { tures: 1e-9 }]],
                `${op === "·" ? "Szorzásnál" : "Osztásnál"} ${rag(m, "val")} a tizedesvessző ${String(m).length - 1} hellyel ${op === "·" ? "jobbra" : "balra"} csúszik.`);
        },
        () => {
            const t = valassz([[2, veletlen(3, 7)], [3, veletlen(2, 4)], [10, veletlen(2, 6)], [5, 2], [5, 3], [4, 3], [-2, 3], [-2, 4], [-3, 2]]);
            const e = Math.pow(t[0], t[1]);
            const alap = t[0] < 0 ? `(−${-t[0]})` : t[0];
            return N(`Számold ki! ${X(alap + "<sup>" + t[1] + "</sup>")}`, [["Eredmény:", e, ""]],
                `A hatvány ismételt szorzás: ${Array(t[1]).fill(alap).join(" · ")} = ${e}. <b>Nem</b> ${alap} · ${t[1]}!${t[0] < 0 ? " Negatív szám páros kitevőn pozitív, páratlan kitevőn negatív." : ""}`);
        },
        () => {
            const t = valassz([["25%", "1/4", "0,25"], ["50%", "1/2", "0,5"], ["75%", "3/4", "0,75"], ["20%", "1/5", "0,2"], ["10%", "1/10", "0,1"], ["40%", "2/5", "0,4"], ["5%", "1/20", "0,05"]]);
            const rT = ["1/4", "1/2", "3/4", "1/5", "1/10", "2/5", "1/20", "1/25"].filter(x => x !== t[1]);
            const rD = ["0,25", "0,5", "0,75", "0,2", "0,1", "0,4", "0,05", "2,5"].filter(x => x !== t[2]);
            return L("Töltsd ki!", `${t[0]} = [[0]] (törtként) = [[1]] (tizedes törtként)`, [[t[1], ...mintaVesz(rT, 3)], [t[2], ...mintaVesz(rD, 3)]],
                "A százalék századrészt jelent: 25% = 25/100 = 1/4 = 0,25. Ezeket érdemes fejből tudni, mert a felvételin nincs számológép!");
        }
    ],
    3: [
        () => {
            const t = valassz([
                [`${tortH(1, 2)} + ${tortH(1, 3)} · ${tortH(3, 4)}`, new Q(1, 2).add(new Q(1, 3).mul(new Q(3, 4))), "Előbb a szorzás: 1/3 · 3/4 = 3/12 = 1/4. Aztán 1/2 + 1/4 = 3/4."],
                [`(${tortH(2, 3)} − ${tortH(1, 6)}) · 4`, new Q(2, 3).sub(new Q(1, 6)).mul(4), "Zárójel: 4/6 − 1/6 = 3/6 = 1/2. Aztán 1/2 · 4 = 2."],
                [`${tortH(3, 4)} : ${tortH(3, 8)}`, new Q(3, 4).div(new Q(3, 8)), "Törttel úgy osztunk, hogy a reciprokával szorzunk: 3/4 · 8/3 = 24/12 = 2."],
                [`${tortH(5, 6)} − ${tortH(1, 3)} : 2`, new Q(5, 6).sub(new Q(1, 3).div(2)), "Előbb az osztás: 1/3 : 2 = 1/6. Aztán 5/6 − 1/6 = 4/6 = 2/3."],
                [`2 − ${tortH(3, 5)} · ${tortH(5, 6)}`, new Q(2).sub(new Q(3, 5).mul(new Q(5, 6))), "Előbb a szorzás: 3/5 · 5/6 = 15/30 = 1/2. Aztán 2 − 1/2 = 3/2."]]);
            return N(`Számold ki! ${X(t[0])} <span class="halvany">(tört alakban vagy egészként)</span>`, [["Eredmény:", t[1].ertek(), "", { ...PONTOS, kiir: tortSz(t[1].n, t[1].d) }]], t[2] + " A műveleti sorrend törtekkel is ugyanaz!");
        },
        () => {
            const p = valassz([[12, 18], [8, 12], [15, 20], [24, 36], [14, 21], [16, 24], [9, 12], [20, 30], [18, 27], [6, 15]]);
            const a = p[0], b = p[1], g = lnko(a, b);
            return N(`Add meg a ${X(a)} és a ${X(b)} legnagyobb közös osztóját és legkisebb közös többszörösét!`, [["(a; b) = ", g, ""], ["[a; b] = ", a * b / g, ""]],
                `Prímtényezőkre bontva: a <b>legnagyobb közös osztóba</b> a közös prímtényezők kerülnek a legkisebb kitevőn, a <b>legkisebb közös többszörösbe</b> minden prímtényező a legnagyobb kitevőn. Ellenőrzés: (a; b) · [a; b] = a · b → ${g} · ${a * b / g} = ${a * b}.`);
        },
        () => {
            const a = veletlen(1, 3), b = veletlen(0, 2), c = veletlen(0, 1) || (b === 0 ? 1 : 0);
            const n = 2 ** a * 3 ** b * 5 ** c;
            const fel = (x, y, z) => [x ? `2${x > 1 ? "<sup>" + x + "</sup>" : ""}` : "", y ? `3${y > 1 ? "<sup>" + y + "</sup>" : ""}` : "", z ? `5${z > 1 ? "<sup>" + z + "</sup>" : ""}` : ""].filter(Boolean).join(" · ");
            const jo = fel(a, b, c);
            const rossz = egyedi([fel(a + 1, b, c), fel(a, b + 1, c), fel(a, b, c + 1), fel(Math.max(1, a - 1), b + 1, c)]).filter(x => x !== jo).slice(0, 3);
            return V(`Melyik a ${X(n)} prímtényezős felbontása?`, [X(jo), ...rossz.map(X)],
                `Osszuk el, ameddig lehet, a legkisebb prímekkel (2, 3, 5…): ${n} = ${jo}. A felbontásban <b>csak prímszámok</b> szerepelhetnek. Ellenőrzésként szorozd vissza!`);
        },
        () => {
            const oszto = valassz([3, 4, 9, 6]);
            const szamok = [];
            while (szamok.length < 5) { const x = veletlen(100, 9999); if (!szamok.includes(x)) szamok.push(x); }
            // legyen legalább 2 jó és 1 rossz
            szamok[0] = oszto * veletlen(20, 900); szamok[1] = oszto * veletlen(20, 900);
            if (szamok[4] % oszto === 0) szamok[4]++;
            if (new Set(szamok).size < 5) return SZAMOLAS[3][3]();
            const sorr = kever(szamok);
            const helyes = sorr.map((x, i) => x % oszto === 0 ? i : -1).filter(i => i >= 0);
            const szabaly = { 3: "a számjegyeinek összege osztható 3-mal", 9: "a számjegyeinek összege osztható 9-cel", 4: "az utolsó két jegyéből álló szám osztható 4-gyel", 6: "páros ÉS osztható 3-mal (számjegyösszeg)" }[oszto];
            return T(`Melyik szám osztható ${rag(oszto, "val")}? Jelöld be mindet!`, sorr.map(String), helyes,
                `Szabály: egy szám akkor osztható ${rag(oszto, "val")}, ha ${szabaly}. ` + sorr.map(x => `${x}: ${x % oszto === 0 ? "✔" : "✘"}`).join(", "), { kever: false });
        },
        () => {
            const a = veletlen(2, 5);
            return L("Mennyi?", `(−${a})² = [[0]]<br>−${a}² = [[1]]<br>(−${a})³ = [[2]]`, [[a * a, -a * a, 2 * a].map(x => String(x).replace("-", "−")), [-a * a, a * a, -2 * a].map(x => String(x).replace("-", "−")), [-(a ** 3), a ** 3, -3 * a].map(x => String(x).replace("-", "−"))],
                `(−${a})² = (−${a}) · (−${a}) = ${a * a}, de a −${a}² azt jelenti: −(${a} · ${a}) = −${a * a}, mert a hatványozás „erősebb” az előjelnél. Ez gyakori csapda!`);
        }
    ]
};

// =====================================================================
//  7. MÉRTÉKEGYSÉGEK
// =====================================================================
const MERTEK = {
    hossz: [["mm", 1], ["cm", 10], ["dm", 100], ["m", 1000], ["km", 1000000]],
    tomeg: [["g", 1], ["dkg", 10], ["kg", 1000], ["t", 1000000]],
    urtartalom: [["ml", 1], ["cl", 10], ["dl", 100], ["l", 1000], ["hl", 100000]],
    terulet: [["mm²", 1], ["cm²", 100], ["dm²", 10000], ["m²", 1000000]],
    terfogat: [["mm³", 1], ["cm³", 1000], ["dm³", 1000000], ["m³", 1000000000]],
};
function atvaltas(rendszer, maxLepes) {
    const r = MERTEK[rendszer];
    let i, j;
    do { i = veletlen(0, r.length - 1); j = veletlen(0, r.length - 1); } while (i === j || Math.abs(i - j) > maxLepes);
    const arany = r[i][1] / r[j][1]; // 1 egység i = arany egység j
    let x;
    if (arany > 1) x = valassz([veletlen(2, 9), veletlen(2, 9) + 0.5, veletlen(11, 75) / 10]);
    else x = Math.round(1 / arany) * valassz([veletlen(2, 9), veletlen(11, 30)]) / valassz([1, 1, 10]);
    const e = Math.round(x * arany * 1e6) / 1e6;
    return { x, e, be: r[i][0], ki: r[j][0], arany };
}
const MERTEKEGYSEG = {
    1: [
        () => { const a = atvaltas(valassz(["hossz", "tomeg", "urtartalom"]), 2); return N(`Váltsd át! ${X(sz(a.x) + " " + a.be)} = ? ${a.ki}`, [["", a.e, a.ki]], `1 ${a.be} = ${sz(a.arany)} ${a.ki}, ezért ${sz(a.x)} ${a.be} = ${sz(a.x)} · ${sz(a.arany)} = ${sz(a.e)} ${a.ki}. Nagyobb egységről kisebbre: szorzás (a szám nagyobb lesz); kisebbről nagyobbra: osztás.`); },
        () => { const a = atvaltas(valassz(["hossz", "tomeg", "urtartalom"]), 3); return N(`Váltsd át! ${X(sz(a.x) + " " + a.be)} = ? ${a.ki}`, [["", a.e, a.ki]], `1 ${a.be} = ${sz(a.arany)} ${a.ki}. Ellenőrizd józan ésszel: ha kisebb egységre váltasz, a számnak nagyobbnak kell lennie!`); },
        () => { const h = veletlen(1, 4), p = valassz([15, 20, 30, 45, 10, 40]); return N(`Hány perc ${h} óra ${p} perc?`, [["", h * 60 + p, "perc"]], `1 óra = 60 perc (nem 100!): ${h} · 60 + ${p} = ${h * 60 + p} perc.`); },
        () => { const p = veletlen(70, 250); return N(`Hány óra és hány perc ${p} perc?`, [["óra:", Math.floor(p / 60), "óra"], ["perc:", p % 60, "perc"]], `${p} : 60 = ${Math.floor(p / 60)}, maradék ${p % 60}. Tehát ${Math.floor(p / 60)} óra ${p % 60} perc.`); },
        () => { const t = valassz([["fél óra", 30], ["negyedóra", 15], ["háromnegyed óra", 45], ["másfél óra", 90], ["egy és negyed óra", 75]]); return N(`Hány perc ${t[0]}?`, [["", t[1], "perc"]], `1 óra = 60 perc; ennek a fele 30, negyede 15 perc.`); },
    ],
    2: [
        () => { const a = atvaltas(valassz(["terulet", "terfogat"]), 1); return N(`Váltsd át! ${X(sz(a.x) + " " + a.be)} = ? ${a.ki}`, [["", a.e, a.ki]], `Vigyázz! Területnél a váltószám a hosszúság váltószámának <b>négyzete</b> (1 dm = 10 cm, de 1 dm² = 100 cm²), térfogatnál a <b>köbe</b> (1 dm³ = 1000 cm³). Itt: 1 ${a.be} = ${sz(a.arany)} ${a.ki}.`); },
        () => { const t = valassz([["dm³", "l", 1], ["cm³", "ml", 1], ["m³", "l", 1000], ["l", "cm³", 1000], ["dl", "cm³", 100]]); const x = valassz([2, 3, 5, 0.5, 1.5, 2.5, 4]); return N(`Váltsd át! ${X(sz(x) + " " + t[0])} = ? ${t[1]}`, [["", x * t[2], t[1]]], `Ezt érdemes megjegyezni: <b>1 dm³ = 1 l</b> és <b>1 cm³ = 1 ml</b>. Így 1 m³ = 1000 dm³ = 1000 l, és 1 dl = 100 ml = 100 cm³.`); },
        () => {
            // négy, egymáshoz közeli mennyiség, kerek számokkal, különböző mértékegységekben
            const r = valassz(["hossz", "tomeg", "urtartalom"]), e = MERTEK[r];
            const egysegek = { hossz: [["mm", 1], ["cm", 10], ["dm", 100], ["m", 1000]], tomeg: [["g", 1], ["dkg", 10], ["kg", 1000]], urtartalom: [["ml", 1], ["cl", 10], ["dl", 100], ["l", 1000]] }[r];
            const lepes = { hossz: 50, tomeg: 50, urtartalom: 50 }[r];
            const mennyisegek = [], latott = new Set();
            let proba = 0;
            while (mennyisegek.length < 4 && proba++ < 500) {
                const bazis = lepes * veletlen(20, 120);              // pl. 1000–6000 g
                const u = valassz(egysegek);
                const ertek = bazis / u[1];
                if (latott.has(bazis) || Math.round(ertek * 100) !== ertek * 100) continue;   // legfeljebb 2 tizedes
                latott.add(bazis); mennyisegek.push({ t: `${sz(ertek)} ${u[0]}`, b: bazis, alap: u[1] === 1 });
            }
            mennyisegek.sort((x, y) => x.b - y.b);
            return S("Állítsd növekvő sorrendbe (a legkisebbel kezdd)!", mennyisegek.map(m => m.t),
                `Előbb váltsd át mindet <b>ugyanarra</b> a mértékegységre (${e[0][0]}), csak utána hasonlítsd össze őket! ` + mennyisegek.map(m => m.alap ? m.t : `${m.t} = ${sz(m.b)} ${e[0][0]}`).join("; ") + ".");
        },
        () => { const h1 = veletlen(6, 20), p1 = valassz([5, 15, 25, 35, 45, 50]), d = veletlen(40, 200); const v = h1 * 60 + p1 + d; return N(`A vonat ${h1}:${String(p1).padStart(2, "0")}-kor indul, és ${d} percig tart az út. Mikor ér be?`, [["óra:", Math.floor(v / 60) % 24, ""], ["perc:", v % 60, ""]], `${d} perc = ${Math.floor(d / 60)} óra ${d % 60} perc. ${h1}:${String(p1).padStart(2, "0")} + ${Math.floor(d / 60)} óra ${d % 60} perc = ${Math.floor(v / 60) % 24}:${String(v % 60).padStart(2, "0")}.`); },
    ],
    3: [
        () => { const l = valassz([1.5, 2, 3, 2.5, 4]), p = valassz([250, 200, 300, 125]); const db = Math.floor(l * 1000 / p); return N(`Hány ${p} ml-es pohár telik meg teljesen ${sz(l)} liter üdítőből?`, [["", db, "pohár"]], `${sz(l)} l = ${l * 1000} ml. ${l * 1000} : ${p} = ${sz(l * 1000 / p)}${(l * 1000) % p ? ", vagyis csak " + db + " pohár telik meg <b>teljesen</b>" : ""}.`); },
        () => { const a = valassz([30, 40, 50, 60]), b = valassz([20, 25, 30]), c = valassz([20, 30, 40]); return N(`Egy téglatest alakú akvárium belső méretei: ${a} cm × ${b} cm × ${c} cm. Hány liter víz fér bele?`, [["", a * b * c / 1000, "liter"]], `V = ${a} · ${b} · ${c} = ${a * b * c} cm³. Mivel 1000 cm³ = 1 dm³ = 1 liter, ez ${sz(a * b * c / 1000)} liter. (Ügyes trükk: előbb válts dm-re: ${a / 10} · ${b / 10} · ${c / 10}.)`); },
        () => { const v = valassz([36, 54, 72, 90, 18, 108]); return N(`Egy autó ${v} km/h sebességgel halad. Hány métert tesz meg 1 másodperc alatt?`, [["", v / 3.6, "m"]], `${v} km = ${v * 1000} m, 1 óra = 3600 s. ${v * 1000} : 3600 = ${sz(v / 3.6)} m/s. (Gyorsan: km/h-ból m/s-ba 3,6-tal osztunk.)`); },
        () => { const m = valassz([2, 5, 10, 20]), db = valassz([4, 5, 8, 10]); return N(`Egy kísérlethez ${db} kémcsőbe egyenként ${m} cm³ oldatot kell tölteni. Hány dl oldatra van szükség összesen?`, [["", m * db / 100, "dl"]], `${db} · ${m} = ${m * db} cm³ = ${m * db} ml. 1 dl = 100 ml, tehát ${sz(m * db / 100)} dl.`); },
        () => { const a = valassz([2, 3, 4, 5]), t = valassz([[1, "dm", 10], [1, "m", 100]]); return N(`Egy ${a} ${t[1]} oldalú négyzet alakú lapot ${t[1] === "dm" ? 1 : 10} cm oldalú kis négyzetekre vágunk. Hány kis négyzet lesz?`, [["", (a * t[2] / (t[1] === "dm" ? 1 : 10)) ** 2, "db"]], `${a} ${t[1]} = ${a * t[2]} cm. Egy sorba ${a * t[2] / (t[1] === "dm" ? 1 : 10)} kis négyzet fér, és ugyanennyi sor van: ${a * t[2] / (t[1] === "dm" ? 1 : 10)} · ${a * t[2] / (t[1] === "dm" ? 1 : 10)}. Nem elég a hosszt átváltani, a <b>területtel</b> kell számolni!`); },
    ]
};

// =====================================================================
//  8. ADATOK, GRAFIKONOK, STATISZTIKA
// =====================================================================
const DIAGRAMOK = [
    { cim: "Napi gyakorlás a szünetben", cimkek: ["H", "K", "Sze", "Cs", "P", "Szo", "V"], egyseg: "perc", min: 5, max: 60, lepes: 5, mi: "nap", nevelo: "napon" },
    { cim: "Gyűjtött papír osztályonként", cimkek: ["5.a", "5.b", "6.a", "6.b", "7.a", "7.b", "8.r"], egyseg: "kg", min: 10, max: 95, lepes: 5, mi: "osztály", nevelo: "osztályban" },
    { cim: "Könyvtári kölcsönzések", cimkek: ["szept.", "okt.", "nov.", "dec.", "jan.", "febr."], egyseg: "db", min: 20, max: 90, lepes: 5, mi: "hónap", nevelo: "hónapban" },
];
function diagramAdat() {
    const d = valassz(DIAGRAMOK);
    const ertekek = d.cimkek.map(() => d.min + d.lepes * veletlen(0, Math.floor((d.max - d.min) / d.lepes)));
    // legyen egyértelmű maximum és minimum
    const mx = ertekek.indexOf(Math.max(...ertekek)); ertekek.forEach((v, i) => { if (i !== mx && v === ertekek[mx]) ertekek[i] -= d.lepes; });
    const mn = ertekek.indexOf(Math.min(...ertekek)); ertekek.forEach((v, i) => { if (i !== mn && v === ertekek[mn]) ertekek[i] += d.lepes; });
    if (new Set(ertekek).size < 3) return diagramAdat();
    return { ...d, ertekek, svg: oszlopSVG(d.cimkek, ertekek, d.cim, d.egyseg) };
}
function adatsor(n, also, felso) {
    // egész számok, egész átlaggal és egyetlen módusszal
    for (let p = 0; p < 200; p++) {
        const t = Array.from({ length: n }, () => veletlen(also, felso));
        const db = {}; t.forEach(x => db[x] = (db[x] || 0) + 1);
        const maxDb = Math.max(...Object.values(db)), modusz = Object.keys(db).filter(k => db[k] === maxDb);
        const osszeg = t.reduce((a, b) => a + b, 0);
        if (maxDb >= 2 && modusz.length === 1 && osszeg % n === 0) return t;
    }
    return [3, 4, 4, 5, 2, 4, 6];
}
function median(t) { const s = [...t].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
function modusz(t) { const db = {}; t.forEach(x => db[x] = (db[x] || 0) + 1); return Number(Object.keys(db).reduce((a, b) => db[a] >= db[b] ? a : b)); }
const ADATOK = {
    1: [
        () => {
            const d = diagramAdat(), i = d.ertekek.indexOf(Math.max(...d.ertekek)), j = d.ertekek.indexOf(Math.min(...d.ertekek));
            return L("Olvasd le a diagramról!", `A legnagyobb érték: [[0]] ${d.egyseg}. Ehhez az oszlophoz tartozik: [[1]].<br>A legkisebb érték: [[2]] ${d.egyseg}.`,
                [[d.ertekek[i], ...egyedi(d.ertekek.filter(v => v !== d.ertekek[i])).slice(0, 3)], [d.cimkek[i], ...d.cimkek.filter((_, k) => k !== i).slice(0, 3)], [d.ertekek[j], ...egyedi(d.ertekek.filter(v => v !== d.ertekek[j])).slice(0, 3)]],
                "Nézd meg a függőleges tengely beosztását (hány egység egy vonal), és az oszlop tetejét vízszintesen kövesd a tengelyig!", { idezet: d.svg });
        },
        () => {
            const d = diagramAdat(); let [i, j] = mintaVesz(d.cimkek.map((_, k) => k), 2);
            if (d.ertekek[i] < d.ertekek[j]) [i, j] = [j, i];
            if (d.ertekek[i] === d.ertekek[j]) return ADATOK[1][1]();
            return N(`Mennyivel több volt a(z) ${d.cimkek[i]} értéke, mint a(z) ${d.cimkek[j]} értéke?`, [["Különbség:", d.ertekek[i] - d.ertekek[j], d.egyseg]],
                `Előbb mindkét értéket olvasd le (${d.ertekek[i]} és ${d.ertekek[j]}), aztán vond ki egymásból. A „mennyivel több” különbséget kérdez!`, { idezet: d.svg });
        },
        () => {
            const d = diagramAdat(); const hatar = d.ertekek.slice().sort((a, b) => a - b)[Math.floor(d.ertekek.length / 2)];
            const db = d.ertekek.filter(v => v > hatar).length;
            const hely = { nap: "napon", "osztály": "osztályban", "hónap": "hónapban" }[d.mi];
            return N(`Hány ${hely} volt az érték <b>több mint</b> ${hatar} ${d.egyseg}?`, [["", db, ""]],
                `A „több mint ${hatar}” nem tartalmazza a pontosan ${hatar} ${d.egyseg}-t: azok az oszlopok, amelyek pont eddig érnek, nem számítanak!`, { idezet: d.svg });
        },
        () => {
            const t = Array.from({ length: 5 }, () => veletlen(1, 5)), nevek = ["Anna", "Bence", "Csilla", "Dani", "Emma"];
            const m = Array.from({ length: 5 }, () => veletlen(1, 5));
            const tabla = `<table class="adat-tabla"><tr><th></th>${nevek.map(n => `<th>${n}</th>`).join("")}</tr><tr><th>matek</th>${t.map(x => `<td>${x}</td>`).join("")}</tr><tr><th>magyar</th>${m.map(x => `<td>${x}</td>`).join("")}</tr></table>`;
            const jobb = nevek.filter((_, i) => m[i] > t[i]).length;
            return N("Hány tanulónak jobb a magyar jegye, mint a matek jegye?", [["", jobb, "tanuló"]], "Oszloponként (tanulónként) hasonlítsd össze a két sort!", { idezet: tabla });
        }
    ],
    2: [
        () => { const t = adatsor(7, 1, 5); return N(`Egy tanuló jegyei: ${t.join(", ")}. Add meg az átlagot, a móduszt és a mediánt!`, [["átlag:", t.reduce((a, b) => a + b, 0) / t.length, ""], ["módusz:", modusz(t), ""], ["medián:", median(t), ""]],
            `<b>Átlag</b> = összeg : darabszám = ${t.reduce((a, b) => a + b, 0)} : ${t.length}. <b>Módusz</b> = a leggyakoribb érték. <b>Medián</b> = a nagyság szerint sorba rendezett adatok közül a középső: ${[...t].sort((a, b) => a - b).join(", ")}.`); },
        () => { const t = adatsor(6, 10, 40); return N(`Hat nap alatt ennyi percet gyakorolt Lili: ${t.join(", ")}. Mennyi a medián és a terjedelem (a legnagyobb és a legkisebb különbsége)?`, [["medián:", median(t), "perc"], ["terjedelem:", Math.max(...t) - Math.min(...t), "perc"]],
            `Sorba rendezve: ${[...t].sort((a, b) => a - b).join(", ")}. Páros sok adatnál a medián a két középső <b>átlaga</b>.`); },
        () => {
            const d = diagramAdat(); const osszeg = d.ertekek.reduce((a, b) => a + b, 0), atl = osszeg / d.ertekek.length;
            const mx = Math.max(...d.ertekek), mn = Math.min(...d.ertekek);
            const allitasok = kever([
                [`A legnagyobb és a legkisebb érték különbsége ${mx - mn} ${d.egyseg}.`, true],
                [`A legnagyobb és a legkisebb érték különbsége ${mx - mn + d.lepes} ${d.egyseg}.`, false],
                [`Az értékek összege ${osszeg} ${d.egyseg}.`, true],
                [`Minden érték nagyobb, mint ${mn - d.lepes} ${d.egyseg}.`, true],
                [`Van olyan ${d.mi}, ahol az érték ${mx + d.lepes} ${d.egyseg}.`, false],
                [`Az értékek átlaga több, mint ${Math.floor(atl) + 2 * d.lepes} ${d.egyseg}.`, false]]).slice(0, 4);
            if (!allitasok.some(a => a[1])) allitasok[0] = [`Az értékek összege ${osszeg} ${d.egyseg}.`, true];
            return T("Melyik állítás igaz a diagram alapján? Jelöld be mindet!", allitasok.map(a => a[0]), allitasok.map((a, i) => a[1] ? i : -1).filter(i => i >= 0),
                "Minden állítást külön ellenőrizz a diagramon – ne a megérzésedre hagyatkozz!", { idezet: d.svg, kever: false });
        },
        () => {
            const n = veletlen(4, 6); let t, kell;
            do { t = adatsor(n - 1, 2, 5); kell = veletlen(2, 5); } while ((t.reduce((a, b) => a + b, 0) + kell) % n !== 0);
            const ossz = t.reduce((a, b) => a + b, 0) + kell;
            return N(`Egy tanuló első ${n - 1} jegye: ${t.join(", ")}. Hányast kapott a(z) ${n}. dolgozatára, ha a(z) ${n} jegy átlaga ${ossz / n} lett?`, [["", kell, ""]], `Az átlagból az összeg: ${ossz / n} · ${n} = ${ossz}. Az első ${n - 1} jegy összege ${ossz - kell}, a különbség ${kell}.`);
        },
    ],
    3: [
        () => { const p = veletlen(2, 6), k = veletlen(1, 5), z = veletlen(1, 4), n = p + k + z; const melyik = valassz([["piros", p], ["kék", k], ["zöld", z]]); const q = new Q(melyik[1], n); return N(`Egy dobozban ${p} piros, ${k} kék és ${z} zöld golyó van. Csukott szemmel kihúzunk egyet. Mennyi a valószínűsége, hogy ${melyik[0]} lesz? <span class="halvany">(tört alakban, pl. 2/7)</span>`, [["", q.ertek(), "", { ...PONTOS, kiir: tortSz(q.n, q.d) }]], `Valószínűség = kedvező esetek száma : összes eset száma = ${melyik[1]} : ${n} = ${tortSz(q.n, q.d)}.`); },
        () => {
            const t = valassz([["páros számot", [2, 4, 6], ""], ["4-nél nagyobb számot", [5, 6], " (A 4 nem nagyobb 4-nél!)"], ["prímszámot", [2, 3, 5], " (Az 1 nem prímszám!)"], ["3-mal osztható számot", [3, 6], ""], ["6-ost", [6], ""], ["legalább 3-ast", [3, 4, 5, 6], " (A „legalább 3” a 3-at is jelenti!)"], ["3-nál nagyobb számot", [4, 5, 6], ""]]);
            const k = t[1].length, q = new Q(k, 6);
            return N(`Feldobunk egy szabályos dobókockát. Mennyi a valószínűsége, hogy ${t[0]} dobunk? <span class="halvany">(tört alakban)</span>`, [["", q.ertek(), "", { ...PONTOS, kiir: tortSz(q.n, q.d) }]],
                `A kockán 6 lehetőség van (1–6). Kedvező: ${t[1].join(", ")} – ez ${k} eset.${t[2]} A valószínűség ${k}/6${q.d !== 6 ? " = " + tortSz(q.n, q.d) : ""}.`);
        },
        () => { const n = valassz([20, 25, 40, 50]); const fej = veletlen(Math.round(n * 0.3), Math.round(n * 0.7)); return N(`Egy érmét ${n} alkalommal dobtunk fel, ebből ${fej} alkalommal lett fej. Mennyi a fej relatív gyakorisága? Add meg tizedes törtként és százalékban is!`, [["tizedes tört:", fej / n, ""], ["százalék:", fej / n * 100, "%"]], `Relatív gyakoriság = ahányszor bekövetkezett : összes kísérlet = ${fej} : ${n} = ${sz(fej / n)} = ${sz(fej / n * 100)}%. (A valószínűség 1/2 lenne – a kísérlet eredménye ettől eltérhet!)`); },
        () => {
            let t, s7;
            do { t = Array.from({ length: 8 }, () => veletlen(1, 9)); s7 = [...t].sort((a, b) => a - b).slice(0, 7); } while (s7.reduce((a, b) => a + b, 0) % 7 !== 0 || Math.max(...t) === s7[6]);
            const s = [...t].sort((a, b) => a - b);
            return N(`Az adatok: ${t.join("; ")}. Mennyi lesz az átlag és a medián, ha a legnagyobb adatot elhagyjuk?`, [["átlag:", s7.reduce((a, b) => a + b, 0) / 7, ""], ["medián:", median(s7), ""]], `A legnagyobb adat ${s[7]}. Marad: ${s7.join(", ")}. Ennek összege ${s7.reduce((a, b) => a + b, 0)}, az átlag ${s7.reduce((a, b) => a + b, 0) / 7}, a medián a középső (4.) elem: ${s7[3]}.`);
        },
    ]
};

// =====================================================================
//  9. SZÁZALÉK ÉS ARÁNY
// =====================================================================
const ARANY = {
    1: [
        () => { const A = valassz([80, 120, 200, 250, 360, 400, 600, 1500]), p = valassz([10, 20, 25, 30, 40, 50, 75, 5, 15]); return N(`Mennyi ${rag(A, "nak")} a ${p}%-a?`, [["", A * p / 100, ""]], `A ${p}% = ${p}/100. ${A} · ${p} : 100 = ${sz(A * p / 100)}. Fejben: 10% = ${sz(A / 10)}, 1% = ${sz(A / 100)}.`); },
        () => { const A = valassz([20, 25, 40, 50, 200, 80]), r = A / valassz([2, 4, 5, 10, 20].filter(d => A % d === 0)) * veletlen(1, 3); return N(`Hány százaléka a(z) ${sz(r)} a(z) ${rag(A, "nak")}?`, [["", r / A * 100, "%"]], `Százalékláb = rész : egész · 100 = ${sz(r)} : ${A} · 100 = ${sz(r / A * 100)}%.`); },
        () => { const p = valassz([10, 20, 25, 40, 50, 5]), A = valassz([40, 60, 80, 120, 200, 300]); return N(`Egy szám ${p}%-a ${sz(A * p / 100)}. Mennyi a szám?`, [["", A, ""]], `Ha ${p}% = ${sz(A * p / 100)}, akkor 1% = ${sz(A / 100)}, és 100% = ${A}. (Ez a <b>százalékalap</b> kiszámítása.)`); },
        () => { const a = veletlen(1, 4), b = veletlen(a + 1, 6), k = veletlen(3, 12); if (lnko(a, b) !== 1) return ARANY[1][3](); const ossz = (a + b) * k; return N(`${ossz} szaloncukrot ${a} : ${b} arányban osztunk el Anna és Bence között. Mennyit kap egyikük és másikuk?`, [["Anna:", a * k, "db"], ["Bence:", b * k, "db"]], `Az arány ${a} : ${b}, összesen ${a + b} egyenlő részre osztunk: ${ossz} : ${a + b} = ${k}. Anna ${a} részt kap (${a * k}), Bence ${b} részt (${b * k}).`); },
    ],
    2: [
        () => { const [a, b, c] = [veletlen(1, 3), veletlen(2, 4), veletlen(3, 5)], k = veletlen(4, 15), ossz = (a + b + c) * k; return N(`Három testvér ${ft(ossz * 100)}-ot oszt el ${a} : ${b} : ${c} arányban. Mennyit kapnak?`, [["1. testvér:", a * k * 100, "Ft"], ["2. testvér:", b * k * 100, "Ft"], ["3. testvér:", c * k * 100, "Ft"]], `Összesen ${a + b + c} rész, egy rész ${ft(ossz * 100)} : ${a + b + c} = ${ft(k * 100)}.`); },
        () => { const kg = veletlen(2, 5), ar = 10 * veletlen(30, 90), uj = veletlen(kg + 1, 9); return N(`${kg} kg alma ${ft(kg * ar)}. Mennyibe kerül ${uj} kg ugyanilyen alma?`, [["", uj * ar, "Ft"]], `Egyenes arányosság: 1 kg ára ${ft(kg * ar)} : ${kg} = ${ft(ar)}. ${uj} kg: ${uj} · ${ar} = ${ft(uj * ar)}.`); },
        () => { const fo = valassz([4, 6]), tojas = fo === 4 ? valassz([2, 4]) : valassz([3, 6]), uj = valassz([2, 8, 12, fo === 4 ? 6 : 4]), liszt = valassz([240, 360, 480, 600]); return N(`Egy ${fo} főre szóló recepthez ${liszt} g liszt és ${tojas} tojás kell. Mennyi kell ${uj} főre?`, [["liszt:", liszt / fo * uj, "g"], ["tojás:", tojas / fo * uj, "db"]], `Előbb számold ki 1 főre: ${sz(liszt / fo)} g liszt és ${sz(tojas / fo)} tojás, aztán szorozd meg ${rag(uj, "val")}.`); },
        () => { const so = valassz([5, 10, 15, 20, 25, 30]), viz = valassz([45, 90, 85, 80, 75, 70, 95, 170]); const p = so / (so + viz) * 100; if (Math.abs(p * 100 - Math.round(p * 100)) > 1e-6) return ARANY[2][3](); return N(`${so} g sót feloldunk ${viz} g vízben. Hány tömegszázalékos lesz az oldat?`, [["", p, "%"]], `Vigyázz: az <b>oldat</b> tömege a só és a víz együtt: ${so} + ${viz} = ${so + viz} g. Tömegszázalék = só : oldat · 100 = ${so} : ${so + viz} · 100 = ${sz(p)}%. Aki csak a víz tömegével osztott, rossz eredményt kapott.`); },
    ],
    3: [
        () => { const [m, n] = valassz([[4, 6], [3, 6], [6, 4], [5, 10], [6, 9], [8, 6], [4, 10]]), uj = valassz([2, 3, 8, 12].filter(x => (m * n) % x === 0 && x !== m)); return N(`${m} munkás egy munkát ${n} nap alatt végez el. Hány nap alatt végezne vele ${uj} munkás ugyanolyan tempóban?`, [["", m * n / uj, "nap"]], `<b>Fordított arányosság</b>: több munkás → kevesebb nap. A munka ${m} · ${n} = ${m * n} „munkásnap”. ${m * n} : ${uj} = ${m * n / uj} nap. (Aki egyenes arányossággal számol, rossz eredményt kap!)`); },
        () => { const regi = valassz([800, 1200, 2000, 2500, 4000, 5000]), p = valassz([10, 20, 25, 15, 40]), irany = valassz([1, -1]); const uj = regi * (100 + irany * p) / 100; return N(`Egy könyv ára ${ft(regi)}-ról ${ft(uj)}-ra ${irany > 0 ? "nőtt" : "csökkent"}. Hány százalékos volt a ${irany > 0 ? "drágulás" : "kedvezmény"}?`, [["", p, "%"]], `A változás ${ft(Math.abs(uj - regi))}. Ezt mindig az <b>eredeti</b> árhoz viszonyítjuk: ${Math.abs(uj - regi)} : ${regi} · 100 = ${p}%.`); },
        () => { const [m1, p1, m2, p2] = valassz([[100, 10, 100, 20], [200, 5, 300, 10], [100, 30, 300, 10], [150, 20, 50, 40], [400, 5, 100, 30]]); const p = (m1 * p1 + m2 * p2) / (m1 + m2); return N(`Összeöntünk ${m1} g ${p1}%-os és ${m2} g ${p2}%-os sóoldatot. Hány százalékos lesz a keverék?`, [["só összesen:", (m1 * p1 + m2 * p2) / 100, "g"], ["töménység:", p, "%"]], `A só: ${m1 * p1 / 100} + ${m2 * p2 / 100} = ${(m1 * p1 + m2 * p2) / 100} g, az oldat: ${m1 + m2} g. ${(m1 * p1 + m2 * p2) / 100} : ${m1 + m2} · 100 = ${sz(p)}%. A két százalékot <b>nem</b> szabad egyszerűen átlagolni (csak ha egyforma tömegű a két oldat)!`); },
        () => { const t = valassz([[3, 6, 2], [2, 8, 4], [4, 6, 3], [3, 12, 4]]); return N(`Egy medencét ${t[0]} egyforma szivattyú ${t[1]} óra alatt tölt meg. Mennyi idő alatt töltené meg ${t[2]} szivattyú?`, [["", t[0] * t[1] / t[2], "óra"]], `Fordított arányosság: ${t[0]} · ${t[1]} = ${t[0] * t[1]} „szivattyúóra” kell. ${t[0] * t[1]} : ${t[2]} = ${t[0] * t[1] / t[2]} óra.`); },
    ]
};

// =====================================================================
//  10. KOMBINATORIKA ÉS LOGIKA
// =====================================================================
const TAGADASOK = [
    ["Minden tanuló megírta a házi feladatot.", "Van olyan tanuló, aki nem írta meg a házi feladatot.", ["Egy tanuló sem írta meg a házi feladatot.", "Minden tanuló elfelejtette a házi feladatot.", "Néhány tanuló megírta a házi feladatot."]],
    ["Van olyan szám, amely osztható 7-tel.", "Egyik szám sem osztható 7-tel.", ["Van olyan szám, amely nem osztható 7-tel.", "Minden szám osztható 7-tel.", "Pontosan egy szám osztható 7-tel."]],
    ["Ma esik az eső, és fúj a szél.", "Ma nem esik az eső, vagy nem fúj a szél.", ["Ma nem esik az eső, és nem fúj a szél.", "Ma esik az eső, de nem fúj a szél.", "Ma süt a nap."]],
    ["Egyik kórustag sem késett el.", "Van olyan kórustag, aki elkésett.", ["Minden kórustag elkésett.", "Egyik kórustag sem jött el.", "Van olyan kórustag, aki nem késett el."]],
    ["A szám páros vagy osztható 5-tel.", "A szám nem páros, és nem osztható 5-tel.", ["A szám nem páros, vagy nem osztható 5-tel.", "A szám páratlan, de osztható 5-tel.", "A szám páros és osztható 5-tel."]],
];
const HA_AKKOR = [
    ["Ha esik az eső, Peti esernyőt visz. Ma Peti nem vitt esernyőt.", "Ma nem esett az eső.", ["Ma esett az eső.", "Ma sütött a nap.", "Holnap esni fog."]],
    ["Ha egy szám osztható 6-tal, akkor osztható 3-mal is. A 27 nem osztható 6-tal.", "Ebből nem következik, hogy a 27 osztható-e 3-mal.", ["A 27 nem osztható 3-mal.", "A 27 osztható 6-tal.", "Minden szám osztható 3-mal."]],
    ["Aki hibátlanul megírja a dolgozatot, ötöst kap. Anna ötöst kapott.", "Ebből nem következik, hogy Anna hibátlanul írta-e meg.", ["Anna biztosan hibátlanul írta meg.", "Anna biztosan hibázott.", "Anna nem írta meg a dolgozatot."]],
    ["Ha a lakmusz piros, az oldat savas. Ez az oldat nem savas.", "A lakmusz ebben az oldatban nem piros.", ["A lakmusz piros.", "Az oldat biztosan lúgos.", "Az oldat biztosan semleges."]],
];
const KOMBI = {
    1: [
        () => { const p = veletlen(2, 5), n = veletlen(2, 4); return N(`Zsófinak ${p} pólója és ${n} nadrágja van. Hányféleképpen öltözhet fel, ha egy pólót és egy nadrágot vesz fel?`, [["", p * n, "féleképpen"]], `Minden pólóhoz ${n} nadrág választható: ${p} · ${n} = ${p * n}. (Rajzolhatsz fadiagramot is!)`); },
        () => { const n = valassz([3, 4]); return N(`${n === 3 ? "Három" : "Négy"} barát sorba áll a büfénél. Hányféle sorrendben állhatnak?`, [["", n === 3 ? 6 : 24, "féle"]], `Az első helyre ${n}-féle ember állhat, a másodikra már csak ${n - 1}, és így tovább: ${Array.from({ length: n }, (_, i) => n - i).join(" · ")} = ${n === 3 ? 6 : 24}.`); },
        () => { const t = valassz(HA_AKKOR); return V("Mi következik biztosan?", [t[1], ...t[2]], "A „ha A, akkor B” szabályból ha B <b>nem</b> teljesül, akkor A sem teljesülhetett. De ha B teljesül, abból még nem tudjuk, hogy A igaz-e (máshogy is lehet ötöst kapni)!", { idezet: t[0] }); },
        () => {
            const all = kever([["Minden páros szám osztható 2-vel.", true], ["Minden páros szám osztható 4-gyel.", false], ["A 0 páros szám.", true], ["Van olyan prímszám, amely páros.", true], ["Minden prímszám páratlan.", false], ["Két páratlan szám összege páros.", true], ["Két páratlan szám szorzata páros.", false], ["Az 1 prímszám.", false]]).slice(0, 5);
            return T("Melyik állítás igaz? Jelöld be mindet!", all.map(a => a[0]), all.map((a, i) => a[1] ? i : -1).filter(i => i >= 0), "Egy „minden”-es állítás hamis, ha akár egyetlen ellenpélda van rá (pl. a 6 páros, de nem osztható 4-gyel). A 2 páros prímszám, az 1 nem prím.", { kever: false });
        }
    ],
    2: [
        () => { const n = veletlen(5, 12); return N(`Egy ${n} fős társaságban mindenki mindenkivel egyszer kezet fog. Hány kézfogás történik?`, [["", n * (n - 1) / 2, ""]], `Mindenki ${n - 1} emberrel fog kezet: ${n} · ${n - 1} = ${n * (n - 1)}, de így minden kézfogást kétszer számoltunk (A–B és B–A), ezért osztunk 2-vel: ${n * (n - 1) / 2}.`); },
        () => { const d = mintaVesz([1, 2, 3, 4, 5, 6, 7, 8, 9], 3).sort(); const ism = valassz([true, false]); return N(`Hány különböző kétjegyű számot lehet felírni a(z) ${d.join(", ")} számjegyekből, ha egy számjegyet ${ism ? "többször is" : "csak egyszer"} használhatunk?`, [["", ism ? 9 : 6, "db"]], ism ? "Az első helyre 3, a második helyre is 3 számjegy kerülhet: 3 · 3 = 9." : "Az első helyre 3, a másodikra már csak 2 számjegy: 3 · 2 = 6."); },
        () => { const d = [0, ...mintaVesz([1, 2, 3, 4, 5, 6, 7, 8, 9], 3)].sort(); return N(`Hány különböző háromjegyű szám írható fel a(z) ${d.join(", ")} számjegyekből, ha minden számjegyet legfeljebb egyszer használhatunk?`, [["", 18, "db"]], "A 0 nem állhat az első helyen! Első helyre 3 lehetőség (a 0 kivételével), a másodikra 3 (most már a 0 is jöhet), a harmadikra 2: 3 · 3 · 2 = 18."); },
        () => { const t = valassz(TAGADASOK); return V("Mi az állítás tagadása?", [t[1], ...t[2]], "A tagadás akkor igaz, amikor az eredeti állítás hamis. „Minden … igaz” tagadása: „Van olyan, amire nem igaz.” A „Van olyan …” tagadása: „Egyik sem …”. Az „és” tagadásában „vagy” lesz (és fordítva).", { idezet: t[0] }); },
        () => {
            const t = valassz([
                () => { const a = veletlen(1, 9), d = veletlen(2, 7); return [[a, a + d, a + 2 * d, a + 3 * d], a + 4 * d, `mindig ugyanannyit, ${rag(d, "t")} adunk hozzá`]; },
                () => { const a = veletlen(1, 4), q = valassz([2, 3]); return [[a, a * q, a * q * q, a * q ** 3], a * q ** 4, `mindig ${rag(q, "val")} szorzunk`]; },
                () => { const k = veletlen(1, 3); return [[k * k, (k + 1) ** 2, (k + 2) ** 2, (k + 3) ** 2], (k + 4) ** 2, "ezek egymás utáni négyzetszámok"]; },
                () => { const a = veletlen(1, 5); return [[a, a + 1, a + 3, a + 6], a + 10, "a különbségek mindig eggyel nőnek (+1, +2, +3, …)"]; }])();
            return N(`Mi a sorozat következő tagja? ${X(t[0].join(", ") + ", …")}`, [["", t[1], ""]], `A szabály: ${t[2]}.`);
        },
        () => { const n = veletlen(4, 7); return N(`Egy ${n} fős csapatból 2 embert kell kiválasztani a versenyre (a sorrend nem számít). Hányféleképpen tehetjük meg?`, [["", n * (n - 1) / 2, "féleképpen"]], `Ha számítana a sorrend: ${n} · ${n - 1} = ${n * (n - 1)}. De Anna–Bence ugyanaz a pár, mint Bence–Anna, ezért 2-vel osztunk: ${n * (n - 1) / 2}.`); },
    ],
    3: [
        () => { const s = veletlen(5, 12); let db = 0; for (let x = 10; x < 100; x++) if (Math.floor(x / 10) + x % 10 === s) db++; return N(`Hány olyan kétjegyű szám van, amelyben a számjegyek összege ${s}?`, [["", db, "db"]], `Érdemes rendszerezve felsorolni, az első számjegy szerint: ${Array.from({ length: 90 }, (_, i) => i + 10).filter(x => Math.floor(x / 10) + x % 10 === s).join(", ")} – ez ${db} darab.`); },
        () => { const k = veletlen(2, 5); return N(`Egy fiókban ${k} különböző színű zokni van összekeverve, mindegyikből sok. Sötétben legalább hány zoknit kell kivenni, hogy biztosan legyen két egyforma színű?`, [["", k + 1, "db"]], `A legrosszabb esetben az első ${k} zokni mind különböző színű. A ${k + 1}. zokni viszont már biztosan megegyezik valamelyikkel. (Ez a <b>skatulya-elv</b>.)`); },
        () => { const n = veletlen(4, 8); return N(`Egy bajnokságon ${n} csapat vesz részt, mindenki mindenkivel kétszer játszik (oda-vissza). Hány mérkőzés lesz?`, [["", n * (n - 1), "mérkőzés"]], `Minden csapat ${n - 1} ellenféllel játszik, oda-vissza: ${n} · ${n - 1} = ${n * (n - 1)}. (Itt nem kell 2-vel osztani, mert az oda- és a visszavágó két külön meccs.)`); },
        () => { const a = veletlen(2, 9), d = veletlen(2, 6), n = veletlen(15, 40); return N(`Egy sorozat első tagja ${a}, és minden tag ${rag(d, "val")} nagyobb az előzőnél. Mennyi a sorozat ${n}. tagja?`, [["", a + (n - 1) * d, ""]], `Az első tagtól a(z) ${n}. tagig ${n - 1} lépés van, minden lépésben ${rag(d, "t")} adunk hozzá: ${a} + ${n - 1} · ${d} = ${a + (n - 1) * d}. (Gyakori hiba ${n} lépéssel számolni!)`); },
        () => V("Hárman beszélgetnek. Anna: „Bence hazudik.” Bence: „Csilla hazudik.” Csilla: „Anna és Bence is hazudik.” Ki mond igazat, ha pontosan egyikük mond igazat?", ["Bence", "Anna", "Csilla", "Senki"],
            "Próbáld ki mindhárom esetet! Ha Bence mond igazat, akkor Csilla hazudik (stimmel), és Anna is hazudik (mert Bence nem hazudik) – így Csilla állítása („mindketten hazudnak”) valóban hamis. Ez az egyetlen eset, ami nem vezet ellentmondásra."),
    ]
};

// =====================================================================
//  11. GEOMETRIA
// =====================================================================
const GEOMETRIA = {
    1: [
        () => { const a = veletlen(30, 80), b = veletlen(30, 150 - a); return N("Mekkora a háromszög harmadik szöge?", [["", 180 - a - b, "°"]], `A háromszög belső szögeinek összege 180°: 180° − ${a}° − ${b}° = ${180 - a - b}°.`, { idezet: haromszogSVG(a + "°", b + "°", "?") }); },
        () => { const a = veletlen(3, 15), b = veletlen(2, a - 1) || 2; return N("Mekkora a téglalap kerülete és területe?", [["kerület:", 2 * (a + b), "cm"], ["terület:", a * b, "cm²"]], `K = 2 · (a + b) = 2 · (${a} + ${b}) = ${2 * (a + b)} cm. T = a · b = ${a} · ${b} = ${a * b} cm². Figyelj a mértékegységre: a terület cm²!`, { idezet: teglalapSVG(a, b) }); },
        () => { const a = veletlen(20, 160); return N(`Egy szög ${a}°. Mekkora a mellékszöge (a kettő együtt egyenesszöget alkot)?`, [["", 180 - a, "°"]], `A mellékszögek összege 180° (egyenesszög): 180° − ${a}° = ${180 - a}°.`); },
        () => { const t = valassz([[[50, 60, 70], "hegyesszögű"], [[30, 60, 90], "derékszögű"], [[20, 40, 120], "tompaszögű"], [[45, 45, 90], "derékszögű"], [[100, 40, 40], "tompaszögű"], [[60, 60, 60], "hegyesszögű"]]); return V(`Milyen háromszög az, amelynek szögei ${t[0].join("°, ")}°?`, [t[1], ...["hegyesszögű", "derékszögű", "tompaszögű"].filter(x => x !== t[1])], "A legnagyobb szög dönt: ha kisebb 90°-nál → hegyesszögű, ha pontosan 90° → derékszögű, ha nagyobb → tompaszögű."); },
        () => { const a = veletlen(3, 15); return N(`Egy négyzet kerülete ${4 * a} cm. Mekkora az oldala és a területe?`, [["oldal:", a, "cm"], ["terület:", a * a, "cm²"]], `A négyzet 4 oldala egyenlő: ${4 * a} : 4 = ${a} cm. T = ${a} · ${a} = ${a * a} cm².`); },
    ],
    2: [
        () => { const a = 2 * veletlen(3, 10), m = veletlen(3, 9); return N("Mekkora a háromszög területe?", [["", a * m / 2, "cm²"]], `T = a · m / 2 = ${a} · ${m} / 2 = ${a * m / 2} cm². Ne felejtsd a 2-vel osztást! (A háromszög egy fél paralelogramma.)`, { idezet: magassagosSVG("haromszog", a, m) }); },
        () => { const a = veletlen(4, 12), m = veletlen(3, 9); return N("Mekkora a paralelogramma területe?", [["", a * m, "cm²"]], `T = a · m = ${a} · ${m} = ${a * m} cm². A <b>magasságot</b> kell használni, nem a ferde oldalt!`, { idezet: magassagosSVG("paralelogramma", a, m) }); },
        () => { const a = veletlen(8, 14), c = veletlen(3, a - 2), m = 2 * veletlen(2, 5); return N("Mekkora a trapéz területe?", [["", (a + c) * m / 2, "cm²"]], `T = (a + c) / 2 · m = (${a} + ${c}) / 2 · ${m} = ${(a + c) / 2 * m} cm².`, { idezet: magassagosSVG("trapez", a, m, c) }); },
        () => { const cs = 2 * veletlen(10, 70); return N(`Egy egyenlő szárú háromszög szárszöge (a két szár által bezárt szög) ${cs}°. Mekkorák az alapon fekvő szögei?`, [["", (180 - cs) / 2, "°"]], `Az alapon fekvő két szög egyenlő: (180° − ${cs}°) : 2 = ${(180 - cs) / 2}°.`); },
        () => { const n = veletlen(5, 10); const nev = { 5: "ötszög", 6: "hatszög", 7: "hétszög", 8: "nyolcszög", 9: "kilencszög", 10: "tízszög" }[n]; return N(`Mennyi egy ${nev} belső szögeinek összege? ${n === 6 || n === 8 || n === 5 || n === 10 ? "És mekkora egy szabályos " + nev + " egy szöge?" : ""}`, [["szögösszeg:", (n - 2) * 180, "°"], ...((n === 6 || n === 8 || n === 5 || n === 10) ? [["egy szög:", (n - 2) * 180 / n, "°"]] : [])], `Egy n-szög egy csúcsából húzott átlókkal n − 2 háromszögre bontható: (${n} − 2) · 180° = ${(n - 2) * 180}°.${n === 6 || n === 8 || n === 5 || n === 10 ? ` A szabályos sokszög szögei egyenlők: ${(n - 2) * 180} : ${n} = ${(n - 2) * 180 / n}°.` : ""}`); },
        () => { const betuk = kever([...mintaVesz(["A", "H", "M", "T", "E", "X", "B", "U", "V"], 3), ...mintaVesz(["F", "N", "S", "Z", "L", "P", "R", "G", "J"], 3)]); const tengelyes = new Set(["A", "H", "M", "T", "E", "X", "B", "C", "D", "O", "U", "V", "W", "Y"]); return T("Melyik nagybetűnek van szimmetriatengelye? Jelöld be mindet!", betuk.map(b => `<span style="font-family:Arial,sans-serif;font-size:1.4em">${b}</span>`), betuk.map((b, i) => tengelyes.has(b) ? i : -1).filter(i => i >= 0), "Képzeld el, hogy egy tükröt teszel a betű közepére (függőlegesen vagy vízszintesen). Az N, S, Z betű csak <b>középpontosan</b> szimmetrikus, tengelyesen nem!", { kever: false }); },
    ],
    3: [
        () => { const a = veletlen(2, 8), b = veletlen(2, 6), c = veletlen(2, 7); return N("Mekkora a téglatest felszíne és térfogata?", [["felszín:", 2 * (a * b + a * c + b * c), "cm²"], ["térfogat:", a * b * c, "cm³"]], `A = 2 · (ab + ac + bc) = 2 · (${a * b} + ${a * c} + ${b * c}) = ${2 * (a * b + a * c + b * c)} cm² (hat lap, páronként egyformák). V = a · b · c = ${a * b * c} cm³.`, { idezet: teglatestSVG(a, b, c) }); },
        () => { const a = veletlen(2, 6); return N(`Egy kocka térfogata ${a ** 3} cm³. Mekkora az éle és a felszíne?`, [["él:", a, "cm"], ["felszín:", 6 * a * a, "cm²"]], `${a} · ${a} · ${a} = ${a ** 3}, tehát az él ${a} cm. A kockának 6 egyforma négyzetlapja van: 6 · ${a * a} = ${6 * a * a} cm².`); },
        () => { const a = 2 * veletlen(2, 5), b = veletlen(3, 6), m = veletlen(5, 12); return N(`Egy háromszög alapú egyenes hasáb alaplapja derékszögű háromszög, befogói ${a} cm és ${b} cm, a hasáb magassága ${m} cm. Mekkora a térfogata?`, [["", a * b / 2 * m, "cm³"]], `V = alapterület · magasság. Az alaplap területe ${a} · ${b} / 2 = ${a * b / 2} cm², a térfogat ${a * b / 2} · ${m} = ${a * b / 2 * m} cm³.`); },
        () => { const A = veletlen(8, 14), B = veletlen(6, 12), a = veletlen(2, A - 4), b = veletlen(2, B - 3); return N("Mekkora a sokszög területe?", [["", A * B - a * b, "cm²"]], `Legegyszerűbb a nagy téglalapból kivonni a hiányzó kis téglalapot: ${A} · ${B} − ${a} · ${b} = ${A * B} − ${a * b} = ${A * B - a * b} cm². (Fel is darabolhatod két téglalapra.)`, { idezet: lAlakSVG(A, B, a, b) }); },
        () => { const n = veletlen(5, 12); return N(`Hány átlója van egy konvex ${n}-szögnek?`, [["", n * (n - 3) / 2, ""]], `Minden csúcsból n − 3 átló indul (önmagához és a két szomszédjához nem): ${n} · ${n - 3} = ${n * (n - 3)}, de így minden átlót kétszer számoltunk: ${n * (n - 3) / 2}.`); },
        () => { const t = kever([[[3, 4, 5], true], [[2, 3, 6], false], [[5, 5, 9], true], [[1, 2, 3], false], [[4, 7, 10], true], [[2, 2, 5], false]]).slice(0, 4); return T("Melyik három szakaszból lehet háromszöget szerkeszteni? Jelöld be mindet!", t.map(x => x[0].join(" cm, ") + " cm"), t.map((x, i) => x[1] ? i : -1).filter(i => i >= 0), "<b>Háromszög-egyenlőtlenség</b>: bármely két oldal összege nagyobb a harmadiknál. Elég ellenőrizni: a két rövidebb összege nagyobb-e a leghosszabbnál? (1 + 2 = 3 nem nagyobb 3-nál – ebből csak egy egyenes lesz.)", { kever: false }); },
    ]
};

// =====================================================================
//  Felvétel a gyakorlóba
// =====================================================================
Object.assign(MATEK_BANK, { szamolas: SZAMOLAS, mertekegyseg: MERTEKEGYSEG, adatok: ADATOK, arany: ARANY, kombi: KOMBI, geometria: GEOMETRIA });
GYAKORLO.keszsegek.forEach(k => k.csoport = k.csoport || "alap");
GYAKORLO.keszsegek.push(
    { id: "szamolas", csoport: "tema", nev: "🧮 Számolás számológép nélkül", leiras: "Műveleti sorrend, negatív számok, kerekítés, törtek, tizedes törtek, hatványok, oszthatóság." },
    { id: "mertekegyseg", csoport: "tema", nev: "📏 Mértékegységek", leiras: "Hossz, tömeg, űrtartalom, idő, terület, térfogat – és a jól ismert csapdák (1 óra ≠ 100 perc)." },
    { id: "adatok", csoport: "tema", nev: "📊 Diagramok és statisztika", leiras: "Diagram és táblázat leolvasása, átlag, módusz, medián, valószínűség." },
    { id: "arany", csoport: "tema", nev: "⚗️ Százalék és arány", leiras: "Százalékérték, -láb, -alap, arányos osztás, egyenes és fordított arányosság, oldatok." },
    { id: "kombi", csoport: "tema", nev: "🎲 Kombinatorika és logika", leiras: "Hányféleképpen? Sorrendek, kiválasztás, „ha… akkor”, tagadás, sorozatok." },
    { id: "geometria", csoport: "tema", nev: "📐 Geometria", leiras: "Szögek, kerület, terület, szimmetria, sokszögek, téglatest és hasáb." }
);
GYAKORLO.villam = {
    ido: 120,
    leiras: "2 perc fejszámolás – minél több jó választ adj!",
    feladat() {
        const t = valassz(["szor", "szor", "oszt", "plusz", "minusz", "neg", "szazalek", "resz"]);
        const a = veletlen(2, 12), b = veletlen(2, 12);
        if (t === "szor") return { kerdes: `${a} · ${b}`, valasz: [String(a * b)] };
        if (t === "oszt") return { kerdes: `${a * b} : ${a}`, valasz: [String(b)] };
        if (t === "plusz") { const x = veletlen(15, 99), y = veletlen(15, 99); return { kerdes: `${x} + ${y}`, valasz: [String(x + y)] }; }
        if (t === "minusz") { const x = veletlen(40, 150), y = veletlen(15, x - 5); return { kerdes: `${x} − ${y}`, valasz: [String(x - y)] }; }
        if (t === "neg") { const x = veletlen(2, 15), y = veletlen(2, 15); return valassz([{ kerdes: `−${x} + ${y}`, valasz: [String(y - x)] }, { kerdes: `${x} − ${y + x}`, valasz: [String(-y)] }, { kerdes: `(−${x}) · ${a}`, valasz: [String(-x * a)] }]); }
        if (t === "szazalek") { const p = valassz([10, 20, 25, 50, 75]), A = valassz([40, 80, 120, 200, 360, 400]); return { kerdes: `${A} ${p}%-a`, valasz: [sz(A * p / 100)] }; }
        const d = valassz([2, 3, 4, 5]), x = d * veletlen(2, 12); return { kerdes: `${x} ${RESZ[d]}`, valasz: [String(x / d)] };
    }
};
