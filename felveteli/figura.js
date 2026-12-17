// =====================================================================
//  FELVÉTELI GYAKORLÓ – FIGURÁK (SVG) ÉS A BOLT KÍNÁLATA
//  Minden figura: nev, leiras, fogyo (napi "gondoskodás" tárgy), targyak (bolt), rajzol(allapot)
//  A targyak "csoport" mezője: egy csoportból egyszerre csak egy lehet felvéve (pl. színek).
//  minSzint: ettől a szinttől vehető meg.
// =====================================================================

const FIGURA_SZINTEK = [0, 30, 80, 150, 250, 380, 550, 760, 1000, 1300, 1700];

function figuraSzint(xp) {
    let sz = 1;
    for (let i = 1; i < FIGURA_SZINTEK.length; i++) if (xp >= FIGURA_SZINTEK[i]) sz = i + 1;
    return sz;
}
function figuraSzintSav(xp) {
    const sz = figuraSzint(xp);
    const also = FIGURA_SZINTEK[sz - 1] ?? FIGURA_SZINTEK[FIGURA_SZINTEK.length - 1];
    const felso = FIGURA_SZINTEK[sz];
    if (felso === undefined) return { sz, szazalek: 100, hatra: 0 };
    return { sz, szazalek: Math.round((xp - also) / (felso - also) * 100), hatra: felso - xp };
}

// Hány órája volt a legutóbbi "gondoskodás" (etetés, locsolás...) – ebből lesz a hangulat
function figuraHangulat(fogyoIdo) {
    if (!fogyoIdo) return 1;                      // új figura: még elégedett
    const ora = (Date.now() - fogyoIdo) / 36e5;
    if (ora < 48) return 2;                       // nagyon jól van
    if (ora < 96) return 1;                       // jól van
    return 0;                                     // gondoskodásra vár
}

const FIGURAK = {
    // ------------------------------------------------------------------ KARÁCSONYFA
    fa: {
        nev: "Karácsonyfa",
        ikon: "🎄",
        leiras: "Díszítsd fel lépésről lépésre! Minél többet gyakorolsz, annál nagyobbra nő.",
        fogyo: { id: "viz", nev: "💧 Locsolás", ar: 5, info: "A kivágott fenyő is iszik! A talpba öntött víz nélkül pár nap alatt hullani kezdenek a tűlevelei." },
        hangulatSzoveg: ["Szomjas, hullanak a tűlevelei… Locsold meg!", "Friss és illatos.", "Ragyog és illatozik! 🌟"],
        targyak: [
            { id: "gomb_piros", nev: "Piros gömbök", ar: 15 },
            { id: "szaloncukor", nev: "Szaloncukor", ar: 15, info: "A szaloncukor magyar különlegesség: cukorból készül, és színes, rojtos papírba csomagolják." },
            { id: "gomb_arany", nev: "Arany gömbök", ar: 25 },
            { id: "fuzer", nev: "Fényfüzér", ar: 35, info: "A LED-es füzér sokkal kevesebb áramot fogyaszt, mint a régi izzós, mert kevesebb energia alakul hővé." },
            { id: "csillag", nev: "Csúcsdísz", ar: 40, minSzint: 2 },
            { id: "ajandek", nev: "Ajándékok", ar: 30 },
            { id: "mezeskalacs", nev: "Mézeskalács", ar: 20, info: "A mézeskalács tésztáját a szódabikarbóna lazítja: hő hatására szén-dioxid szabadul fel belőle." },
            { id: "ho", nev: "Hóesés", ar: 45, minSzint: 3 },
            { id: "ablak", nev: "Esti szoba", ar: 60, minSzint: 4 },
            { id: "angyal", nev: "Angyalhaj", ar: 50, minSzint: 5 }
        ]
    },
    // ------------------------------------------------------------------ TÖRPENYUSZI
    nyuszi: {
        nev: "Törpenyuszi",
        ikon: "🐰",
        leiras: "Etesd, öltöztesd, rendezd be a kuckóját!",
        fogyo: { id: "szena", nev: "🌾 Friss széna", ar: 5, info: "A nyúl fogai egész életében nőnek. A szénát sokáig rágja, ez koptatja a fogait – ezért a széna a fő tápláléka, nem a répa!" },
        hangulatSzoveg: ["Éhes és szomorú… Adj neki friss szénát!", "Elégedetten rágcsál.", "Boldogan ugrándozik! 💕"],
        targyak: [
            { id: "bunda_feher", nev: "Fehér bunda", ar: 20, csoport: "bunda" },
            { id: "bunda_fekete", nev: "Fekete bunda", ar: 20, csoport: "bunda" },
            { id: "repa", nev: "Répa (nasi)", ar: 10, info: "A répa sok cukrot tartalmaz, ezért a nyúlnak csak ritka nasi, nem főétel." },
            { id: "sal", nev: "Csíkos sál", ar: 20 },
            { id: "csokor", nev: "Csokornyakkendő", ar: 15 },
            { id: "sapka", nev: "Mikulássapka", ar: 30 },
            { id: "szemuveg", nev: "Napszemüveg", ar: 30, minSzint: 2 },
            { id: "labda", nev: "Játéklabda", ar: 20 },
            { id: "kucko", nev: "Fakuckó", ar: 60, minSzint: 3 },
            { id: "fejhallgato", nev: "Fejhallgató", ar: 45, minSzint: 4 }
        ]
    },
    // ------------------------------------------------------------------ KALANDOR
    hos: {
        nev: "Kalandor",
        ikon: "🦸",
        leiras: "Szerezz neki felszerelést, és indulj vele kalandra!",
        fogyo: { id: "energia", nev: "🍎 Energiacsomag", ar: 5, info: "Az izmok a cukrok lebontásából nyerik az energiát – ehhez oxigén kell, ezért lihegünk futás közben." },
        hangulatSzoveg: ["Kimerült… Adj neki egy energiacsomagot!", "Indulásra kész.", "Tele van energiával! ⚡"],
        targyak: [
            { id: "ruha_piros", nev: "Piros ruha", ar: 20, csoport: "ruha" },
            { id: "ruha_zold", nev: "Zöld ruha", ar: 20, csoport: "ruha" },
            { id: "ruha_lila", nev: "Lila ruha", ar: 20, csoport: "ruha" },
            { id: "csizma", nev: "Csizma", ar: 15 },
            { id: "kopeny", nev: "Köpeny", ar: 30 },
            { id: "pajzs", nev: "Pajzs", ar: 35, minSzint: 2 },
            { id: "sisak", nev: "Sisak", ar: 35, minSzint: 2 },
            { id: "palca", nev: "Varázspálca", ar: 45, minSzint: 3 },
            { id: "raketa", nev: "Rakétás hátizsák", ar: 60, minSzint: 4 },
            { id: "dron", nev: "Segítő drón", ar: 55, minSzint: 5 },
            { id: "korona", nev: "Korona", ar: 80, minSzint: 6 }
        ]
    },
    // ------------------------------------------------------------------ LOMBIK-LÉNY
    lombik: {
        nev: "Lombi, a lombiklény",
        ikon: "🧪",
        leiras: "Egy élő Erlenmeyer-lombik! Indikátorokkal színezheted, és laborfelszerelést kaphat.",
        fogyo: { id: "toltes", nev: "💧 Desztillált víz utántöltés", ar: 5, info: "A víz szobahőmérsékleten is párolog, ezért fogy el lassan a lombikból. A desztillált vízben nincsenek oldott sók." },
        hangulatSzoveg: ["Elpárolgott a vize… Töltsd újra!", "Kellemesen bugyog.", "Pezseg a jókedvtől! ✨"],
        targyak: [
            { id: "fenolftalein", nev: "Fenolftalein", ar: 20, csoport: "szin", info: "A fenolftalein lúgos oldatban rózsaszín, savas és semleges oldatban színtelen." },
            { id: "lakmusz_piros", nev: "Lakmusz savban", ar: 20, csoport: "szin", info: "A lakmusz savas oldatban piros." },
            { id: "lakmusz_kek", nev: "Lakmusz lúgban", ar: 20, csoport: "szin", info: "A lakmusz lúgos oldatban kék." },
            { id: "kaposzta", nev: "Vöröskáposztalé", ar: 25, csoport: "szin", info: "A vöröskáposzta leve házi indikátor: semlegesben lila, savasban piros, lúgosban zöldes-sárga." },
            { id: "brom", nev: "Brómtimolkék", ar: 25, csoport: "szin", minSzint: 2, info: "A brómtimolkék savas oldatban sárga, semlegesben zöld, lúgosban kék." },
            { id: "szemuveg", nev: "Védőszemüveg", ar: 15, info: "Laborban a védőszemüveg kötelező: egyetlen fröccs is maradandó szemsérülést okozhat." },
            { id: "dugo", nev: "Parafadugó", ar: 15 },
            { id: "buborek", nev: "Buborékok", ar: 30 },
            { id: "kristaly", nev: "Kristályok", ar: 35, minSzint: 2, info: "A rézgálic kristályai kékek. Telített oldatából lassú párolgással nagy kristályt lehet növeszteni." },
            { id: "ego", nev: "Borszeszégő", ar: 45, minSzint: 3 },
            { id: "poszter", nev: "Periódusos rendszer", ar: 60, minSzint: 4 }
        ]
    }
};

// ---------------------------------------------------------------- rajzolás
// felvett: Set a felvett tárgyak azonosítóival; szint; hangulat (0-2)
function figuraSVG(figuraId, felvett, szint, hangulat, meret = 220) {
    const has = id => felvett.has(id);
    const nagyit = Math.min(1, 0.78 + 0.03 * szint);
    const aura = szint >= 6 ? `<circle cx="100" cy="120" r="92" fill="url(#aura)" class="fig-aura"/>` : "";
    const defs = `<defs>
        <radialGradient id="aura"><stop offset="60%" stop-color="#ffd54f" stop-opacity="0"/><stop offset="100%" stop-color="#ffd54f" stop-opacity="0.45"/></radialGradient>
        <linearGradient id="egbolt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2a4a"/><stop offset="1" stop-color="#3b4f7a"/></linearGradient>
    </defs>`;
    let belso = "";
    if (figuraId === "fa") belso = rajzFa(has, hangulat);
    else if (figuraId === "nyuszi") belso = rajzNyuszi(has, hangulat);
    else if (figuraId === "hos") belso = rajzHos(has, hangulat);
    else belso = rajzLombik(has, hangulat);
    return `<svg viewBox="0 0 200 230" width="${meret}" height="${meret * 1.15}" class="figura-svg" role="img" aria-label="${FIGURAK[figuraId].nev}">
        ${defs}${aura}
        <g transform="translate(100 215) scale(${nagyit}) translate(-100 -215)">${belso}</g>
    </svg>`;
}

function rajzFa(has, h) {
    let s = "";
    if (has("ablak")) s += `<rect x="5" y="5" width="190" height="210" rx="10" fill="url(#egbolt)"/>
        <rect x="120" y="20" width="60" height="70" fill="#25385e" stroke="#8d6e63" stroke-width="5"/>
        <line x1="150" y1="20" x2="150" y2="90" stroke="#8d6e63" stroke-width="4"/><line x1="120" y1="55" x2="180" y2="55" stroke="#8d6e63" stroke-width="4"/>
        <circle cx="165" cy="35" r="6" fill="#fff9c4"/>`;
    if (has("ho")) {
        s += `<ellipse cx="100" cy="214" rx="90" ry="12" fill="#ecf4fb"/>`;
        for (let i = 0; i < 14; i++) {
            const x = 12 + (i * 37) % 180, d = (i % 5) * 0.7;
            s += `<circle cx="${x}" cy="0" r="${1.5 + (i % 3)}" fill="#fff" class="fig-ho" style="animation-delay:-${d}s"/>`;
        }
    } else s += `<ellipse cx="100" cy="214" rx="70" ry="8" fill="#000" opacity="0.12"/>`;
    const zold = h === 0 ? ["#7d8c3a", "#8a9a45", "#97a650"] : ["#1e8449", "#239b56", "#28b463"];
    s += `<rect x="90" y="180" width="20" height="30" fill="#795548"/>
        <rect x="74" y="200" width="52" height="16" rx="3" fill="#a1887f"/>
        <polygon points="100,40 45,120 155,120" fill="${zold[2]}"/>
        <polygon points="100,75 35,160 165,160" fill="${zold[1]}"/>
        <polygon points="100,110 25,195 175,195" fill="${zold[0]}"/>`;
    if (h === 0) s += `<g fill="#b59a3b"><circle cx="60" cy="205" r="2"/><circle cx="140" cy="208" r="2"/><circle cx="120" cy="210" r="1.5"/></g>`;
    if (has("angyal")) s += `<path d="M55 115 Q100 135 145 112 M45 155 Q100 178 155 150 M35 190 Q100 210 165 188" stroke="#e0e0e0" stroke-width="4" fill="none" opacity="0.8" stroke-dasharray="2 3"/>`;
    if (has("fuzer")) {
        s += `<path d="M62 100 Q100 118 138 98 M50 140 Q100 162 150 138 M40 178 Q100 200 160 176" stroke="#2e4a2e" stroke-width="1.5" fill="none"/>`;
        const p = [[70, 104], [88, 110], [106, 111], [124, 105], [60, 146], [80, 152], [100, 155], [120, 152], [140, 144], [50, 184], [72, 191], [94, 195], [116, 194], [138, 189], [154, 181]];
        const szin = ["#ffeb3b", "#ff5252", "#40c4ff", "#69f0ae"];
        p.forEach(([x, y], i) => s += `<circle cx="${x}" cy="${y}" r="3.2" fill="${szin[i % 4]}" class="fig-villog" style="animation-delay:${(i % 4) * 0.35}s"/>`);
    }
    if (has("gomb_piros")) [[85, 92], [120, 130], [70, 170], [140, 175], [100, 150]].forEach(([x, y]) =>
        s += `<circle cx="${x}" cy="${y}" r="7" fill="#e53935"/><circle cx="${x - 2}" cy="${y - 2}" r="2" fill="#fff" opacity="0.7"/><rect x="${x - 2}" y="${y - 10}" width="4" height="3" fill="#bdbdbd"/>`);
    if (has("gomb_arany")) [[112, 88], [78, 132], [130, 160], [95, 185], [58, 190]].forEach(([x, y]) =>
        s += `<circle cx="${x}" cy="${y}" r="6.5" fill="#fbc02d"/><circle cx="${x - 2}" cy="${y - 2}" r="2" fill="#fff" opacity="0.7"/><rect x="${x - 2}" y="${y - 9.5}" width="4" height="3" fill="#bdbdbd"/>`);
    if (has("szaloncukor")) [[102, 70], [62, 125], [146, 128], [118, 180], [80, 160]].forEach(([x, y], i) => {
        const c = ["#d81b60", "#43a047", "#1e88e5", "#8e24aa", "#fb8c00"][i];
        s += `<g transform="translate(${x} ${y}) rotate(${i % 2 ? 20 : -15})"><rect x="-6" y="-3" width="12" height="6" rx="1.5" fill="${c}"/>
            <path d="M-6 -3 L-10 -5 L-10 5 L-6 3 Z M6 -3 L10 -5 L10 5 L6 3 Z" fill="#fafafa"/></g>`;
    });
    if (has("mezeskalacs")) [[112, 112], [66, 185], [150, 160]].forEach(([x, y]) =>
        s += `<g transform="translate(${x} ${y})" fill="#b0702b"><circle cx="0" cy="-6" r="4"/><rect x="-4" y="-3" width="8" height="10" rx="3"/><rect x="-8" y="-2" width="16" height="3" rx="1.5"/>
            <rect x="-4" y="5" width="3" height="5" rx="1"/><rect x="1" y="5" width="3" height="5" rx="1"/><circle cx="-1.4" cy="-6.5" r="0.7" fill="#fff"/><circle cx="1.4" cy="-6.5" r="0.7" fill="#fff"/></g>`);
    if (has("csillag")) s += `<polygon points="100,18 106,33 122,34 110,44 114,60 100,51 86,60 90,44 78,34 94,33" fill="#ffd600" stroke="#f9a825" stroke-width="2" class="fig-pulzal"/>`;
    if (has("ajandek")) s += `<g><rect x="30" y="192" width="26" height="22" fill="#e53935"/><rect x="41" y="192" width="4" height="22" fill="#ffeb3b"/><rect x="30" y="200" width="26" height="4" fill="#ffeb3b"/>
        <rect x="140" y="196" width="32" height="18" fill="#1e88e5"/><rect x="154" y="196" width="4" height="18" fill="#fff"/><rect x="140" y="202" width="32" height="4" fill="#fff"/>
        <rect x="60" y="202" width="18" height="12" fill="#8e24aa"/><rect x="67" y="202" width="3" height="12" fill="#ffd54f"/></g>`;
    return s;
}

function rajzNyuszi(has, h) {
    let s = "";
    if (has("kucko")) s += `<g><rect x="8" y="110" width="80" height="100" fill="#a1887f"/><polygon points="0,115 48,70 96,115" fill="#6d4c41"/>
        <path d="M30 210 L30 160 Q48 140 66 160 L66 210 Z" fill="#4e342e"/></g>`;
    s += `<ellipse cx="105" cy="214" rx="70" ry="9" fill="#000" opacity="0.12"/>`;
    if (has("szena") || true) {} // a széna a fogyó tárgy, külön jelenik meg
    const bunda = has("bunda_feher") ? ["#fafafa", "#e0e0e0"] : has("bunda_fekete") ? ["#424242", "#616161"] : ["#c8a27a", "#b08a62"];
    const belsoFul = "#f8bbd0";
    // test
    s += `<g class="${h === 2 ? "fig-ugral" : ""}">
        <ellipse cx="115" cy="175" rx="48" ry="38" fill="${bunda[0]}"/>
        <circle cx="158" cy="178" r="10" fill="#fff"/>
        <ellipse cx="95" cy="205" rx="16" ry="8" fill="${bunda[1]}"/><ellipse cx="135" cy="207" rx="16" ry="8" fill="${bunda[1]}"/>
        <ellipse cx="78" cy="88" rx="10" ry="${h === 0 ? 22 : 30}" fill="${bunda[0]}" transform="rotate(${h === 0 ? -35 : -12} 78 115)"/>
        <ellipse cx="78" cy="90" rx="5" ry="${h === 0 ? 16 : 22}" fill="${belsoFul}" transform="rotate(${h === 0 ? -35 : -12} 78 115)"/>
        <ellipse cx="112" cy="88" rx="10" ry="${h === 0 ? 22 : 30}" fill="${bunda[0]}" transform="rotate(${h === 0 ? 35 : 12} 112 115)"/>
        <ellipse cx="112" cy="90" rx="5" ry="${h === 0 ? 16 : 22}" fill="${belsoFul}" transform="rotate(${h === 0 ? 35 : 12} 112 115)"/>
        <circle cx="95" cy="138" r="36" fill="${bunda[0]}"/>
        <ellipse cx="72" cy="150" rx="7" ry="5" fill="#f48fb1" opacity="0.5"/><ellipse cx="118" cy="150" rx="7" ry="5" fill="#f48fb1" opacity="0.5"/>`;
    // szem
    if (h === 0) s += `<path d="M76 134 Q82 130 88 134" stroke="#222" stroke-width="3" fill="none"/><path d="M102 134 Q108 130 114 134" stroke="#222" stroke-width="3" fill="none"/>`;
    else s += `<circle cx="82" cy="133" r="6" fill="#222"/><circle cx="108" cy="133" r="6" fill="#222"/><circle cx="84" cy="131" r="2" fill="#fff"/><circle cx="110" cy="131" r="2" fill="#fff"/>`;
    s += `<path d="M91 146 L99 146 L95 151 Z" fill="#ec407a"/>
        <path d="${h === 0 ? "M89 160 Q95 155 101 160" : "M89 155 Q95 162 101 155"}" stroke="#5d4037" stroke-width="2" fill="none"/>
        <g stroke="#795548" stroke-width="1"><line x1="70" y1="148" x2="52" y2="144"/><line x1="70" y1="152" x2="52" y2="154"/><line x1="120" y1="148" x2="138" y2="144"/><line x1="120" y1="152" x2="138" y2="154"/></g>`;
    if (has("sal")) s += `<path d="M64 166 Q95 182 126 166 L126 176 Q95 192 64 176 Z" fill="#e53935"/><path d="M75 172 L75 182 M90 176 L90 186 M105 176 L105 186 M118 172 L118 181" stroke="#fff" stroke-width="4"/>
        <rect x="108" y="176" width="12" height="26" fill="#e53935"/><rect x="108" y="184" width="12" height="4" fill="#fff"/>`;
    if (has("csokor") && !has("sal")) s += `<path d="M95 172 L80 164 L80 180 Z M95 172 L110 164 L110 180 Z" fill="#7b1fa2"/><circle cx="95" cy="172" r="4" fill="#9c27b0"/>`;
    if (has("szemuveg")) s += `<g><rect x="72" y="126" width="20" height="13" rx="4" fill="#212121"/><rect x="98" y="126" width="20" height="13" rx="4" fill="#212121"/><line x1="92" y1="130" x2="98" y2="130" stroke="#212121" stroke-width="3"/>
        <line x1="75" y1="129" x2="80" y2="129" stroke="#fff" stroke-width="1.5" opacity="0.6"/></g>`;
    if (has("fejhallgato")) s += `<path d="M58 140 Q58 92 95 92 Q132 92 132 140" stroke="#37474f" stroke-width="6" fill="none"/><rect x="50" y="128" width="14" height="24" rx="6" fill="#00acc1"/><rect x="126" y="128" width="14" height="24" rx="6" fill="#00acc1"/>`;
    if (has("sapka")) s += `<path d="M62 112 Q90 70 128 102 L150 90 L136 116 Z" fill="#d32f2f"/><rect x="58" y="106" width="74" height="12" rx="6" fill="#fff"/><circle cx="150" cy="90" r="7" fill="#fff"/>`;
    s += `</g>`;
    if (has("labda")) s += `<circle cx="172" cy="200" r="13" fill="#ffca28"/><path d="M159 200 L185 200 M172 187 Q178 200 172 213" stroke="#e65100" stroke-width="2" fill="none"/>`;
    if (has("repa")) s += `<g transform="translate(40 196) rotate(-25)"><path d="M0 0 L30 -6 L30 6 Z" fill="#fb8c00"/><path d="M30 -2 L40 -10 M30 0 L42 0 M30 2 L40 9" stroke="#43a047" stroke-width="3"/></g>`;
    if (h === 2) s += `<path d="M150 110 c-6 -8 -16 0 -8 8 l8 8 l8 -8 c8 -8 -2 -16 -8 -8z" fill="#ec407a" class="fig-pulzal"/>`;
    return s;
}

function rajzHos(has, h) {
    let s = `<ellipse cx="100" cy="214" rx="55" ry="8" fill="#000" opacity="0.12"/>`;
    const ruha = has("ruha_piros") ? "#e53935" : has("ruha_zold") ? "#43a047" : has("ruha_lila") ? "#8e24aa" : "#1e88e5";
    if (has("raketa")) s += `<rect x="70" y="112" width="18" height="50" rx="6" fill="#90a4ae"/><rect x="112" y="112" width="18" height="50" rx="6" fill="#90a4ae"/>
        <path d="M72 162 L79 186 L86 162 Z M114 162 L121 186 L128 162 Z" fill="#ff9800" class="fig-lang"/>`;
    if (has("kopeny")) s += `<path d="M76 108 L124 108 L140 196 Q100 206 60 196 Z" fill="#c62828"/>`;
    // lábak
    const csizma = has("csizma") ? "#5d4037" : "#37474f";
    s += `<g class="${h === 2 ? "fig-ugral" : ""}">
        <rect x="84" y="170" width="13" height="36" rx="5" fill="#455a64"/><rect x="103" y="170" width="13" height="36" rx="5" fill="#455a64"/>
        <rect x="80" y="${has("csizma") ? 192 : 200}" width="19" height="${has("csizma") ? 18 : 10}" rx="4" fill="${csizma}"/><rect x="101" y="${has("csizma") ? 192 : 200}" width="19" height="${has("csizma") ? 18 : 10}" rx="4" fill="${csizma}"/>
        <rect x="76" y="106" width="48" height="70" rx="14" fill="${ruha}"/>
        <rect x="76" y="150" width="48" height="7" fill="#263238"/><rect x="95" y="149" width="10" height="9" rx="2" fill="#ffca28"/>`;
    // karok
    const karSzog = h === 0 ? 15 : -10;
    s += `<rect x="58" y="110" width="14" height="46" rx="7" fill="${ruha}" transform="rotate(${karSzog} 65 112)"/>
        <rect x="128" y="110" width="14" height="46" rx="7" fill="${ruha}" transform="rotate(${-karSzog} 135 112)"/>`;
    // fej
    s += `<circle cx="100" cy="82" r="28" fill="#ffcc80"/>
        <path d="M72 78 Q74 50 100 52 Q128 52 128 78 Q118 66 100 68 Q84 66 72 78 Z" fill="#5d4037"/>`;
    if (h === 0) s += `<path d="M86 84 Q90 81 94 84 M106 84 Q110 81 114 84" stroke="#222" stroke-width="3" fill="none"/><path d="M93 98 Q100 94 107 98" stroke="#6d4c41" stroke-width="2.5" fill="none"/>`;
    else s += `<circle cx="90" cy="84" r="4" fill="#222"/><circle cx="110" cy="84" r="4" fill="#222"/><circle cx="91" cy="83" r="1.3" fill="#fff"/><circle cx="111" cy="83" r="1.3" fill="#fff"/>
        <path d="M92 95 Q100 ${h === 2 ? 104 : 100} 108 95" stroke="#6d4c41" stroke-width="2.5" fill="none"/>`;
    if (has("sisak")) s += `<path d="M70 80 Q70 46 100 46 Q130 46 130 80 L122 80 Q122 60 100 60 Q78 60 78 80 Z" fill="#b0bec5"/><rect x="96" y="40" width="8" height="14" rx="3" fill="#ef5350"/>`;
    if (has("korona")) s += `<polygon points="78,58 84,36 92,50 100,32 108,50 116,36 122,58" fill="#ffd600" stroke="#f9a825" stroke-width="2"/><circle cx="100" cy="46" r="3" fill="#e91e63"/>`;
    if (has("pajzs")) s += `<path d="M138 128 L164 122 L164 150 Q160 172 151 178 Q140 170 138 150 Z" fill="#fbc02d" stroke="#f57f17" stroke-width="3"/><path d="M151 132 L151 168 M141 148 L161 146" stroke="#f57f17" stroke-width="3"/>`;
    if (has("palca")) s += `<line x1="48" y1="168" x2="40" y2="104" stroke="#6d4c41" stroke-width="5" stroke-linecap="round"/><circle cx="39" cy="98" r="9" fill="#80deea" class="fig-pulzal"/><circle cx="39" cy="98" r="4" fill="#fff"/>`;
    s += `</g>`;
    if (has("dron")) s += `<g class="fig-lebeg"><rect x="148" y="40" width="30" height="10" rx="4" fill="#546e7a"/><line x1="146" y1="38" x2="156" y2="38" stroke="#90a4ae" stroke-width="3"/><line x1="170" y1="38" x2="180" y2="38" stroke="#90a4ae" stroke-width="3"/><circle cx="163" cy="45" r="2.5" fill="#76ff03"/></g>`;
    return s;
}

function rajzLombik(has, h) {
    let s = "";
    if (has("poszter")) {
        s += `<g opacity="0.9"><rect x="8" y="10" width="184" height="62" rx="4" fill="#eceff1" stroke="#90a4ae"/>`;
        const elemek = ["H", "", "", "", "", "", "", "He", "Li", "Be", "B", "C", "N", "O", "F", "Ne", "Na", "Mg", "Al", "Si", "P", "S", "Cl", "Ar"];
        const sz = ["#ffcc80", "#ffab91", "#c5e1a5", "#81d4fa"];
        elemek.forEach((e, i) => {
            if (!e) return;
            const x = 14 + (i % 8) * 22, y = 14 + Math.floor(i / 8) * 19;
            s += `<rect x="${x}" y="${y}" width="20" height="17" fill="${sz[(i % 8) < 2 ? 0 : (i % 8) < 4 ? 1 : (i % 8) < 7 ? 2 : 3]}"/><text x="${x + 10}" y="${y + 12.5}" font-size="9" text-anchor="middle" font-family="Segoe UI, sans-serif" fill="#263238">${e}</text>`;
        });
        s += `</g>`;
    }
    s += `<ellipse cx="100" cy="214" rx="62" ry="8" fill="#000" opacity="0.12"/>`;
    if (has("ego")) s += `<rect x="86" y="196" width="28" height="16" rx="3" fill="#cfd8dc" stroke="#78909c"/><rect x="97" y="190" width="6" height="7" fill="#78909c"/>
        <path d="M100 190 Q92 178 100 166 Q108 178 100 190 Z" fill="#42a5f5" class="fig-lang"/><rect x="60" y="186" width="80" height="4" fill="#9e9e9e"/>`;
    const alj = has("ego") ? 184 : 205;
    const szin = has("fenolftalein") ? "#ff4fa3" : has("lakmusz_piros") ? "#e53935" : has("lakmusz_kek") ? "#1e88e5"
        : has("kaposzta") ? "#8e44ad" : has("brom") ? "#2e9d5c" : "#b3e5fc";
    // folyadékszint a hangulattól függ (párolgás)
    const szint = h === 2 ? 0.75 : h === 1 ? 0.55 : 0.22;
    const tetej = 70, magassag = alj - tetej;
    const folyY = alj - magassag * szint;
    // lombik alakja: nyak 88-112, váll 88 körül, alj széles
    const lombikUt = `M88 ${tetej} L88 112 L42 ${alj - 6} Q40 ${alj} 48 ${alj} L152 ${alj} Q160 ${alj} 158 ${alj - 6} L112 112 L112 ${tetej} Z`;
    s += `<defs><clipPath id="lombikvag"><path d="${lombikUt}"/></clipPath></defs>
        <g class="${h === 2 ? "fig-ugral" : ""}">
        <path d="${lombikUt}" fill="#e3f2fd" opacity="0.55"/>
        <g clip-path="url(#lombikvag)"><rect x="30" y="${folyY}" width="140" height="${alj - folyY + 5}" fill="${szin}" opacity="0.85"/>
        <path d="M30 ${folyY} Q65 ${folyY - 5} 100 ${folyY} T170 ${folyY}" fill="${szin}" class="fig-hullam"/></g>`;
    if (has("buborek")) for (let i = 0; i < 7; i++) s += `<circle cx="${60 + i * 13}" cy="${alj - 8}" r="${2 + i % 3}" fill="#fff" opacity="0.8" class="fig-buborek" style="animation-delay:-${i * 0.45}s"/>`;
    s += `<path d="${lombikUt}" fill="none" stroke="#5c7f99" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="83" y="${tetej - 6}" width="34" height="8" rx="3" fill="#cfe8f7" stroke="#5c7f99" stroke-width="3"/>
        <line x1="58" y1="${alj - 30}" x2="68" y2="${alj - 30}" stroke="#5c7f99" stroke-width="2"/><line x1="64" y1="${alj - 50}" x2="72" y2="${alj - 50}" stroke="#5c7f99" stroke-width="2"/>`;
    if (has("dugo")) s += `<path d="M86 ${tetej - 6} L114 ${tetej - 6} L111 ${tetej - 26} L89 ${tetej - 26} Z" fill="#c8a165" stroke="#8d6e3f" stroke-width="2"/>`;
    // arc a lombik vállán
    const ay = 145;
    if (h === 0) s += `<path d="M80 ${ay} Q86 ${ay - 4} 92 ${ay} M108 ${ay} Q114 ${ay - 4} 120 ${ay}" stroke="#263238" stroke-width="3" fill="none"/><path d="M92 ${ay + 18} Q100 ${ay + 13} 108 ${ay + 18}" stroke="#263238" stroke-width="2.5" fill="none"/>`;
    else s += `<circle cx="86" cy="${ay}" r="6" fill="#fff"/><circle cx="114" cy="${ay}" r="6" fill="#fff"/><circle cx="87" cy="${ay + 1}" r="3.4" fill="#263238"/><circle cx="115" cy="${ay + 1}" r="3.4" fill="#263238"/>
        <path d="M90 ${ay + 14} Q100 ${ay + (h === 2 ? 24 : 19)} 110 ${ay + 14}" stroke="#263238" stroke-width="2.5" fill="none"/>`;
    if (has("szemuveg")) s += `<g><rect x="74" y="${ay - 9}" width="52" height="18" rx="8" fill="#b2ebf2" opacity="0.55" stroke="#00838f" stroke-width="3"/><line x1="44" y1="${ay}" x2="74" y2="${ay - 2}" stroke="#00838f" stroke-width="3"/><line x1="126" y1="${ay - 2}" x2="156" y2="${ay}" stroke="#00838f" stroke-width="3"/></g>`;
    s += `</g>`;
    if (has("kristaly")) s += `<g><polygon points="22,212 28,188 36,212" fill="#29b6f6" stroke="#0277bd"/><polygon points="32,212 40,196 46,212" fill="#4fc3f7" stroke="#0277bd"/>
        <polygon points="164,212 172,184 180,212" fill="#29b6f6" stroke="#0277bd"/><polygon points="176,212 182,198 188,212" fill="#81d4fa" stroke="#0277bd"/></g>`;
    return s;
}
