// =====================================================================
//  MATEK FELVÉTELI GYAKORLÓ – FELADATGENERÁTOROK
//  Szinte minden feladat generátor: minden körben új számokat sorsol.
//  A legördülő listákban csak sima szöveg lehet (HTML nem), ezért ott unicode jeleket használunk: x², ·, −
// =====================================================================

const V = (kerdes, opciok, magyarazat = "", extra = {}) => ({ tipus: "valaszt", kerdes, opciok, helyes: 0, magyarazat, ...extra });
const T = (kerdes, opciok, helyes, magyarazat = "", extra = {}) => ({ tipus: "tobb", kerdes, opciok, helyes, magyarazat, ...extra });
const L = (kerdes, szoveg, resek, magyarazat = "", extra = {}) => ({ tipus: "lyukas", kerdes, szoveg, resek: resek.map(r => ({ opciok: egyedi(r), helyes: 0 })), magyarazat, ...extra });
const N = (kerdes, mezok, magyarazat = "", extra = {}) => ({ tipus: "szam", kerdes, mezok: mezok.map(([cimke, helyes, egyseg, extra]) => ({ cimke, helyes, egyseg, ...extra })), magyarazat, ...extra });
const M = (kerdes, bal, jobb, megoldas, optimalis, magyarazat = "", extra = {}) => ({ tipus: "merleg", kerdes, bal, jobb, megoldas, optimalis, magyarazat, ...extra });

// azonos szövegű opciók kiszűrése (az első, helyes opció mindig megmarad)
function egyedi(t) { const s = new Set(); return t.map(String).filter(x => (s.has(x) ? false : (s.add(x), true))); }
const X = s => `<span class="matek">${s}</span>`;

// ---------------------------------------------------------------- magyar ragozás számokhoz
const RAGOK = {
    val: { 1: "gyel", 2: "vel", 3: "mal", 4: "gyel", 5: "tel", 6: "tal", 7: "tel", 8: "cal", 9: "cel", 10: "zel", 20: "szal", 30: "cal", 40: "nel", 50: "nel", 60: "nal", 70: "nel", 80: "nal", 90: "nel", szaz: "zal", ezer: "rel" },
    nak: { 1: "nek", 2: "nek", 3: "nak", 4: "nek", 5: "nek", 6: "nak", 7: "nek", 8: "nak", 9: "nek", 10: "nek", 20: "nak", 30: "nak", 40: "nek", 50: "nek", 60: "nak", 70: "nek", 80: "nak", 90: "nek", szaz: "nak", ezer: "nek" },
    t: { 1: "et", 2: "t", 3: "at", 4: "et", 5: "öt", 6: "ot", 7: "et", 8: "at", 9: "et", 10: "et", 20: "at", 30: "at", 40: "et", 50: "et", 60: "at", 70: "et", 80: "at", 90: "et", szaz: "at", ezer: "et" },
};
function rag(n, r) {
    const a = Math.abs(n);
    const kulcs = a % 1000 === 0 && a ? "ezer" : a % 100 === 0 && a ? "szaz" : a % 10 === 0 ? (a % 100) : a % 10;
    return `${n}-${RAGOK[r][kulcs]}`;
}
const SZOR = { 2: "kétszer", 3: "háromszor", 4: "négyszer", 5: "ötször", 6: "hatszor", 7: "hétszer", 8: "nyolcszor", 9: "kilencszer", 10: "tízszer" };
const SZOROS = { 2: "kétszerese", 3: "háromszorosa", 4: "négyszerese", 5: "ötszöröse", 6: "hatszorosa", 7: "hétszerese", 8: "nyolcszorosa", 9: "kilencszerese", 10: "tízszerese" };
const RESZ = { 2: "fele", 3: "harmada", 4: "negyede", 5: "ötöde", 6: "hatoda", 8: "nyolcada", 10: "tizede" };
const nak = w => w.endsWith("a") ? w.slice(0, -1) + "ának" : w.slice(0, -1) + "ének";   // háromszorosa → háromszorosának
const nal = w => w.endsWith("a") ? w.slice(0, -1) + "ánál" : w.slice(0, -1) + "énél";   // háromszorosa → háromszorosánál

// ---------------------------------------------------------------- kifejezések szövegként
const MI = "−";
function tag(c, v, elso) { // c·v, ahol v = "x", "x²" vagy ""
    if (c === 0) return "";
    const neg = c < 0, a = Math.abs(c);
    const szam = v && a === 1 ? "" : String(a);
    return (elso ? (neg ? MI : "") : (neg ? ` ${MI} ` : " + ")) + szam + v;
}
function kif(...tagok) { // kif([2,"x²"],[3,"x"],[-4,""])
    let s = "", elso = true;
    for (const [c, v] of tagok) { if (c === 0) continue; s += tag(c, v, elso); elso = false; }
    return s || "0";
}
const lin = (a, b) => kif([a, "x"], [b, ""]);
const zj = (a, b) => `(${lin(a, b)})`;
const egy = (s) => s.replace(/-/g, MI);

// =====================================================================
//  1. MIT KÉRDEZ A FELADAT?
// =====================================================================
const KONTEXTUS_KET = [ // két mennyiség, egyik a másikhoz viszonyítva
    { alap: "az alsó polcon lévő könyvek száma", masik: "a felső polcon lévő könyvek száma", rovid: ["alsó polc", "felső polc"],
        mondat: r => `A felső polcon ${r} könyv van, mint az alsón.`, ossz: t => `A két polcon együtt ${t} könyv van.`, osszSzo: w => `A két polcon együtt pont ${w} annyi könyv van, mint a legkisebb kétjegyű szám.`, kerdes: "Hány könyv van a felső polcon?", egys: "db",
        rel: { szor: k => SZOR[k] + " annyi", tobb: d => rag(d, "val") + " több", keves: d => rag(d, "val") + " kevesebb" } },
    { alap: "a kis akváriumban úszó halak száma", masik: "a nagy akváriumban úszó halak száma", rovid: ["kis akvárium", "nagy akvárium"],
        mondat: r => `A nagy akváriumban ${r} hal úszik, mint a kicsiben.`, ossz: t => `A két akváriumban összesen ${t} hal van.`, osszSzo: w => `A két akváriumban összesen ${w} annyi hal van, mint a legkisebb kétjegyű szám.`, kerdes: "Hány hal úszik a nagy akváriumban?", egys: "db",
        rel: { szor: k => SZOR[k] + " annyi", tobb: d => rag(d, "val") + " több", keves: d => rag(d, "val") + " kevesebb" } },
    { alap: "az első kémcsőben lévő oldat térfogata (cm³)", masik: "a második kémcsőben lévő oldat térfogata (cm³)", rovid: ["első kémcső", "második kémcső"],
        mondat: r => `A második kémcsőben ${r} oldat van, mint az elsőben.`, ossz: t => `A két kémcsőben együtt ${t} cm³ oldat van.`, osszSzo: w => `A két kémcsőben együtt ${w} annyi cm³ oldat van, mint a legkisebb kétjegyű szám.`, kerdes: "Hány cm³ oldat van a második kémcsőben?", egys: "cm³",
        rel: { szor: k => SZOR[k] + " annyi", tobb: d => d + " cm³-rel több", keves: d => d + " cm³-rel kevesebb" } },
    { alap: "a rövidebb darab hossza (cm)", masik: "a hosszabb darab hossza (cm)", rovid: ["rövidebb darab", "hosszabb darab"],
        mondat: r => `Egy szalagot két darabra vágtunk. A hosszabb darab ${r}, mint a rövidebb.`, ossz: t => `A szalag eredetileg ${t} cm hosszú volt.`, kerdes: "Milyen hosszú a hosszabb darab?", egys: "cm",
        rel: { szor: k => SZOR[k] + " olyan hosszú", tobb: d => d + " cm-rel hosszabb" } },
    { alap: "a fiúk száma a kórusban", masik: "a lányok száma a kórusban", rovid: ["fiúk", "lányok"],
        mondat: r => `Az iskolai kórusban ${r} lány énekel, mint fiú.`, ossz: t => `A kórus létszáma ${t} fő.`, osszSzo: w => `A kórus létszáma ${w} akkora, mint a legkisebb kétjegyű szám.`, kerdes: "Hány lány énekel a kórusban?", egys: "fő",
        rel: { szor: k => SZOR[k] + " annyi", tobb: d => rag(d, "val") + " több" } },
];
function ketMennyiseg() {
    const ktx = valassz(KONTEXTUS_KET);
    const tipus = valassz(Object.keys(ktx.rel));
    let x, k, d, masikKif, osszKif, szo = false;
    if (tipus === "szor") {
        k = veletlen(2, 5); x = veletlen(3, 14);
        if (ktx.osszSzo && Math.random() < 0.6) { // a végösszeg a "legkisebb kétjegyű szám" többszöröse legyen
            const jok = [];
            for (let kk = 2; kk <= 5; kk++) for (let m = 2; m <= 9; m++) if ((10 * m) % (kk + 1) === 0 && 10 * m / (kk + 1) >= 2) jok.push([kk, 10 * m / (kk + 1)]);
            [k, x] = valassz(jok); szo = true;
        }
        masikKif = `${k}x`; osszKif = `x + ${k}x`;
    } else if (tipus === "tobb") {
        d = veletlen(2, 15); x = veletlen(4, 25); masikKif = `x + ${d}`; osszKif = `x + (x + ${d})`;
    } else {
        d = veletlen(2, 9); x = veletlen(d + 3, 25); masikKif = `x ${MI} ${d}`; osszKif = `x + (x ${MI} ${d})`;
    }
    const masik = tipus === "szor" ? k * x : tipus === "tobb" ? x + d : x - d;
    const osszeg = x + masik;
    const osszMondat = szo ? ktx.osszSzo(SZOR[osszeg / 10]) : ktx.ossz(osszeg);
    return { ktx, tipus, x, k, d, masik, osszeg, masikKif, osszKif, szoveg: `${ktx.mondat(ktx.rel[tipus](k ?? d))} ${osszMondat}`, szo };
}

const KERDES = {
    1: [
        () => {
            const t = valassz([
                () => { const a = veletlen(3, 9), b = valassz([6, 8, 10, 12, 24]); return { sz: `Anna ${a} doboz zsírkrétát vett, mindegyikben ${b} kréta van. Hány krétája lett Annának?`, k: ["hány kréta van összesen", "hány doboz krétát vett", "mennyibe került egy doboz"], m: ["szorzás", "összeadás", "osztás", "kivonás"], e: a * b, r: [a + b, b - a, a * b + b] }; },
                () => { const a = valassz([6, 8, 10, 12]), b = veletlen(3, 8); return { sz: `Egy kémcsőállványba ${a} kémcső fér. A laborban ${b} ilyen állvány van, és mindegyik tele van. Hány kémcső van az állványokban?`, k: ["hány kémcső van összesen", "hány állvány van", "hány kémcső fér egy állványba"], m: ["szorzás", "összeadás", "osztás", "kivonás"], e: a * b, r: [a + b, a * b - a, a * (b + 1)] }; },
                () => { const a = 500 * veletlen(4, 10), b = 100 * veletlen(8, 18); return { sz: `Bence ${a} Ft-ot kapott karácsonyra, és vett belőle egy ${b} Ft-os könyvet. Mennyi pénze maradt?`, k: ["mennyi pénze maradt", "mennyibe került a könyv", "mennyi pénzt kapott"], m: ["kivonás", "összeadás", "szorzás", "osztás"], e: a - b, r: [a + b, b, a] }; },
                () => { const a = veletlen(8, 16), b = veletlen(6, 14), c = veletlen(5, 12); return { sz: `A kórusban ${a} szoprán, ${b} alt és ${c} férfi énekel. Hányan énekelnek a kórusban?`, k: ["hányan énekelnek összesen", "hány férfi énekel", "hány nő énekel"], m: ["összeadás", "szorzás", "kivonás", "osztás"], e: a + b + c, r: [a + b, a * 3, a + b + c + 1] }; },
                () => { const b = veletlen(4, 8), e = veletlen(6, 15); return { sz: `${b * e} szaloncukrot egyenlően osztunk szét ${b} gyerek között. Hány szaloncukor jut egy gyereknek?`, k: ["hány szaloncukor jut egy gyereknek", "hány gyerek van", "hány szaloncukor van összesen"], m: ["osztás", "szorzás", "kivonás", "összeadás"], e, r: [b * e - b, e + 1, b * e * b] }; },
            ])();
            return L("Olvasd el a feladatot, és töltsd ki!", "A feladat ezt kérdezi: [[0]]. Ezzel a művelettel számolok: [[1]]. Az eredmény: [[2]].",
                [t.k, t.m, [t.e, ...t.r]], "Mielőtt számolni kezdesz, mindig fogalmazd meg magadnak: <b>mit kérdez</b> a feladat, és <b>melyik művelet</b> kell hozzá. A kérdő mondat (az utolsó) a legfontosabb!", { idezet: t.sz });
        },
        () => {
            const SZOTAR = [
                ["a legkisebb kétjegyű szám", 10, [11, 1, 99]], ["a legnagyobb kétjegyű szám", 99, [100, 90, 98]], ["a legkisebb háromjegyű szám", 100, [101, 999, 111]],
                ["a legnagyobb egyjegyű prímszám", 7, [9, 5, 1]], ["egy tucat", 12, [10, 6, 20]], ["fél tucat", 6, [5, 12, 3]], ["a legkisebb kétjegyű páratlan szám", 11, [10, 13, 9]],
                ["a legkisebb pozitív páros szám", 2, [0, 1, 4]], ["egy negyedóra (percben)", 15, [25, 4, 45]], ["egy évtized (években)", 10, [100, 12, 1000]],
                ["a legnagyobb háromjegyű páros szám", 998, [999, 1000, 988]], ["egy évszázad (években)", 100, [10, 1000, 50]], ["a legkisebb kétjegyű prímszám", 11, [13, 10, 2]]];
            const v = mintaVesz(SZOTAR, 3);
            return L("Milyen számot jelentenek ezek a kifejezések?", v.map((s, i) => `${s[0]} = [[${i}]]`).join("<br>"), v.map(s => [s[1], ...s[2]]),
                "Ezeket a kifejezéseket a feladatok gyakran használják szám helyett. Ha nem ismered fel őket, már az elején elakadsz – pedig a számolás maga könnyű lenne! <b>Prímszám</b>: pontosan két osztója van (1 és önmaga), az 1 nem prím.");
        },
        () => {
            const a = veletlen(20, 60), b = a + veletlen(5, 30);
            const t = valassz([
                [`Hány centiméterrel hosszabb a hosszabb szalag?`, "a két hossz különbségét", `${b} − ${a} = ${b - a} cm`],
                [`Milyen hosszú a két szalag együtt?`, "a két hossz összegét", `${a} + ${b} = ${a + b} cm`],
                [`Hány centiméter maradt a hosszabbikból, ha levágtunk belőle annyit, amilyen hosszú a rövidebb?`, "a két hossz különbségét", `${b} − ${a} = ${b - a} cm`]]);
            return V("Mit kell kiszámolnod?", [t[1], t[1] === "a két hossz összegét" ? "a két hossz különbségét" : "a két hossz összegét", "hányszor hosszabb az egyik a másiknál", "a hosszabb szalag hosszát"],
                `A „mennyivel hosszabb / több” mindig <b>különbséget</b> kérdez, a „hányszor” <b>hányadost</b>, az „együtt / összesen” <b>összeget</b>. Itt: ${t[2]}.`,
                { idezet: `Az egyik szalag ${a} cm, a másik ${b} cm hosszú. ${t[0]}` });
        },
        () => {
            const n = veletlen(22, 30), d = veletlen(2, 5), p = 100 * veletlen(6, 15);
            return L("Olvasd el a feladatot!", "A felesleges adat: [[0]]. Az eredmény: [[1]] Ft.",
                [[`${d} napos`, `${n} fős`, `${p} Ft`], [n * p, n * p * d, n + p, p * d]],
                `A buszjegyet egyszer kell kifizetni, akárhány napig tart a kirándulás – a napok száma felesleges adat. ${n} · ${p} = ${n * p} Ft.`,
                { idezet: `Egy ${n} fős osztály ${d} napos kirándulásra megy. A buszjegy oda-vissza fejenként ${p} Ft. Mennyibe kerül összesen a buszjegy az egész osztálynak?` });
        }
    ],
    2: [
        () => {
            const m = ketMennyiseg(), k = m.ktx;
            const masikOpc = m.tipus === "szor" ? [m.masikKif, `x + ${m.k}`, `x/${m.k}`, `${m.k}`] : m.tipus === "tobb" ? [m.masikKif, `${m.d}x`, `x ${MI} ${m.d}`, `${m.d}`] : [m.masikKif, `x + ${m.d}`, `${m.d} ${MI} x`, `${m.d}x`];
            const egyenlet = `${m.osszKif} = ${m.osszeg}`;
            const egyOpc = m.tipus === "szor" ? [egyenlet, `${m.k}x = ${m.osszeg}`, `x + ${m.k} = ${m.osszeg}`, `x · ${m.k}x = ${m.osszeg}`]
                : [egyenlet, `${m.masikKif} = ${m.osszeg}`, `x + ${m.d} = ${m.osszeg}`, `2x = ${m.osszeg}`];
            return L("Írjuk fel lépésről lépésre az egyenletet!",
                `Legyen x = [[0]].<br>Akkor ${k.masik.split(" (")[0]}: [[1]].<br>Együtt: [[2]].<br>Ez ennyi: [[3]].<br>Az egyenlet: [[4]]<br>Megoldva: x = [[5]]<br>A kérdésre a válasz: [[6]] ${k.egys}`,
                [[k.alap, k.masik, "a kettő együtt"], masikOpc, [m.osszKif, m.masikKif, `x · (${m.masikKif})`], [m.osszeg, ...(m.szo ? [m.osszeg / 10, 10] : [m.osszeg * 2, m.masik])],
                egyOpc, [m.x, m.masik, m.x + 2, m.x + 1], [m.masik, m.x, m.osszeg]],
                `Az x-et arra a mennyiségre érdemes választani, amelyikhez a másikat <b>viszonyítják</b> („…mint az alsón”). ${m.szo ? `A legkisebb kétjegyű szám 10, ennek ${SZOR[m.osszeg / 10]} annyi ${m.osszeg}. ` : ""}Az egyenlet megoldása x = ${m.x}, de <b>figyelj</b>: a kérdés ${k.masik.split(" (")[0]}, ami ${m.masikKif} = ${m.masik}! Sokan itt veszítenek pontot: kiszámolják az x-et, és azt írják válasznak.`,
                { idezet: m.szoveg + " " + k.kerdes });
        },
        () => {
            const d = veletlen(2, 6), p = veletlen(6, 14), osszeg = 2 * p + d;
            return V("Melyik egyenlet írja le helyesen a feladatot?", [X(`x + (x + ${d}) = ${osszeg}`), X(`x + ${d} = ${osszeg}`), X(`x · (x + ${d}) = ${osszeg}`), X(`${d}x = ${osszeg}`)],
                `Ha Peti x éves, Anna x + ${d} éves. Együtt: x + (x + ${d}) = ${osszeg}. Ebből 2x + ${d} = ${osszeg}, x = ${p}. (Peti ${p}, Anna ${p + d} éves.)`,
                { idezet: `Anna ${d} évvel idősebb Petinél. Ketten együtt ${osszeg} évesek. Legyen x Peti életkora.` });
        },
        () => {
            const k = veletlen(2, 4), x = veletlen(4, 12), d = veletlen(3, 10);
            return L("Melyik mennyiség hogyan írható fel, ha x a <b>kék</b> golyók száma?", "Kék golyók: x<br>Piros golyók: [[0]]<br>Zöld golyók: [[1]]<br>Összesen: [[2]]",
                [[`${k}x`, `x + ${k}`, `x/${k}`], [`x + ${d}`, `${d}x`, `${d}`], [`x + ${k}x + (x + ${d})`, `${k}x + ${d}`, `x + ${k} + ${d}`]],
                `Mindent az x-hez (a kék golyókhoz) viszonyítunk. „${SZOR[k]} annyi” → szorzás: ${k}x. „${rag(d, "val")} több” → összeadás: x + ${d}.`,
                { idezet: `Egy dobozban kék, piros és zöld golyók vannak. Piros golyóból ${SZOR[k]} annyi van, mint kékből, zöldből pedig ${rag(d, "val")} több, mint kékből.` });
        }
    ],
    3: [
        () => {
            const x = veletlen(15, 40), d = veletlen(5, 20), ossz = 4 * x + d;
            return L("Írjuk fel lépésről lépésre!", `Legyen x = [[0]].<br>A 8.a: [[1]] kg<br>A 8.c: [[2]] kg<br>Az egyenlet: [[3]]<br>x = [[4]]<br>A kérdésre a válasz: [[5]] kg`,
                [["a 8.b által gyűjtött papír (kg)", "a 8.a által gyűjtött papír (kg)", "az összes papír (kg)"], [`x + ${d}`, `${d}x`, `x ${MI} ${d}`], ["2x", "x + 2", "x/2"],
                [`x + (x + ${d}) + 2x = ${ossz}`, `x + ${d} + 2 = ${ossz}`, `2x + ${d} = ${ossz}`], [x, x + d, 2 * x, x - 1], [x + d, x, 2 * x]],
                `Mindkét másik osztályt a 8.b-hez viszonyítják, ezért az legyen x. Összevonva: 4x + ${d} = ${ossz}, 4x = ${ossz - d}, x = ${x}. A kérdés a 8.a: x + ${d} = ${x + d} kg.`,
                { idezet: `Három osztály papírt gyűjtött. A 8.a ${d} kg-mal többet gyűjtött, mint a 8.b, a 8.c pedig kétszer annyit, mint a 8.b. Összesen ${ossz} kg papír gyűlt össze. Hány kg papírt gyűjtött a 8.a?` });
        },
        () => {
            const d = valassz([20, 40, 60]), x = (180 - d) / 4;
            return L("Írjuk fel lépésről lépésre!", `A háromszög szögeinek összege: [[0]]<br>Legyen x = [[1]]<br>A második szög: [[2]]<br>A harmadik szög: [[3]]<br>Az egyenlet: [[4]]<br>A legnagyobb szög: [[5]]`,
                [["180°", "360°", "90°"], ["a legkisebb szög", "a legnagyobb szög", "a szögek összege"], ["2x", "x + 2", "x²"], [`x + ${d}`, `${d}x`, `x ${MI} ${d}`],
                [`x + 2x + (x + ${d}) = 180`, `x + 2x + ${d} = 360`, `2x + ${d} = 180`], [`${Math.max(2 * x, x + d)}°`, `${x}°`, `${Math.min(2 * x, x + d)}°`, "180°"]],
                `Ehhez tudni kell, hogy a háromszög belső szögeinek összege 180° – ezt a feladat nem mondja meg, ez „rejtett adat”! 4x + ${d} = 180 → x = ${x}°. A szögek: ${x}°, ${2 * x}°, ${x + d}°.`,
                { idezet: `Egy háromszög egyik szöge kétszer akkora, mint a legkisebb szöge, a harmadik szöge pedig ${d}°-kal nagyobb a legkisebbnél. Mekkora a háromszög legnagyobb szöge?` });
        },
        () => {
            const [k, m] = valassz([[3, 2], [4, 3], [5, 3]]);
            let t = veletlen(4, 12), x = t * (m - 1) / (k - m);
            if (x > 14) { t = 5; x = t * (m - 1) / (k - m); }
            return L("Írjuk fel lépésről lépésre!", `Legyen x = [[0]]<br>Apa most: [[1]]<br>${t} év múlva a fiú: [[2]]<br>${t} év múlva apa: [[3]]<br>Az egyenlet: [[4]]<br>Apa most ennyi éves: [[5]]`,
                [["a fiú mostani életkora", "apa mostani életkora", "hány év múlva"], [`${k}x`, `x + ${k}`, `${k}`], [`x + ${t}`, `${t}x`, "x"], [`${k}x + ${t}`, `${k}(x + ${t})`, `${k}x`],
                [`${k}x + ${t} = ${m}(x + ${t})`, `${k}x + ${t} = ${m}x + ${t}`, `${k}x = ${m}x + ${t}`], [k * x, x, k * x + t, m * (x + t)]],
                `A legnehezebb rész: ${t} év múlva <b>mindketten</b> ${t} évvel idősebbek lesznek, és apa akkori kora a fiú <b>akkori</b> korának ${m}-szerese – ezért kell a zárójel: ${m}(x + ${t}). Megoldás: x = ${x}, apa ${k * x} éves.`,
                { idezet: `Apa most ${SZOR[k]} olyan idős, mint a fia. ${t} év múlva ${SZOR[m]} olyan idős lesz, mint a fia. Hány éves most apa?` });
        },
        () => {
            const [m, p] = valassz([[200, 15], [250, 10], [400, 5], [300, 20], [500, 4]]), viz = valassz([50, 100, 150]), so = m * p / 100;
            return L("Mit kérdez a feladat, és mi kell hozzá?", `Só az oldatban az elején: [[0]] g<br>A víz hozzáöntése után a só tömege: [[1]] g<br>Az egyik részben a só: [[2]] g<br>Kell-e a számoláshoz a hozzáöntött víz mennyisége? [[3]]`,
                [[so, m, p, m - so], [so, so + viz, m + viz], [so / 2, (m + viz) / 2, so], ["nem kell", "igen, kell"]],
                `A víz hozzáöntésétől az oldat hígabb lesz, de <b>a só mennyisége nem változik</b>! ${m} g ${p}%-a = ${so} g só, ennek a fele ${so / 2} g. A hozzáöntött ${viz} g víz felesleges adat (csak a koncentrációhoz kellene).`,
                { idezet: `Egy ${m} g tömegű sóoldat ${p}%-a só. A tanár ${viz} g vizet önt hozzá, majd az oldatot két egyenlő részre osztja. Hány gramm só van az egyik részben?` });
        }
    ]
};

// =====================================================================
//  2. SZÖVEGBŐL KIFEJEZÉS
// =====================================================================
function kifejezesTetel(szint) {
    const a = veletlen(2, 9), k = veletlen(2, 6), r = valassz([2, 3, 4, 5]);
    const L1 = [
        [`egy számnál ${rag(a, "val")} nagyobb szám`, `x + ${a}`, [`${a}x`, `x ${MI} ${a}`, `${a} ${MI} x`]],
        [`egy számnál ${rag(a, "val")} kisebb szám`, `x ${MI} ${a}`, [`${a} ${MI} x`, `x + ${a}`, `x/${a}`]],
        [`egy szám ${SZOROS[k]}`, `${k}x`, [`x + ${k}`, `x/${k}`, `x${k === 2 ? "²" : "^" + k}`]],
        [`egy szám ${RESZ[r]}`, `x/${r}`, [`${r}x`, `x ${MI} ${r}`, `${r}/x`]],
        [`egy szám négyzete`, `x²`, [`2x`, `x + 2`, `x/2`]],
        [`${rag(a, "val")} több, mint egy szám kétszerese`, `2x + ${a}`, [`2(x + ${a})`, `${a}x + 2`, `2x ${MI} ${a}`]],
        [`egy szám ellentettje`, `${MI}x`, [`1/x`, `x ${MI} 1`, `x`]],
    ];
    const b = veletlen(2, 9);
    const L2 = [
        [`egy szám és ${a} összegének ${SZOROS[k]}`, `${k}(x + ${a})`, [`${k}x + ${a}`, `x + ${k * a}`, `${k} + x + ${a}`]],
        [`egy szám ${nak(SZOROS[k])} és ${rag(a, "nak")} az összege`, `${k}x + ${a}`, [`${k}(x + ${a})`, `${k + a}x`, `x + ${k * a}`]],
        [`egy szám ${rag(a, "val")} csökkentett értékének ${SZOROS[k]}`, `${k}(x ${MI} ${a})`, [`${k}x ${MI} ${a}`, `x ${MI} ${k * a}`, `${a} ${MI} ${k}x`]],
        [`egy szám ${nal(SZOROS[k])} ${rag(a, "val")} kisebb szám`, `${k}x ${MI} ${a}`, [`${k}(x ${MI} ${a})`, `${a} ${MI} ${k}x`, `${k}x + ${a}`]],
        [`egy szám ${nak(RESZ[2])} és ${nak(RESZ[3])} összege`, `x/2 + x/3`, [`2x + 3x`, `x/5`, `x/2 · x/3`]],
        [`egy szám és a nála ${rag(a, "val")} nagyobb szám összege`, `x + (x + ${a})`, [`x + ${a}`, `${a}x + x`, `x · (x + ${a})`]],
        [`két szomszédos egész szám szorzata (x a kisebbik)`, `x · (x + 1)`, [`x + (x + 1)`, `x · x + 1`, `2x`]],
        [`egy szám és ${b} különbségének ${RESZ[r]}`, `(x ${MI} ${b})/${r}`, [`x ${MI} ${b}/${r}`, `x/${r} ${MI} ${b}`, `${r}(x ${MI} ${b})`]],
    ];
    return szint === 1 ? L1 : L2;
}
function forditasLyukas(szint, db) {
    const v = mintaVesz(kifejezesTetel(szint), db);
    return L("Melyik kifejezés illik a szöveghez? (x jelöli a számot)", v.map((t, i) => `${t[0]} = [[${i}]]`).join("<br>"), v.map(t => [t[1], ...t[2]]),
        szint === 1 ? "Figyelj: „<b>3-mal több</b>” → +3, de „<b>háromszor annyi</b>” → ·3. A „kisebb” → kivonás, de a sorrend számít: x − 5 nem ugyanaz, mint 5 − x!"
            : "Ami a mondatban <b>„…összegének a háromszorosa”</b>, ott az összeget kell szorozni → zárójel kell! Ha a szorzás „előbb” van („…háromszorosának és 5-nek az összege”), akkor nincs zárójel. Mindig nézd meg: <b>mi a legutolsó művelet</b>?");
}
function gondoltam() {
    const t = valassz(["plusz", "minusz", "ketoldal"]);
    if (t === "plusz") {
        const x = veletlen(2, 15), a = veletlen(2, 9), k = veletlen(2, 6), R = k * (x + a);
        return [L("Melyik egyenlet írja le a szöveget?", "Az egyenlet: [[0]]", [[`${k}(x + ${a}) = ${R}`, `${k}x + ${a} = ${R}`, `x + ${a} · ${k} = ${R}`, `x + ${a} = ${R} · ${k}`]],
            `Először hozzáadtunk, <b>utána</b> szoroztuk az egész összeget – ezért kell zárójel: ${k}(x + ${a}).`,
            { idezet: `Gondoltam egy számra. Hozzáadtam ${rag(a, "t")}, az összeget megszoroztam ${rag(k, "val")}, és ${rag(R, "t")} kaptam.` }),
        N("Melyik számra gondoltam?", [["x =", x, ""]], `${k}(x + ${a}) = ${R} → osztunk ${rag(k, "val")}: x + ${a} = ${R / k} → kivonunk ${rag(a, "t")}: x = ${x}. Ellenőrzés: (${x} + ${a}) · ${k} = ${R} ✔`, { idezet: `(Az előző feladat szövege.)` })];
    }
    if (t === "minusz") {
        const k = veletlen(2, 5), R = veletlen(3, 12), a = veletlen(2, 9), x = k * R + a;
        return [L("Melyik egyenlet írja le a szöveget?", "Az egyenlet: [[0]]", [[`(x ${MI} ${a}) : ${k} = ${R}`, `x ${MI} ${a} : ${k} = ${R}`, `x : ${k} ${MI} ${a} = ${R}`, `${k}(x ${MI} ${a}) = ${R}`]],
            `A <b>különbséget</b> osztottuk, ezért kell a zárójel: (x − ${a}) : ${k}.`,
            { idezet: `Gondoltam egy számra. Elvettem belőle ${rag(a, "t")}, a különbséget elosztottam ${rag(k, "val")}, és ${rag(R, "t")} kaptam.` }),
        N("Melyik számra gondoltam?", [["x =", x, ""]], `Visszafelé haladunk, és mindig az ellenkező műveletet végezzük: ${R} · ${k} = ${k * R}, majd ${k * R} + ${a} = ${x}.`, { idezet: `(Az előző feladat szövege.)` })];
    }
    const k = veletlen(3, 5), x = veletlen(3, 10), a = veletlen(2, 8), b = k * x - a - x;
    if (b <= 0) return gondoltam();
    return [L("Melyik egyenlet írja le a szöveget?", "Az egyenlet: [[0]]", [[`${k}x ${MI} ${a} = x + ${b}`, `${k}(x ${MI} ${a}) = x + ${b}`, `${k}x ${MI} ${a} = ${b}x`, `${k}x = x + ${a} + ${b}`]],
        `„Ugyanannyi, mint” → egyenlőségjel. Bal oldal: ${k}x − ${a}, jobb oldal: x + ${b}.`,
        { idezet: `Ha egy szám ${nal(SZOROS[k])} ${rag(a, "val")} kisebb számot veszünk, ugyanannyit kapunk, mint ha a számhoz ${rag(b, "t")} adunk.` }),
    N("Mennyi a szám?", [["x =", x, ""]], `${k}x − ${a} = x + ${b} → −x: ${k - 1}x − ${a} = ${b} → +${a}: ${k - 1}x = ${b + a} → :${k - 1}: x = ${x}.`, { idezet: `(Az előző feladat szövege.)` })];
}
const FORDITAS = {
    1: [() => forditasLyukas(1, 3), () => forditasLyukas(1, 3),
        () => {
            const a = veletlen(2, 9), k = veletlen(2, 5);
            return V("Melyik a helyes?", [X(`„${rag(a, "val")} több” → x + ${a}  és  „${SZOR[k]} annyi” → ${k}x`), X(`„${rag(a, "val")} több” → ${a}x  és  „${SZOR[k]} annyi” → x + ${k}`), X(`mindkettő összeadás`), X(`mindkettő szorzás`)],
                "A „<b>-val/-vel több</b>” mindig összeadás (különbség), a „<b>-szor annyi</b>” mindig szorzás (hányados). Ezt a kettőt nagyon sokan összekeverik!");
        }],
    2: [() => forditasLyukas(2, 3), () => forditasLyukas(2, 3),
        () => {
            const x = veletlen(2, 6), a = veletlen(2, 5), k = veletlen(2, 4);
            return N("Számold ki a két kifejezés értékét, ha x = " + x + "!", [[`${k}(x + ${a}) =`, k * (x + a), ""], [`${k}x + ${a} =`, k * x + a, ""]],
                `${k}(${x} + ${a}) = ${k} · ${x + a} = ${k * (x + a)}, de ${k} · ${x} + ${a} = ${k * x + a}. Látszik, hogy a zárójel <b>nagyon</b> nem mindegy!`);
        }],
    3: [gondoltam, gondoltam,
        () => {
            const x = veletlen(2, 6), b = veletlen(1, 4);
            const kifek = [[`x² ${MI} ${b}x`, x * x - b * x], [`(x + ${b})(x ${MI} ${b})`, (x + b) * (x - b)], [`${b}(x ${MI} 1)²`, b * (x - 1) ** 2], [`(x + ${b})²`, (x + b) ** 2]];
            const v = mintaVesz(kifek, 2);
            return N(`Számold ki a kifejezések értékét, ha x = ${x}!`, v.map(([k, e]) => [`${k} =`, e, ""]),
                "Behelyettesítésnél az x helyére <b>zárójelben</b> írd a számot, és tartsd be a műveleti sorrendet: zárójel → hatvány → szorzás, osztás → összeadás, kivonás.");
        }]
};

// =====================================================================
//  3. EGYENLŐ-E? (azonos átalakítások)
// =====================================================================
function atalakitasTetelek(szint) {
    const a = veletlen(2, 6), b = veletlen(2, 7), c = veletlen(b + 2, 15), d = veletlen(2, 5);
    if (szint === 1) return [
        [`${a}(x + ${b})`, `${a}x + ${a * b}`, [`${a}x + ${b}`, `x + ${a * b}`, `${a + b}x`]],
        [`${a}(x ${MI} ${b})`, `${a}x ${MI} ${a * b}`, [`${a}x ${MI} ${b}`, `${a}x + ${a * b}`, `x ${MI} ${a * b}`]],
        [`${a}x + ${b}x`, `${a + b}x`, [`${a * b}x`, `${a + b}x²`, `${a + b}`]],
        [`x + x`, `2x`, [`x²`, `2`, `xx`]],
        [`x · x`, `x²`, [`2x`, `x`, `2x²`]],
        [`${a + 1}x ${MI} x`, `${a}x`, [`${a + 1}`, `${a + 1}x`, `${a}`]],
        [`${a} · ${b}x`, `${a * b}x`, [`${a + b}x`, `${a}x · ${b}x`, `${a * b}`]],
        [`${a * b}x : ${a}`, `${b}x`, [`${a * b}x ${MI} ${a}`, `${b}`, `x`]],
        [`${a}x + ${b} + ${d}x`, `${a + d}x + ${b}`, [`${a + b + d}x`, `${a + d + b}`, `${a * d}x + ${b}`]],
    ];
    if (szint === 2) return [
        [`${a}x(x + ${b})`, `${a}x² + ${a * b}x`, [`${a}x² + ${b}x`, `${a}x + ${a * b}x`, `${a}x² + ${a * b}`]],
        [`${MI}(x ${MI} ${b})`, `${MI}x + ${b}`, [`${MI}x ${MI} ${b}`, `x ${MI} ${b}`, `x + ${b}`]],
        [`${MI}${a}(x ${MI} ${b})`, `${MI}${a}x + ${a * b}`, [`${MI}${a}x ${MI} ${a * b}`, `${MI}${a}x + ${b}`, `${a}x + ${a * b}`]],
        [`${c} ${MI} (x + ${b})`, `${c - b} ${MI} x`, [`${c + b} ${MI} x`, `${c - b} + x`, `${c} ${MI} x + ${b}`]],
        [`${a + 1}x + ${b} ${MI} x + ${d}`, `${a}x + ${b + d}`, [`${a + 1}x + ${b + d}`, `${a + 2}x + ${b + d}`, `${a}x + ${b - d}`]],
        [`(${a}x + ${a * b}) : ${a}`, `x + ${b}`, [`x + ${a * b}`, `${a}x + ${b}`, `x`]],
        [`x(x ${MI} ${b})`, `x² ${MI} ${b}x`, [`x² ${MI} ${b}`, `2x ${MI} ${b}x`, `x ${MI} ${b}x`]],
    ];
    return [
        [`${a * b}x + ${a * d}`, `${a}(${b}x + ${d})`, [`${a}(${b}x + ${a * d})`, `${a * b}(x + ${d})`, `${a}(${a * b}x + ${d})`]],
        [`(x + ${b})²`, `x² + ${2 * b}x + ${b * b}`, [`x² + ${b * b}`, `x² + ${b}x + ${b * b}`, `2x + ${2 * b}`]],
        [`(x ${MI} ${b})²`, `x² ${MI} ${2 * b}x + ${b * b}`, [`x² ${MI} ${b * b}`, `x² + ${b * b}`, `x² ${MI} ${b}x + ${b * b}`]],
        [`(x + ${b})(x ${MI} ${b})`, `x² ${MI} ${b * b}`, [`x² + ${b * b}`, `x² ${MI} ${2 * b}x ${MI} ${b * b}`, `2x`]],
        [`(x + ${a})(x + ${b})`, `x² + ${a + b}x + ${a * b}`, [`x² + ${a * b}`, `x² + ${a * b}x + ${a + b}`, `2x + ${a + b}`]],
        [`x/2 + x/3`, `5x/6`, [`2x/5`, `x/5`, `x/6`]],
        [`${a}x² ${MI} ${a * b}x`, `${a}x(x ${MI} ${b})`, [`${a}(x² ${MI} ${b}x²)`, `${a}x(x ${MI} ${a * b})`, `x(${a}x ${MI} ${b})`]],
    ];
}
function atalakitasLyukas(szint, db) {
    const v = mintaVesz(atalakitasTetelek(szint), db);
    return L("Mivel egyenlő? Válaszd ki a kifejezéssel minden x-re egyenlőt!", v.map((t, i) => `${t[0]} = [[${i}]]`).join("<br>"), v.map(t => [t[1], ...t[2]]),
        szint === 1 ? "<b>Zárójelbontás</b>: a zárójel előtti szorzó a zárójelben lévő <b>minden</b> tagot szorozza. <b>Összevonás</b>: csak az egynemű tagokat (x-eseket az x-esekkel, számokat a számokkal) lehet összeadni." :
            szint === 2 ? "Ha a zárójel előtt <b>mínusz</b> áll, a zárójelben minden tag előjele megfordul. Az x·x = x², de az x + x = 2x!" :
                "Nevezetes szorzatok: (a + b)² = a² + 2ab + b² – a középső tagot sokan elfelejtik! (a + b)(a − b) = a² − b². <b>Kiemelés</b> = a zárójelbontás visszafelé.");
}
function behelyettesitesCsapda(szint) {
    const a = veletlen(2, 5), b = veletlen(2, 7);
    const t = szint === 2 ? valassz([
        [`${a}(x + ${b})`, `${a}x + ${b}`, x => a * (x + b), x => a * x + b],
        [`${MI}(x ${MI} ${b})`, `${MI}x ${MI} ${b}`, x => -(x - b), x => -x - b],
        [`2x(x + ${b})`, `2x² + ${b}x`, x => 2 * x * (x + b), x => 2 * x * x + b * x]]) : valassz([
        [`(x + ${b})²`, `x² + ${b * b}`, x => (x + b) ** 2, x => x * x + b * b],
        [`(${a}x)²`, `${a}x²`, x => (a * x) ** 2, x => a * x * x],
        [`x/2 + x/3`, `2x/5`, x => x / 2 + x / 3, x => 2 * x / 5]]);
    const x0 = valassz([1, 2, 6]);
    const bal = t[2](x0), jobb = t[3](x0);
    return V(`Peti szerint ${X(t[0] + " = " + t[1])}. Igaza van? Ellenőrizd behelyettesítéssel, x = ${x0} esetén!`,
        [`Nincs igaza: x = ${x0}-nél a bal oldal ${szamSzoveg(bal)}, a jobb oldal ${szamSzoveg(jobb)}.`, "Igaza van, mert ugyanazok a számok és betűk szerepelnek mindkét oldalon.", "Igaza van, mert x = 0 esetén mindkettő ugyanannyi.", "Nem lehet eldönteni."],
        `A <b>behelyettesítés</b> remek ellenőrzés: ha egy átalakítás helyes, akkor <b>bármilyen</b> számot írsz x helyére, a két oldal egyenlő. Ha akár egyetlen számra is különbözik, az átalakítás hibás. (Az x = 0 és x = 1 néha „véletlenül” egyezik, ezért érdemes egy másik számmal is kipróbálni!)`);
}
const EGYENLO = {
    1: [() => atalakitasLyukas(1, 3), () => atalakitasLyukas(1, 3), () => atalakitasLyukas(1, 3),
        () => {
            const a = veletlen(2, 5), b = veletlen(2, 6);
            return T(`Melyik kifejezések egyenlők ezzel: ${X(`${a}(x + ${b})`)}? Jelöld be mindet!`, [X(`${a}x + ${a * b}`), X(`${a * b} + ${a}x`), X(`${a}x + ${b}`), X(`x + ${a * b}`), X(`(x + ${b}) · ${a}`)], [0, 1, 4],
                "Az összeadás és a szorzás tagjai felcserélhetők (a + b = b + a, a · b = b · a), ezért több helyes alak is lehet.");
        }],
    2: [() => atalakitasLyukas(2, 3), () => atalakitasLyukas(2, 3), () => behelyettesitesCsapda(2)],
    3: [() => atalakitasLyukas(3, 3), () => atalakitasLyukas(3, 3), () => behelyettesitesCsapda(3)]
};

// =====================================================================
//  4. EGYENLETRENDEZÉS – MÉRLEGELV
// =====================================================================
const MERLEG_KERDES = "Oldd meg az egyenletet a mérlegelvvel! Válaszd ki, mit csinálsz <b>mindkét oldallal</b>, és nyomd meg a „Mehet!” gombot. Addig folytasd, amíg az egyik oldalon csak x, a másikon csak egy szám marad.";
const MERLEG_TIPP = "A mérleg akkor marad egyensúlyban, ha <b>mindkét</b> serpenyőbe ugyanannyit teszel, vagy mindkettőből ugyanannyit veszel el. Ugyanígy: mindkét oldalt ugyanannyiszorosára változtathatod. Először a számokat „takarítsd el” az x mellől (+ vagy −), utána az x előtti szorzótól szabadulj meg (· vagy :).";
function merlegFeladat(szint) {
    const x = veletlen(szint === 3 ? -6 : 1, 12) || 4;
    const gen = {
        1: [
            () => { const b = veletlen(2, 15); return M(MERLEG_KERDES, { ox: 1, oc: b }, { oc: x + b }, x, 1, `Egy lépés elég: mindkét oldalból kivonunk ${rag(b, "t")}.`); },
            () => { const b = veletlen(2, 9); return M(MERLEG_KERDES, { ox: 1, oc: -b }, { oc: x - b }, x, 1, `Egy lépés elég: mindkét oldalhoz hozzáadunk ${rag(b, "t")}.`); },
            () => { const a = veletlen(2, 9); return M(MERLEG_KERDES, { ox: a }, { oc: a * x }, x, 1, `Egy lépés elég: mindkét oldalt elosztjuk ${rag(a, "val")}.`); },
            () => { const a = veletlen(2, 5); return M(MERLEG_KERDES, { ox: new Q(1, a) }, { oc: x }, a * x, 1, `Az x/${a} = ${x} egyenletben mindkét oldalt megszorozzuk ${rag(a, "val")}.`, { tipp: `Az <span class="matek"><span class="tort"><span>1</span><span>${a}</span></span><i>x</i></span> ugyanaz, mint az x/${a}. Az osztás ellentéte a szorzás!` }); },
        ],
        2: [
            () => { const a = veletlen(2, 7), b = veletlen(1, 15); return M(MERLEG_KERDES, { ox: a, oc: b }, { oc: a * x + b }, x, 2, `Először kivonunk ${rag(b, "t")}, aztán osztunk ${rag(a, "val")}.`); },
            () => { const a = veletlen(2, 7), b = veletlen(1, 15); return M(MERLEG_KERDES, { ox: a, oc: -b }, { oc: a * x - b }, x, 2, `Először hozzáadunk ${rag(b, "t")}, aztán osztunk ${rag(a, "val")}.`); },
            () => { const c = veletlen(1, 5), a = c + veletlen(1, 4), b = veletlen(1, 10), d = (a - c) * x + b; return M(MERLEG_KERDES, { ox: a, oc: b }, { ox: c, oc: d }, x, 3, `Először vonjunk ki ${c === 1 ? "x-et" : c + "x-et"} mindkét oldalból (így csak az egyik oldalon marad x), aztán ${rag(b, "t")}, végül osszunk ${rag(a - c, "val")}${a - c === 1 ? " (vagy ezt a lépést kihagyhatod)" : ""}.`); },
            () => { const a = veletlen(2, 6), b = veletlen(2, 12), c = a * x + b; return M(MERLEG_KERDES, { oc: c }, { ox: a, oc: b }, x, 2, `Az x most a jobb oldalon van – ez nem baj! Vonjunk ki ${rag(b, "t")}, aztán osszunk ${rag(a, "val")}. Az eredmény „${x} = x” alakú lesz, ami ugyanaz, mint x = ${x}.`); },
        ],
        3: [
            () => { const a = veletlen(2, 6), b = veletlen(-6, 8) || 3; return M(MERLEG_KERDES, { k: a, ix: 1, ic: b }, { oc: a * (x + b) }, x, 2, `Ügyes megoldás: először osszunk ${rag(a, "val")} – így eltűnik a zárójel –, aztán ${b > 0 ? "vonjunk ki " + rag(b, "t") : "adjunk hozzá " + rag(-b, "t")}. Zárójelbontással is jó, csak egy lépéssel hosszabb.`); },
            () => { const a = veletlen(2, 4), b = veletlen(1, 6), c = veletlen(1, a + 3); if (a === c) return merlegFeladat(3); const d = a * (x + b) - c * x; return M(MERLEG_KERDES, { k: a, ix: 1, ic: b }, { ox: c, oc: d }, x, 4, "Itt bontsuk fel először a zárójelet, utána rendezzük az x-eket az egyik oldalra, a számokat a másikra."); },
            () => { const e = veletlen(1, 10), d = x + e; return M(MERLEG_KERDES, { ox: -1, oc: d }, { oc: e }, x, 2, `Ha az x előtt mínusz áll, a végén meg kell szoroznunk (vagy osztanunk) −1-gyel – vagy már az elején hozzáadhatunk mindkét oldalhoz x-et.`); },
            () => { const a = veletlen(2, 5), b = veletlen(1, 12), d = -a * x + b; return M(MERLEG_KERDES, { ox: -a, oc: b }, { oc: d }, x, 2, `Először vonjunk ki ${rag(b, "t")}, aztán osszunk (−${a})-${RAGOK.val[a]}. Negatív számmal osztva az előjel megfordul!`); },
            () => { const a = valassz([2, 3, 4]), b = veletlen(1, 9), y = veletlen(1, 8), xx = a * y; return M(MERLEG_KERDES, { ox: new Q(1, a), oc: b }, { oc: y + b }, xx, 2, `Először vonjunk ki ${rag(b, "t")}, aztán szorozzunk ${rag(a, "val")}.`); },
        ]
    };
    return valassz(gen[szint])();
}
// "Jó ez a lépés?" – tipikus hibák
function lepesEllenor(szint) {
    const a = veletlen(2, 6), b = veletlen(2, 9), x = veletlen(1, 9);
    const L1 = [
        [`x + ${b} = ${x + b}`, `x = ${x + b} + ${b}`, false, `Ha az x mellől el akarjuk tüntetni a +${rag(b, "t")}, mindkét oldalból <b>kivonunk</b> ${rag(b, "t")}: x = ${x + b} − ${b} = ${x}. A „+${b}” nem viheti magával a pluszjelet!`],
        [`x + ${b} = ${x + b}`, `x = ${x}`, true, `Mindkét oldalból kivontunk ${rag(b, "t")}. Helyes.`],
        [`${a}x = ${a * x}`, `x = ${a * x} ${MI} ${a}`, false, `Az ${a}x azt jelenti: ${a} · x. A szorzást <b>osztással</b> lehet „visszacsinálni”, nem kivonással: x = ${a * x} : ${a} = ${x}.`],
        [`${a}x = ${a * x}`, `x = ${x}`, true, `Mindkét oldalt elosztottuk ${rag(a, "val")}. Helyes.`],
        [`x ${MI} ${b} = ${x}`, `x = ${x + b}`, true, `Mindkét oldalhoz hozzáadtunk ${rag(b, "t")}. Helyes.`],
        [`x/${a} = ${x}`, `x = ${x}/${a}`, false, `Az osztást <b>szorzással</b> lehet visszacsinálni: x = ${x} · ${a} = ${a * x}.`],
    ];
    const c = veletlen(1, 4);
    const L2 = [
        [`${a}x + ${a * b} = ${a * (x + b)}`, `x + ${a * b} = ${x + b}`, false, `Ha osztunk ${rag(a, "val")}, a bal oldal <b>minden tagját</b> osztani kell, a ${rag(a * b, "t")} is: x + ${b} = ${x + b}. Ez az egyik leggyakoribb hiba!`],
        [`${a}x + ${b} = ${a * x + b}`, `${a}x = ${a * x + b} + ${b}`, false, `A +${rag(b, "t")} <b>kivonással</b> tüntetjük el mindkét oldalról: ${a}x = ${a * x + b} − ${b} = ${a * x}.`],
        [`${a}x ${MI} ${b} = ${a * x - b}`, `${a}x = ${a * x}`, true, `Mindkét oldalhoz hozzáadtunk ${rag(b, "t")}. Helyes.`],
        [`${lin(a + c, 0)} = ${lin(c, a * x)}`, `${a}x = ${a * x}`, true, `Mindkét oldalból kivontunk ${c === 1 ? "x" : c + "x"}-et. Helyes: x-et is lehet mindkét oldalból kivonni!`],
        [`${lin(a + c, 0)} = ${lin(c, a * x)}`, `${lin(a + c, 0)} ${MI} ${lin(c, 0)} = ${a * x}`, true, `Mindkét oldalból kivontuk a ${lin(c, 0)}-et (a jobb oldalon eltűnt). Helyes – utána még össze kell vonni a bal oldalt.`],
        [`${a}x + ${b} = ${a * x + b}`, `x + ${b} = ${a * x + b} : ${a}`, false, `Itt csak az x-es tagot és a jobb oldalt osztották el ${rag(a, "val")}, a +${rag(b, "t")} nem. Ha osztunk, mindkét oldal <b>minden</b> tagját osztani kell. Jobb először kivonni ${rag(b, "t")}.`],
    ];
    const L3 = [
        [`${MI}x = ${x}`, `x = ${x}`, false, `A −x = ${x}-ből mindkét oldalt (−1)-gyel szorozva x = −${x} lesz. Az előjel nem „tűnhet el” csak úgy!`],
        [`${a}(x + ${b}) = ${a * (x + b)}`, `x + ${b} = ${x + b}`, true, `Mindkét oldalt elosztottuk ${rag(a, "val")} – a zárójeles kifejezés egy tagnak számít, így ez helyes és ügyes lépés!`],
        [`${a}(x + ${b}) = ${a * (x + b)}`, `${a}x + ${b} = ${a * (x + b)}`, false, `Zárójelbontásnál a ${a} a zárójelben <b>minden</b> tagot szoroz: ${a}x + ${a * b} = ${a * (x + b)}.`],
        [`${MI}${a}x = ${-a * x}`, `x = ${-x}`, false, `(−${a})-${RAGOK.val[a]} kell osztani: ${-a * x} : (−${a}) = ${x}. Negatívval osztva az előjel megfordul!`],
        [`${b + x} ${MI} x = ${b}`, `${b + x} = ${b} + x`, true, `Mindkét oldalhoz hozzáadtunk x-et. Helyes – most már könnyű befejezni.`],
        [`x/${a} + ${b} = ${x + b}`, `x + ${b} = ${a * (x + b)}`, false, `Ha ${rag(a, "val")} szorzunk, a +${rag(b, "t")} is szorozni kell: x + ${a * b} = ${a * (x + b)}. Egyszerűbb előbb kivonni ${rag(b, "t")}.`],
    ];
    const [elotte, utana, jo, magy] = valassz({ 1: L1, 2: L2, 3: L3 }[szint]);
    return V(`Jó ez a lépés?`, jo ? ["Helyes", "Hibás"] : ["Hibás", "Helyes"],
        magy, { idezet: X(egy(elotte)) + " &nbsp;⟶&nbsp; " + X(egy(utana)), kever: false, opciok: ["Helyes", "Hibás"], helyes: jo ? 0 : 1 });
}
const MERLEG = {
    1: [() => merlegFeladat(1), () => merlegFeladat(1), () => merlegFeladat(1), () => lepesEllenor(1), () => lepesEllenor(1), () => lepesEllenor(1)],
    2: [() => merlegFeladat(2), () => merlegFeladat(2), () => merlegFeladat(2), () => lepesEllenor(2), () => lepesEllenor(2), () => lepesEllenor(2)],
    3: [() => merlegFeladat(3), () => merlegFeladat(3), () => merlegFeladat(3), () => lepesEllenor(3), () => lepesEllenor(3), () => lepesEllenor(3)]
};

// =====================================================================
//  5. SZÖVEGES FELADATOK (számolással)
// =====================================================================
const SZOVEGES = {
    1: [
        () => { const [m, p] = valassz([[200, 5], [250, 4], [400, 10], [500, 20], [300, 15], [150, 10]]); return N(`Egy ${m} g tömegű sóoldat ${p}%-a só. Hány gramm só van az oldatban?`, [["Só:", m * p / 100, "g"]], `${m} g ${p}%-a: ${m} · ${p} / 100 = ${m * p / 100} g. (Az 1% a századrész: ${m} : 100 = ${m / 100} g, ennek ${p}-szerese.)`); },
        () => { const v = valassz([12, 15, 18, 20, 24]), t = valassz([2, 3, 1.5, 2.5]); return N(`Egy kerékpáros ${v} km/h átlagsebességgel halad. Hány kilométert tesz meg ${szamSzoveg(t)} óra alatt?`, [["Út:", v * t, "km"]], `Az út = sebesség · idő = ${v} · ${szamSzoveg(t)} = ${szamSzoveg(v * t)} km. A „km/h” azt jelenti: 1 óra alatt ennyi km-t tesz meg.`); },
        () => { const ar = 1000 * veletlen(4, 15), p = valassz([10, 20, 25, 30]); return N(`Egy ${ar.toLocaleString("hu-HU")} Ft-os pulóver árát ${p}%-kal csökkentették. Mennyi lett az új ár?`, [["Új ár:", ar * (100 - p) / 100, "Ft"]], `A csökkentés: ${ar} · ${p}/100 = ${ar * p / 100} Ft. Az új ár: ${ar} − ${ar * p / 100} = ${ar * (100 - p) / 100} Ft. (Vagy egyből: az eredeti ár ${100 - p}%-a.) Figyelj: a kérdés az <b>új ár</b>, nem a csökkentés mértéke!`); },
        () => { const h = veletlen(7, 15), p = valassz([10, 15, 20, 25, 35, 40, 45]), d = veletlen(30, 95); const veg = h * 60 + p + d; return N(`A busz ${h}:${String(p).padStart(2, "0")}-kor indul, és ${d} percig tart az út. Hány órakor ér be?`, [["Óra:", Math.floor(veg / 60), "óra"], ["Perc:", veg % 60, "perc"]], `${p} + ${d} = ${p + d} perc, ez ${Math.floor((p + d) / 60)} óra ${(p + d) % 60} perc. Tehát ${Math.floor(veg / 60)}:${String(veg % 60).padStart(2, "0")}-kor ér be. Az idővel számolásnál vigyázz: 1 óra = 60 perc, nem 100!`); },
        () => { const j = mintaVesz([5, 4, 3, 4, 5, 2, 5, 4], 4); const s = j.reduce((a, b) => a + b, 0); return N(`Anna jegyei kémiából: ${j.join(", ")}. Mennyi az átlaga?`, [["Átlag:", s / 4, ""]], `Átlag = összeg : darabszám = ${s} : 4 = ${szamSzoveg(s / 4)}.`); },
        () => { const dl = valassz([3, 5, 7, 12, 15, 25]); return N(`Egy mérőhengerben ${dl} dl víz van. Hány liter és hány cm³ ez?`, [["Liter:", dl / 10, "l"], ["Köbcentiméter:", dl * 100, "cm³"]], `1 l = 10 dl, ezért ${dl} dl = ${szamSzoveg(dl / 10)} l. 1 dl = 100 cm³ (= 100 ml), ezért ${dl} dl = ${dl * 100} cm³.`); },
    ],
    2: [
        () => { const m = ketMennyiseg(); return N(m.szoveg + " " + m.ktx.kerdes, [[`x (${m.ktx.alap}) =`, m.x, ""], [m.ktx.kerdes.replace("?", ":"), m.masik, m.ktx.egys]], `Legyen x = ${m.ktx.alap}. Egyenlet: ${m.osszKif} = ${m.osszeg}${m.szo ? " (a legkisebb kétjegyű szám 10)" : ""}. Ebből x = ${m.x}, a kérdezett mennyiség pedig ${m.masikKif} = ${m.masik}.`); },
        () => { const r = veletlen(3, 12), d = veletlen(2, 8), K = 2 * (2 * r + d); return N(`Egy téglalap egyik oldala ${d} cm-rel hosszabb a másiknál. A kerülete ${K} cm. Mekkorák az oldalai?`, [["Rövidebb oldal:", r, "cm"], ["Hosszabb oldal:", r + d, "cm"]], `Ha a rövidebb oldal x, a hosszabb x + ${d}. A kerület a négy oldal összege: 2 · (x + x + ${d}) = ${K} → 2x + ${d} = ${K / 2} → x = ${r}.`); },
        () => { const x = veletlen(5, 40), S = 3 * x + 3; return N(`Három egymást követő egész szám összege ${S}. Melyik a legkisebb?`, [["Legkisebb:", x, ""]], `x + (x + 1) + (x + 2) = ${S} → 3x + 3 = ${S} → 3x = ${S - 3} → x = ${x}. (A három szám: ${x}, ${x + 1}, ${x + 2}.)`); },
        () => { const n = valassz([20, 25]), k = veletlen(3, n - 4); return N(`Egy ${n} fős osztályból ${k} tanuló jár kórusba. Az osztály hány százaléka kórustag?`, [["Kórustagok aránya:", k / n * 100, "%"]], `${k} : ${n} = ${szamSzoveg(k / n)}, ez ${szamSzoveg(k / n * 100)}%. (Rész : egész · 100.)`); },
        () => { const ar = valassz([800, 1200, 1500, 2000, 2500]), p = valassz([20, 25, 50]), uj = ar * (100 + p) / 100; return N(`A jegyár ${p}%-kal nőtt, így most ${uj} Ft. Mennyi volt az eredeti ár?`, [["Eredeti ár:", ar, "Ft"]], `Az új ár az eredeti ${100 + p}%-a. Ha x az eredeti ár: ${szamSzoveg((100 + p) / 100)} · x = ${uj} → x = ${ar} Ft. Csapda: aki az új árból vonja le a ${p}%-ot, rossz eredményt kap (${szamSzoveg(uj * (100 - p) / 100)} Ft)!`); },
    ],
    3: [
        () => { const [m, p, q] = valassz([[200, 10, 5], [40, 20, 10], [150, 20, 12], [300, 6, 4], [100, 15, 10]]); const so = m * p / 100, ossz = so * 100 / q; return N(`Hány gramm vizet kell ${m} g ${p}%-os sóoldathoz önteni, hogy ${q}%-os oldatot kapjunk?`, [["Só az oldatban:", so, "g"], ["Az új oldat tömege:", ossz, "g"], ["Hozzáöntendő víz:", ossz - m, "g"]], `A só mennyisége nem változik: ${m} · ${p}% = ${so} g. Az új oldatban ez ${q}%, tehát az új oldat tömege ${so} : ${q / 100} = ${ossz} g. Víz: ${ossz} − ${m} = ${ossz - m} g.`); },
        () => { const [a, b] = valassz([[4, 4.25], [3, 3.5], [3, 3.25], [2, 2.5], [4, 3.75], [3.5, 3.75]]); const kell = 4 * b - 3 * a; return N(`Bence első három kémiadolgozatának átlaga ${szamSzoveg(a)}. Hányast kell írnia a negyedikre, hogy a négy dolgozat átlaga ${szamSzoveg(b)} legyen?`, [["A három jegy összege:", 3 * a, ""], ["A négy jegy összege kell, hogy legyen:", 4 * b, ""], ["A negyedik jegy:", kell, ""]], `Az átlagból vissza lehet számolni az összeget: összeg = átlag · darab. ${3} · ${szamSzoveg(a)} = ${szamSzoveg(3 * a)}, ${4} · ${szamSzoveg(b)} = ${szamSzoveg(4 * b)}. A különbség: ${szamSzoveg(kell)}.`); },
        () => { const [A, p] = valassz([[10000, 10], [10000, 20], [5000, 20], [8000, 25], [20000, 10]]); const fel = A * (100 + p) / 100, veg = fel * (100 - p) / 100; return N(`Egy termék ára ${A.toLocaleString("hu-HU")} Ft volt. Először ${p}%-kal emelték, majd az új árat ${p}%-kal csökkentették. Mennyi lett a végső ár?`, [["Emelés után:", fel, "Ft"], ["Végső ár:", veg, "Ft"]], `${A} · ${szamSzoveg(1 + p / 100)} = ${fel}, majd ${fel} · ${szamSzoveg(1 - p / 100)} = ${veg} Ft. A végső ár <b>kisebb</b> az eredetinél, mert a csökkentés már a nagyobb ár ${p}%-a!`); },
        () => { const [k, m] = valassz([[3, 2], [4, 3], [5, 3]]); let t = veletlen(4, 12), x = t * (m - 1) / (k - m); if (x > 14) { t = 5; x = t * (m - 1) / (k - m); } return N(`Apa most ${SZOR[k]} olyan idős, mint a fia. ${t} év múlva ${SZOR[m]} olyan idős lesz, mint a fia. Hány éves most a fiú és az apa?`, [["A fiú most:", x, "éves"], ["Apa most:", k * x, "éves"]], `${k}x + ${t} = ${m}(x + ${t}) → ${k}x + ${t} = ${m}x + ${m * t} → ${k - m}x = ${m * t - t} → x = ${x}.`); },
        () => { const x = veletlen(15, 40), d = veletlen(5, 20), ossz = 4 * x + d; return N(`Három osztály papírt gyűjtött. A 8.a ${d} kg-mal többet gyűjtött, mint a 8.b, a 8.c pedig kétszer annyit, mint a 8.b. Összesen ${ossz} kg gyűlt össze. Mennyit gyűjtött egyenként a három osztály?`, [["8.a:", x + d, "kg"], ["8.b:", x, "kg"], ["8.c:", 2 * x, "kg"]], `x + (x + ${d}) + 2x = ${ossz} → 4x = ${ossz - d} → x = ${x}.`); },
    ]
};

// =====================================================================
//  A GYAKORLÓ BEÁLLÍTÁSAI
// =====================================================================
const MATEK_BANK = { kerdes: KERDES, forditas: FORDITAS, egyenlo: EGYENLO, merleg: MERLEG, szoveges: SZOVEGES };

function matekHuz(k, sz, db) {
    const t = MATEK_BANK[k][sz];
    const ki = [];
    let sor = kever(t.map((_, i) => i)), p = 0;
    while (ki.length < db) {
        if (p >= sor.length) { sor = kever(t.map((_, i) => i)); p = 0; }
        const i = sor[p++];
        const e = t[i]();
        (Array.isArray(e) ? e : [e]).forEach((f, j, all) => ki.push({ ...f, keszseg: k, szint: sz, azon: `${k}${sz}-${i + 1}${all.length > 1 ? "abc"[j] : ""}` }));
    }
    return ki;
}

const GYAKORLO = {
    oldal: "matek",
    cim: "🔢 Matek – szövegből egyenlet",
    keszsegek: [
        { id: "kerdes", nev: "❓ Mit kérdez a feladat?", leiras: "Mi a kérdés, melyik adat kell és melyik felesleges? Mi legyen az x? „Matekszótár” (pl. legkisebb kétjegyű szám)." },
        { id: "forditas", nev: "🔁 Szövegből kifejezés", leiras: "„3-mal több”, „háromszor annyi”, „összegének kétszerese”… Hogyan lesz ebből x + 3, 3x, 2(x + 5)?" },
        { id: "egyenlo", nev: "🟰 Egyenlő-e?", leiras: "Zárójelbontás, összevonás, kiemelés – és hogyan ellenőrizd behelyettesítéssel." },
        { id: "merleg", nev: "⚖️ Egyenletrendezés", leiras: "Mérlegelv: mindkét oldalon ugyanazt! Mikor kell kivonni, mikor osztani? Jó ez a lépés?" },
        { id: "szoveges", nev: "📝 Szöveges feladatok", leiras: "Teljes feladatok számolással: százalék, oldatok, idő, átlag, egyenletek." }
    ],
    general(k, sz) { return matekHuz(k, sz, 6); },
    diagnosztika() {
        return [
            ...matekHuz("kerdes", 1, 1), ...matekHuz("kerdes", 2, 1),
            ...matekHuz("forditas", 1, 1).slice(0, 1), ...[forditasLyukas(2, 2)].map(f => ({ ...f, keszseg: "forditas", szint: 2, azon: "forditas2-diag" })),
            ...[atalakitasLyukas(1, 2)].map(f => ({ ...f, keszseg: "egyenlo", szint: 1, azon: "egyenlo1-diag" })), { ...behelyettesitesCsapda(2), keszseg: "egyenlo", szint: 2, azon: "egyenlo2-csapda" },
            { ...merlegFeladat(2), keszseg: "merleg", szint: 2, azon: "merleg2-diag" }, { ...lepesEllenor(2), keszseg: "merleg", szint: 2, azon: "lepes2-diag" },
            ...matekHuz("szoveges", 1, 1), ...matekHuz("szoveges", 2, 1)
        ];
    }
};
