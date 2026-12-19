// =====================================================================
//  MAGYAR FELVÉTELI GYAKORLÓ – FELVÉTELI TÉMAKÖRÖK (2. csomag)
//  A magyar_feladatok.js után kell betölteni (annak segédfüggvényeit használja).
//  Új rövidítések:
//    BEIR(kerdes, szoveg, megoldasok)  – gépelős kitöltés; [[0]], [[1]]... helyére írnak; megoldás lehet tömb is (több elfogadott)
//    JELOL(kerdes, szoveg, magyarazat) – kattintós: a szövegben {{így}} jelölt részeket kell megtalálni
// =====================================================================

const BEIR = (kerdes, szoveg, resek, magyarazat = "", extra = {}) => ({ tipus: "beir", kerdes, szoveg, resek: resek.map(h => ({ helyes: Array.isArray(h) ? h : [h] })), magyarazat, ...extra });
const ft = x => x.toLocaleString("hu-HU") + " Ft";
const JELOL = (kerdes, szoveg, magyarazat = "", extra = {}) => ({ tipus: "jelol", kerdes, szoveg, magyarazat, ...extra });

// =====================================================================
//  5. NEM FOLYTONOS SZÖVEGEK (plakát, hirdetés, menetrend, táblázat, hír, reklám)
// =====================================================================
const PLAKAT_KORUS = {
    id: "plakat-korus", cim: "Plakát",
    html: `<div class="plakat"><h4>🎶 Téli Kórustalálkozó 🎶</h4>
        <p><b>2027. január 9., szombat, 16 óra</b><br>Városi Művelődési Ház, nagyterem</p>
        <p>Fellép négy iskola gyermek- és ifjúsági kórusa</p>
        <p>Belépő: felnőtt 1500 Ft · diák 800 Ft · 6 év alatt ingyenes</p>
        <p>Jegyek csak a helyszínen kaphatók, a kapunyitástól (15 órától).</p></div>`
};
const HIRDETES_BICIKLI = {
    id: "hirdetes", cim: "Apróhirdetés",
    html: `<div class="plakat" style="text-align:left"><b>ELADÓ</b> megkímélt állapotú, 26-os gyerekkerékpár, új gumikkal. Ár: 18 000 Ft (alkuképes). Személyes átvétel a XI. kerületben. Érdeklődni hétköznap 17 óra után vagy hétvégén egész nap lehet a megadott telefonszámon.</div>`
};
const HIRDETMENY = {
    id: "hirdetmeny", cim: "Hirdetmény a faliújságon",
    html: `<div class="plakat" style="text-align:left"><b>FIGYELEM, 7–8. ÉVFOLYAM!</b><br>A téli szünet előtti utolsó tanítási napon (december 19.) az órák 35 percesek, a tanítás 11:50-kor ér véget. Ebéd 12 órától. A délutáni szakkörök elmaradnak, kivéve a kórust, amely a szokott időben próbál. Az iskolabusz ezen a napon 12:30-kor indul.</div>`
};
function menetrend() {
    const indul = [];
    let t = 6 * 60 + veletlen(30, 50);
    while (indul.length < 6) { indul.push(t); t += valassz([15, 20, 20, 25, 30]); }
    const ut = valassz([18, 22, 25, 27]);
    const csakMunkanap = mintaVesz([1, 2, 3, 4], 2);
    const ido = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
    const tabla = `<table class="adat-tabla"><tr><th>Indul (Iskola utca)</th><th>Érkezik (Városközpont)</th><th>Megjegyzés</th></tr>${indul.map((m, i) => `<tr><td>${ido(m)}</td><td>${ido(m + ut)}</td><td>${csakMunkanap.includes(i) ? "csak munkanapokon" : "naponta"}</td></tr>`).join("")}</table>`;
    const blokk = { id: "menetrend-" + indul.join(""), cim: "A 12-es busz menetrendje", html: tabla };
    // kérdés 1: legkésőbbi busz, amivel adott időre beér (hétköznap)
    const hatar = indul[3] + ut + veletlen(2, 8);
    const jo1 = indul.filter(m => m + ut <= hatar).pop();
    // kérdés 2: szombaton (csak a "naponta" járatok)
    const hetvege = indul.filter((_, i) => !csakMunkanap.includes(i));
    const szombatIndulas = indul[0] + 1;
    const elsoSzombat = hetvege.find(m => m >= szombatIndulas);
    return [
        V(`Hétköznap legkésőbb melyik busszal kell elindulnod, ha ${ido(hatar)}-ra a Városközpontban kell lenned?`, [ido(jo1), ...indul.filter(m => m !== jo1).slice(0, 3).map(ido)],
            `Az <b>érkezési</b> oszlopot kell nézni! A ${ido(jo1)}-es busz ${ido(jo1 + ut)}-kor ér be, ez még belefér. A következő már későn érkezne.`, { szovegBlokk: blokk }),
        V(`Szombaton ${ido(szombatIndulas)}-kor érsz ki a megállóba. Melyik busszal mehetsz el leghamarabb?`, elsoSzombat ? [ido(elsoSzombat), ...indul.filter(m => m !== elsoSzombat && m >= szombatIndulas).slice(0, 2).map(ido), "Szombaton nem jár busz."] : ["Szombaton nem jár busz.", ...indul.slice(1, 4).map(ido)],
            "Szombat nem munkanap, ezért a „csak munkanapokon” jelölésű járatok nem közlekednek. A megjegyzés oszlopot sokan átugorják – pedig ott van a lényeg!", { szovegBlokk: blokk }),
        N("Mennyi ideig tart az út az Iskola utcától a Városközpontig?", [["", ut, "perc"]], `Bármelyik sorból kiszámolható: érkezés − indulás = ${ut} perc.`, { szovegBlokk: blokk })
    ];
}
function uszoda() {
    const felnott = valassz([2200, 2400, 2600]), diak = felnott - valassz([800, 1000]), csal = felnott * 2 + diak * 2 - valassz([800, 1000, 1200]);
    const blokk = {
        id: "uszoda-" + felnott + diak, cim: "Az uszoda jegyárai",
        html: `<table class="adat-tabla"><tr><th>Jegytípus</th><th>Ár</th></tr><tr><td>Felnőtt</td><td>${ft(felnott)}</td></tr><tr><td>Diák (diákigazolvánnyal)</td><td>${ft(diak)}</td></tr><tr><td>Családi jegy (2 felnőtt + 2 gyerek)</td><td>${ft(csal)}</td></tr><tr><td>3 éves kor alatt</td><td>ingyenes</td></tr></table>
        <p class="halvany">Nyitva: hétfőtől péntekig 6–21 óráig, szombaton és vasárnap 8–20 óráig. Hétfőn 6–12 óra között karbantartás miatt csak a tanmedence használható.</p>`
    };
    const kulon = felnott * 2 + diak * 2;
    return [
        L("Olvasd le az adatokat!", "Egy diákjegy ára: [[0]]. Szombaton ekkor nyit az uszoda: [[1]]. Hétfő reggel 8-kor használható: [[2]].",
            [[ft(diak), ft(felnott), ft(csal)], ["8 órakor", "6 órakor", "9 órakor"], ["csak a tanmedence", "minden medence", "egyik medence sem"]], "", { szovegBlokk: blokk }),
        N("Egy család (két felnőtt és két diák) hány forintot spórol, ha családi jegyet vesz ahelyett, hogy négy külön jegyet venne?", [["", kulon - csal, "Ft"]],
            `Külön jegyekkel: 2 · ${felnott} + 2 · ${diak} = ${kulon} Ft. Családi jegy: ${csal} Ft. A különbség ${kulon - csal} Ft.`, { szovegBlokk: blokk })
    ];
}
const HIR = {
    id: "hir-hidrogen", cim: "Hír a helyi újságban",
    html: `<p><b>Kémiai kísérletekkel nyertek a nyolcadikosok</b></p>
        <p>A Kodály Zoltán Általános Iskola 8. osztályos csapata nyerte meg a december 12-én, Kecskeméten megrendezett megyei kémiaversenyt. A háromfős csapat a döntőben egy saját tervezésű kísérletet mutatott be, amelyben házi alapanyagokból készített indikátorral mutatták ki az ételek savasságát. A zsűri szerint a csapat nemcsak látványos, hanem pontosan megtervezett kísérletet vitt színpadra. Szerintem ez volt az év legjobb iskolai híre! A csapat tagjai a díjként kapott laboreszközöket az iskolának ajánlották fel.</p>`
};
const REKLAM = {
    id: "reklam", cim: "Reklám",
    html: `<div class="plakat"><h4>🍫 CSOKIMANIA – a világ legfinomabb csokoládéja!</h4><p>70% kakaótartalom · 100 g · most 20% kedvezménnyel, 960 Ft helyett 768 Ft!</p><p><i>„Aki egyszer megkóstolta, soha többé nem kér mást!”</i></p><p>Az akció január 31-ig vagy a készlet erejéig tart.</p></div>`
};
const NEMFOLYT = {
    1: [
        [
            L("Olvasd el a plakátot, és töltsd ki!", "Időpont: [[0]]. Helyszín: [[1]]. Egy 14 éves diák belépője: [[2]]. Jegyet ettől lehet venni: [[3]].",
                [["január 9., szombat, 16 óra", "január 9., szombat, 15 óra", "január 16., szombat, 16 óra"], ["Városi Művelődési Ház", "az iskola díszterme", "a templom"], ["800 Ft", "1500 Ft", "ingyenes"], ["15 órától, a helyszínen", "16 órától, a helyszínen", "előre, az iskolában"]],
                "A plakát a lényeget rövid, tömör formában közli. Figyelj: a jegyárusítás (15 óra) és a kezdés (16 óra) nem ugyanaz!", { szovegBlokk: PLAKAT_KORUS }),
            N("Mennyit fizet összesen egy család: két felnőtt, egy 13 éves és egy 4 éves gyerek?", [["", 3800, "Ft"]], "2 · 1500 + 800 = 3800 Ft. A 4 éves gyerek ingyen jöhet, mert 6 év alatti.", { szovegBlokk: PLAKAT_KORUS })
        ],
        [
            V("Mit jelent az „alkuképes” szó a hirdetésben?", ["Lehet egyezkedni az árról.", "Az ár nem változhat.", "Ajándékba adják.", "Csak részletre lehet megvenni."], "Alkudni = egyezkedni az árról. Ha az ár „alkuképes”, az eladó elfogadhat kevesebbet is.", { szovegBlokk: HIRDETES_BICIKLI }),
            T("Mikor lehet telefonálni az eladónak? Jelöld be mindet!", ["szerdán 18 órakor", "vasárnap 10 órakor", "kedden 14 órakor", "pénteken 9 órakor"], [0, 1], "Hétköznap csak 17 óra után, hétvégén egész nap. A kedd 14 óra és a péntek 9 óra hétköznapi, de 17 óra előtti időpont.", { szovegBlokk: HIRDETES_BICIKLI })
        ],
        [
            L("Olvasd el a hirdetményt!", "December 19-én ekkor ér véget a tanítás: [[0]]. Egy óra hossza: [[1]]. A kórus aznap: [[2]]. Az iskolabusz indulása: [[3]].",
                [["11:50", "12:00", "12:30"], ["35 perc", "45 perc", "30 perc"], ["a szokott időben próbál", "elmarad", "délelőtt próbál"], ["12:30", "11:50", "a szokott időben"]],
                "A „kivéve” szó jelzi, hogy a kórusra nem vonatkozik az elmaradás. A hirdetményekben ugyanúgy kell figyelni a kivételekre, mint a feladatok utasításaiban!", { szovegBlokk: HIRDETMENY })
        ],
        V("Melyik szöveg <b>hirdetés</b>?", ["„Eladó egy jó állapotú gitár, 25 000 Ft-ért.”", "„Tegnap a megyei versenyen iskolánk csapata első helyezést ért el.”", "„Szerintem a téli szünet túl rövid.”", "„A kísérlethez szükséged lesz egy kémcsőre.”"],
            "A hirdetés célja, hogy valamit eladjon, keressen vagy közöljön (pl. eladó, kiadó, keresünk). A második egy hír, a harmadik vélemény, a negyedik útmutató.")
    ],
    2: [menetrend, menetrend, uszoda,
        T("Melyik adat szerepel a menetrendben, és melyik nem? Jelöld be azokat, amelyek <b>kiolvashatók</b> egy szokásos buszmenetrendből!", ["az indulási idő", "az érkezési idő", "hogy hétvégén is jár-e", "hogy mennyibe kerül a jegy", "hogy hányan utaznak a buszon"], [0, 1, 2],
            "A menetrend az időpontokat és a közlekedési napokat tartalmazza. A jegyárat és az utasok számát nem – erre a kérdésre a helyes válasz ilyenkor: „nem derül ki”.")
    ],
    3: [
        [
            L("Keresd meg a hírben a legfontosabb adatokat!", "Ki? [[0]] Mit csinált? [[1]] Hol? [[2]] Mikor? [[3]]",
                [["a Kodály iskola 8. osztályos csapata", "a zsűri", "a megyei kémiaverseny szervezői"], ["megnyerte a megyei kémiaversenyt", "laboreszközöket vásárolt", "indikátort talált fel"], ["Kecskeméten", "az iskolában", "Budapesten"], ["december 12-én", "december 19-én", "a tanév végén"]],
                "A jó hír első mondata (bevezetője) válaszol a legfontosabb kérdésekre: <b>ki, mit, hol, mikor</b> – a részletek csak utána jönnek.", { szovegBlokk: HIR }),
            V("Melyik mondat <b>nem</b> illik egy tárgyilagos hírbe?", ["Szerintem ez volt az év legjobb iskolai híre!", "A háromfős csapat a döntőben egy saját tervezésű kísérletet mutatott be.", "A csapat tagjai a díjként kapott laboreszközöket az iskolának ajánlották fel.", "A zsűri szerint a csapat pontosan megtervezett kísérletet vitt színpadra."],
                "A hír tényeket közöl. A „szerintem” kezdetű mondat az újságíró saját véleménye – az a véleménycikkbe való. (A zsűri véleményét viszont idézheti a hír, mert az is tény, hogy a zsűri ezt mondta.)", { szovegBlokk: HIR })
        ],
        [
            T("Melyik állítás <b>ellenőrizhető tény</b> a reklámban? Jelöld be mindet!", ["A csokoládé 70% kakaót tartalmaz.", "Az akciós ár 768 Ft.", "Ez a világ legfinomabb csokoládéja.", "Aki megkóstolta, soha többé nem kér mást."], [0, 1],
                "A kakaótartalom és az ár ellenőrizhető. A „világ legfinomabb” és a „soha többé nem kér mást” túlzás, ízlés kérdése – a reklámok gyakran használnak ilyen <b>túlzásokat</b>.", { szovegBlokk: REKLAM }),
            V("Mi a reklám elsődleges célja?", ["Rávenni az olvasót, hogy megvegye a csokoládét.", "Tájékoztatni a kakaótermesztésről.", "Elmesélni egy történetet.", "Figyelmeztetni a cukor veszélyeire."], "A reklám célja a <b>meggyőzés</b>, a termék eladása. Ezért kell kritikusan olvasni.", { szovegBlokk: REKLAM }),
            N("Hány százalékos a kedvezmény, ha 960 Ft helyett 768 Ft-ot kell fizetni? Ellenőrizd a reklám állítását!", [["", 20, "%"]], "960 − 768 = 192 Ft, 192 : 960 = 0,2 = 20%. A reklám ebben az állításban igazat mond.", { szovegBlokk: REKLAM })
        ],
        V("Melyik a <b>hír</b> és a <b>vélemény</b> közötti legfontosabb különbség?", ["A hír tényeket közöl, a vélemény a szerző saját értékelését.", "A hír mindig rövidebb.", "A vélemény mindig igaz, a hír nem.", "A hírben nincs cím."], "A tény ellenőrizhető, a vélemény egy ember értékítélete. A jó olvasó mindig megkérdezi: ez tény vagy vélemény?")
    ]
};

// =====================================================================
//  6. HELYESÍRÁS
// =====================================================================
const JLY = [["gó_a", "ly"], ["sa_t", "j"], ["fo_ó", "ly"], ["pá_a", "ly"], ["va_", "j"], ["kirá_", "ly"], ["he_es", "ly"], ["to_ás", "j"], ["só_om", "ly"], ["go_ó", "ly"], ["bago_", "ly"], ["_uk", "ly"], ["a_tó", "j"], ["fá_", "j"], ["ma_om", "j"], ["gu_ás", "ly"], ["o_an", "ly"], ["mé_", "ly"], ["tava_", "ly"], ["papagá_", "j"], ["hé_a (madár)", "j"], ["dí_", "j"], ["a_ándék", "j"], ["kara_", "j"], ["moso_", "ly"], ["ú_ság", "j"], ["szeszé_", "ly"], ["fo_ik", "ly"]];
const HOSSZU = [["t_kör", "ü", "ű"], ["f_ (a réten)", "ű", "ü"], ["t_z", "ű", "ü"], ["b_r", "ő", "ö"], ["_röm", "ö", "ő"], ["h_d", "í", "i"], ["k_t", "ú", "u"], ["sz_v", "í", "i"], ["_t (az utca)", "ú", "u"], ["k_r (alakzat)", "ö", "ő"], ["h_t_", "ű", "ü"], ["cs_r", "ő", "ö"], ["_rás", "í", "i"], ["_nnep", "ü", "ű"], ["t_zoltó", "ű", "ü"], ["sz_lő", "ü", "ű"], ["ny_l", "ú", "u"], ["b_tor", "ú", "u"], ["f_ggöny", "ü", "ű"], ["k_nyv", "ö", "ő"]];
function betupotlas(lista, db, opciok) {
    const v = mintaVesz(lista, db);
    return BEIR("Írd be a hiányzó betű(ke)t!", v.map((w, i) => `${w[0].replace("_", `[[${i}]]`)}`).join(" &nbsp;·&nbsp; "), v.map(w => w[1]),
        "A helyes szavak: " + v.map(w => w[0].replace(/_/g, w[1]).replace(/ \(.*\)/, "")).join(", ") + ". " + (opciok || ""), { kisNagy: false });
}
function hosszuPotlas() {
    const v = mintaVesz(HOSSZU, 6);
    let szoveg = "", resek = [];
    v.forEach((w, i) => {
        let s = w[0], k = 0;
        s = s.replace(/_/g, () => { const idx = resek.length; resek.push(k === 0 ? w[1] : (w[0] === "h_t_" ? "ő" : w[1])); k++; return `[[${idx}]]`; });
        szoveg += (i ? " &nbsp;·&nbsp; " : "") + s;
    });
    return BEIR("Írd be a hiányzó magánhangzót (rövid vagy hosszú)!", szoveg, resek,
        "Helyesen: " + v.map(w => (w[0] === "h_t_" ? "hűtő" : w[0].replace(/_/g, w[1])).replace(/ \(.*\)/, "")).join(", ") + ". Ha bizonytalan vagy, mondd ki hangosan, és figyeld, mennyi ideig tart a hang!", { kisNagy: false });
}
const HELYESIRAS = {
    1: [
        () => betupotlas(JLY, 6, "A j és az ly ma ugyanúgy hangzik, ezért a helyes írásmódot meg kell tanulni (hagyomány elve). Ha bizonytalan vagy, gondolj egy rokon szóra: hely → helyes, folyó → folyik."),
        () => betupotlas(JLY, 6),
        hosszuPotlas, hosszuPotlas,
        V("Melyik mondat helyes?", ["Hol lesz a karácsonyi koncert?", "hol lesz a karácsonyi koncert?", "Hol lesz a karácsonyi koncert.", "Hol lesz a Karácsonyi koncert?"], "A mondatot nagybetűvel kezdjük, a kérdő mondat végére kérdőjel kerül. A karácsonyi kisbetűs, mert nem tulajdonnév."),
        V("Melyik mondat helyes?", ["Bárcsak itt lenne már a nyár!", "Bárcsak itt lenne már a nyár?", "bárcsak itt lenne már a nyár!", "Bárcsak itt lenne már a Nyár!"], "Ez óhajtó mondat, a végére felkiáltójel kerül. Az évszakok neve kisbetűs.")
    ],
    2: [
        BEIR("Írd le helyesen a szavakat! (Figyelj: másképp ejtjük, mint ahogy írjuk!)", "lát + ja → [[0]] &nbsp;·&nbsp; ad + ja → [[1]] &nbsp;·&nbsp; hall + ja → [[2]] &nbsp;·&nbsp; tanít + ja → [[3]]", ["látja", "adja", "hallja", "tanítja"],
            "Kiejtve „láttya”, „aggya”, „hajja”, „tanítya” – de írásban megtartjuk a szó eredeti elemeit (<b>szóelemzés elve</b>): lát + ja = látja.", { kisNagy: false }),
        BEIR("Írd le a felszólító módú alakot! (Pl. ír + j → írj)", "fut + j → [[0]] &nbsp;·&nbsp; olvas + j → [[1]] &nbsp;·&nbsp; néz + j → [[2]] &nbsp;·&nbsp; mos + j → [[3]]", ["fuss", "olvass", "nézz", "moss"],
            "A t, s, sz, z végű igéknél a j hasonul: fut → fuss, olvas → olvass, néz → nézz, mos → moss. Ezt a változást <b>jelöljük</b> az írásban is.", { kisNagy: false }),
        BEIR("Írd le helyesen a szavakat! (Mi a szó töve?)", "egész + ség → [[0]] &nbsp;·&nbsp; szabad + ság → [[1]] &nbsp;·&nbsp; barát + ság → [[2]] &nbsp;·&nbsp; mond + ja → [[3]]", ["egészség", "szabadság", "barátság", "mondja"],
            "Kiejtve „eggésség”, „szabaccság”, „baráccság” – írásban a szótő és a toldalék is megmarad.", { kisNagy: false }),
        T("Melyik van helyesen írva? Jelöld be mindet!", ["Kossuth Lajos utca", "a balatoni nyaralás", "Duna-part", "magyarország", "a Magyar nyelv", "budapesti"], [0, 1, 2, 5],
            "A közterület neve: <i>Kossuth Lajos utca</i> (az „utca” kisbetűs). A tulajdonnévből képzett melléknév kisbetűs: balatoni, budapesti, magyar. Országnév nagybetűs: Magyarország. A Duna-part kötőjeles."),
        V("Melyik a helyes keltezés?", ["2026. december 18.", "2026 december 18.", "2026. December 18.", "2026. december 18"], "Az évszám után pont, a hónap neve kisbetűs, a nap után is pont áll."),
        () => betupotlas(JLY, 8)
    ],
    3: [
        L("Egybe vagy külön? Válaszd ki a helyes írásmódot!", "[[0]] &nbsp;·&nbsp; [[1]] &nbsp;·&nbsp; [[2]] &nbsp;·&nbsp; [[3]] &nbsp;·&nbsp; [[4]]",
            [["hóember", "hó ember"], ["házi feladat", "házifeladat"], ["iskolatáska", "iskola táska"], ["osztályfőnök", "osztály főnök"], ["jégkrém", "jég krém"]],
            "Ha két szó együtt <b>új jelentést</b> kap (hóember, iskolatáska), egybeírjuk. A „házi feladat” különírandó, mert itt a „házi” egyszerűen jelző (otthoni feladat)."),
        V("Mi a különbség a két kifejezés között: <b>magyartanár</b> és <b>magyar tanár</b>?", ["A magyartanár magyart tanít; a magyar tanár magyar nemzetiségű tanár.", "Nincs különbség, mindkettő helyes ugyanarra.", "A magyar tanár a helyes, a magyartanár hibás.", "A magyartanár nyugdíjas tanár."],
            "Az egybeírás jelentést változtat! Ugyanígy: <i>nagymama</i> (a szülő anyja) és <i>nagy mama</i> (egy termetes anyuka)."),
        BEIR("Írd le helyesen! (név + -val/-vel)", "Kovács + val → [[0]] &nbsp;·&nbsp; Kiss + sel → [[1]] &nbsp;·&nbsp; Petőfi + vel → [[2]] &nbsp;·&nbsp; Széll + lel → [[3]]", ["Kováccsal", "Kiss-sel", "Petőfivel", "Széll-lel"],
            "A -val/-vel v-je hasonul. Ha a név két azonos mássalhangzóra végződik, és egy harmadik jönne, <b>kötőjelet</b> teszünk: Kiss-sel, Széll-lel. A Kovács + val → Kováccsal (a cs hasonul: ccs)."),
        JELOL("Kattints a <b>hibásan írt</b> szavakra! (4 hiba van)", "Tegnap a {{fojóparton}} sétáltunk a nagymamámmal. A víz fölött egy {{gója}} repült, a parton pedig két {{kacsák}} úszkált. Este {{magyarország}} térképén megkerestük, merre folyik a Tisza.",
            "Helyesen: folyóparton (ly), gólya (ly), két kacsa (számnév után egyes szám!), Magyarország (országnév nagybetűvel)."),
        JELOL("Kattints a <b>hibásan írt</b> szavakra! (4 hiba van)", "A kémiaórán a tanár elmondta, hogy a {{hidrogén peroxid}} bomlásakor oxigén keletkezik. A kísérlet nagyon látványos volt. Utána mindenki {{le írta}} a füzetébe az {{egyenlletet}}, és rajzot {{készítet}} a habról.",
            "Helyesen: hidrogén-peroxid (a vegyületnév kötőjeles), leírta (az igével egybeírt igekötő), egyenletet, készített. A „rajzot” helyes volt – ha rákattintottál, az hibának számít."),
        V("Melyik mondatban van helyesen írva az igekötő?", ["Holnap meg fogom írni a házi feladatot.", "Holnap megfogom írni a házi feladatot.", "Holnap fogom meg írni a házi feladatot.", "Holnap fogom írni a házi feladatot."],
            "Ha az igekötő elválik az igétől (meg fogom írni), külön írjuk; ha közvetlenül az ige előtt áll, egybe (Holnap fogom megírni – ez is helyes lenne, csak a „holnap” szót hangsúlyozza). A „megfogom írni” hibás: a meg itt az írni igéhez tartozik, nem a fogomhoz (a „megfogom” azt jelentené: kézzel megfogom). A „fogom meg írni” sorrend nem létezik. A „Holnap fogom írni…” mondat nyelvtanilag rendben van, de <b>nincs benne igekötő</b>, így nem felel a kérdésre – figyelj arra is, mit kérdez pontosan a feladat!")
    ]
};

// =====================================================================
//  7. NYELVTAN: szófajok, mondatrészek, szóalkotás, szószerkezetek
// =====================================================================
const MONDATRESZ_OPC = ["alany", "állítmány", "tárgy", "határozó", "jelző"];
function mondatresz(mondat, reszek, magyarazat) {
    // reszek: [[szöveg, mondatrész], ...] a mondatban [[i]] után jelenik meg a legördülő
    let sz = mondat;
    reszek.forEach(([t], i) => { sz = sz.replace(`<${i}>`, `<u>${t}</u> [[${i}]]`); });
    return L("Milyen mondatrész az aláhúzott szó (szócsoport)?", sz, reszek.map(([, m]) => [m, ...MONDATRESZ_OPC.filter(x => x !== m)]), magyarazat);
}
const NYELVTAN = {
    1: [
        JELOL("Kattints az összes <b>igére</b>!", "A kórus tegnap este {{énekelt}} a templomban, és a közönség hosszan {{tapsolt}}. Utána mindenki hazafelé {{indult}}.", "Az ige cselekvést, történést vagy létezést fejez ki, és ragozható (énekelt, énekelek, énekelsz…)."),
        JELOL("Kattints az összes <b>igére</b>!", "Peti reggel korán {{felkelt}}, {{megreggelizett}}, majd biciklivel {{ment}} az iskolába, ahol már {{vártak}} rá a barátai.", "Az ige kérdése: mit csinál? mi történik? – felkelt, megreggelizett, ment, vártak."),
        JELOL("Kattints az összes <b>főnévre</b>!", "A {{madarak}} {{magot}} esznek az {{etetőből}}, a {{gyerekek}} pedig {{hóembert}} építenek az {{udvaron}}.", "A főnév élőlényt, tárgyat, helyet, fogalmat nevez meg. A toldalékos alak is főnév marad (etetőből, udvaron)."),
        JELOL("Kattints az összes <b>melléknévre</b>!", "A {{kicsi}} cica a {{meleg}} kályha mellett aludt, mert {{fáradt}} volt a {{hosszú}} játéktól.", "A melléknév tulajdonságot fejez ki: milyen? (kicsi, meleg, fáradt, hosszú)."),
        () => {
            const t = valassz([
                ["Ő mindig pontosan érkezik.", "Ő", "névmás", "Az ő személyes névmás: egy főnevet helyettesít."],
                ["Ő mindig pontosan érkezik.", "pontosan", "határozószó", "A pontosan azt mondja meg, hogyan érkezik – határozószó."],
                ["Három almát vettem a piacon.", "Három", "számnév", "A három mennyiséget jelöl: számnév."],
                ["A versenyen harmadik lettem.", "harmadik", "számnév", "A harmadik sorrendet jelöl: (sor)számnév."],
                ["Holnap korán indulunk.", "indulunk", "ige", "Az indulunk cselekvést fejez ki, ragozott alak: ige."],
                ["Ez a könyv nagyon érdekes.", "érdekes", "melléknév", "Az érdekes tulajdonságot fejez ki (milyen?): melléknév."],
                ["Ez a könyv nagyon érdekes.", "Ez", "névmás", "Az ez mutató névmás."],
                ["Tegnap hó esett a hegyekben.", "Tegnap", "határozószó", "A tegnap időt jelöl, nem ragozható: határozószó."],
                ["A barátság a legfontosabb.", "barátság", "főnév", "A barátság fogalmat nevez meg: főnév (elvont főnév)."]]);
            const szofajok = ["ige", "főnév", "melléknév", "számnév", "névmás", "határozószó"];
            return V(`Milyen szófajú a kiemelt szó? „${t[0].replace(t[1], `<b>${t[1]}</b>`)}”`, [t[2], ...mintaVesz(szofajok.filter(x => x !== t[2]), 3)], t[3]);
        },
        () => {
            const t = valassz([["Holnap esni fog a hó.", "kijelentő"], ["Ki hozta a sütit?", "kérdő"], ["Csukd be az ablakot!", "felszólító"], ["De gyönyörű ez a hóesés!", "felkiáltó"], ["Bárcsak itt lenne már a nyár!", "óhajtó"], ["Hozz nekem egy pohár vizet!", "felszólító"], ["Bárcsak sikerülne a felvételi!", "óhajtó"]]);
            return V(`Milyen a mondat a beszélő szándéka szerint? „${t[0]}”`, [t[1], ...["kijelentő", "kérdő", "felszólító", "felkiáltó", "óhajtó"].filter(x => x !== t[1]).slice(0, 3)],
                "Kijelentő: közöl. Kérdő: kérdez. Felszólító: kér, utasít. Felkiáltó: érzelmet fejez ki. Óhajtó: vágyat fejez ki (gyakran „bárcsak”, „bár”, „-na/-ne”).");
        }
    ],
    2: [
        mondatresz("A <0> <1> <2> <3> <4>.", [["fáradt", "jelző"], ["diákok", "alany"], ["délután", "határozó"], ["leckét", "tárgy"], ["írtak", "állítmány"]],
            "Az <b>állítmány</b> (mit csináltak? írtak) és az <b>alany</b> (kik? a diákok) a mondat alapja. A <b>tárgy</b> -t ragos (leckét), a <b>határozó</b> a körülményt mondja meg (mikor? délután), a <b>jelző</b> egy szót bővít (milyen diákok? fáradt)."),
        mondatresz("<0> <1> <2> <3> <4>.", [["Anna", "alany"], ["szép", "jelző"], ["verset", "tárgy"], ["mondott", "állítmány"], ["az ünnepségen", "határozó"]],
            "Ki mondott? Anna (alany). Mit csinált? mondott (állítmány). Mit? verset (tárgy). Milyen verset? szép (jelző). Hol? az ünnepségen (helyhatározó)."),
        mondatresz("<0> <1> <2>.", [["A macska", "alany"], ["a kanapén", "határozó"], ["alszik", "állítmány"]], "Ki alszik? A macska. Hol? A kanapén – helyhatározó."),
        mondatresz("<0> <1> <2> <3> <4>.", [["Tegnap", "határozó"], ["a nagymamám", "alany"], ["finom", "jelző"], ["levest", "tárgy"], ["főzött", "állítmány"]], "Az alany nem mindig áll a mondat elején! Először mindig az állítmányt keresd meg (főzött), aztán kérdezz rá: ki főzött?"),
        L("Milyen szó a felépítése szerint?", "hóember → [[0]] &nbsp;·&nbsp; tanító → [[1]] &nbsp;·&nbsp; asztal → [[2]] &nbsp;·&nbsp; barátság → [[3]] &nbsp;·&nbsp; napraforgó → [[4]] &nbsp;·&nbsp; kémcső → [[5]]",
            [["összetett szó", "képzett szó", "egyszerű szó"], ["képzett szó", "összetett szó", "egyszerű szó"], ["egyszerű szó", "képzett szó", "összetett szó"], ["képzett szó", "összetett szó", "egyszerű szó"], ["összetett szó", "képzett szó", "egyszerű szó"], ["összetett szó", "képzett szó", "egyszerű szó"]],
            "<b>Összetett</b>: két (vagy több) önálló szóból áll (hó + ember, kém + cső). <b>Képzett</b>: szótő + képző (tanít + ó, barát + ság). <b>Egyszerű</b>: nem bontható tovább (asztal)."),
        JELOL("Kattints az összes <b>tárgyra</b>!", "Anna {{levelet}} írt a nagymamájának, Peti pedig {{képeslapot}} rajzolt. Mindketten {{bélyeget}} ragasztottak a borítékra.", "A tárgy kérdése: mit? kit? – és általában -t ragos: levelet, képeslapot, bélyeget.")
    ],
    3: [
        L("Milyen szószerkezet?", "a gyerek játszik → [[0]]<br>levelet ír → [[1]]<br>a kertben dolgozik → [[2]]<br>piros alma → [[3]]<br>kenyér és vaj → [[4]]<br>tea vagy kávé → [[5]]",
            [["alárendelő: alanyos", "alárendelő: tárgyas", "mellérendelő: kapcsolatos"], ["alárendelő: tárgyas", "alárendelő: határozós", "alárendelő: alanyos"], ["alárendelő: határozós", "alárendelő: jelzős", "alárendelő: tárgyas"], ["alárendelő: jelzős", "alárendelő: alanyos", "mellérendelő: kapcsolatos"], ["mellérendelő: kapcsolatos", "mellérendelő: választó", "alárendelő: jelzős"], ["mellérendelő: választó", "mellérendelő: ellentétes", "mellérendelő: kapcsolatos"]],
            "<b>Alárendelő</b>: az egyik tag a másikat bővíti (rá lehet kérdezni: mit ír? levelet). <b>Mellérendelő</b>: a két tag egyenrangú, kötőszó kapcsolja őket (és, vagy, de)."),
        L("Milyen határozó az aláhúzott rész?", "A padon ül. → [[0]]<br>Reggel indulunk. → [[1]]<br>Gyorsan fut. → [[2]]<br>Fáradtság miatt pihen. → [[3]]<br>Kenyérért ment a boltba. → [[4]]<br>Ceruzával rajzol. → [[5]]".replace("A padon", "A <u>padon</u>").replace("Reggel", "<u>Reggel</u>").replace("Gyorsan", "<u>Gyorsan</u>").replace("Fáradtság miatt", "<u>Fáradtság miatt</u>").replace("Kenyérért", "<u>Kenyérért</u>").replace("Ceruzával", "<u>Ceruzával</u>"),
            [["helyhatározó", "időhatározó", "módhatározó"], ["időhatározó", "helyhatározó", "okhatározó"], ["módhatározó", "időhatározó", "eszközhatározó"], ["okhatározó", "célhatározó", "módhatározó"], ["célhatározó", "okhatározó", "helyhatározó"], ["eszközhatározó", "módhatározó", "célhatározó"]],
            "Kérdezz rá! Hol? (hely) Mikor? (idő) Hogyan? (mód) Miért, mi okból? (ok) Miért, milyen céllal? (cél) Mivel? (eszköz). Az ok és a cél között: az ok <b>előbb</b> van (a fáradtság miatt), a cél <b>utána</b> következik (kenyeret akar)."),
        L("Milyen jelző az aláhúzott szó?", "<u>piros</u> sapka → [[0]] &nbsp;·&nbsp; <u>három</u> alma → [[1]] &nbsp;·&nbsp; <u>Péter</u> könyve → [[2]] &nbsp;·&nbsp; Kodály, <u>a zeneszerző</u> → [[3]]",
            [["minőségjelző", "mennyiségjelző", "birtokos jelző"], ["mennyiségjelző", "minőségjelző", "értelmező jelző"], ["birtokos jelző", "minőségjelző", "értelmező jelző"], ["értelmező jelző", "birtokos jelző", "mennyiségjelző"]],
            "Minőségjelző: milyen? Mennyiségjelző: hány? mennyi? Birtokos jelző: kinek a…? Értelmező jelző: bővebben megmagyarázza, ki az (gyakran vesszővel elválasztva)."),
        V("Melyik mondat hangsúlyozza, hogy éppen <b>Anna</b> (és nem más) vitte el a könyvet?", ["Anna vitte el a könyvet.", "Anna elvitte a könyvet.", "A könyvet vitte el Anna.", "Elvitte Anna a könyvet."],
            "A magyarban a hangsúlyos (kiemelt) szó közvetlenül az ige elé kerül, és az igekötő ilyenkor leválik: <i>Anna vitte el</i>. A szórend tehát jelentést változtat!"),
        V("Melyik mellérendelő szószerkezet <b>ellentétes</b>?", ["szegény, de becsületes", "szegény és becsületes", "szegény vagy becsületes", "szegény, tehát becsületes"],
            "Ellentétes: de, viszont, azonban. Kapcsolatos: és, is. Választó: vagy. Következtető: tehát, ezért."),
        JELOL("Kattints az összes <b>határozóra</b>! (Egy határozó több szóból is állhat.)", "{{Tegnap}} a kórus {{a templomban}} énekelt. A karnagy {{nagy figyelemmel}} vezényelt, a közönség {{állva}} tapsolt.", "Tegnap (mikor? időhatározó), a templomban (hol? helyhatározó), nagy figyelemmel (hogyan? módhatározó), állva (hogyan? állapothatározó).")
    ]
};

// =====================================================================
//  8. STÍLUS: szólások, közmondások, költői képek, rím
// =====================================================================
const SZOLASOK = [
    ["Kutyából nem lesz szalonna.", "Aki rossz természetű, az nem változik meg.", ["A kutyák nem szeretik a szalonnát.", "Mindenkiből lehet jó ember.", "Ne etesd a kutyát szalonnával."]],
    ["Aki másnak vermet ás, maga esik bele.", "Aki másnak rosszat akar, az végül magának árt.", ["Aki sokat dolgozik, az elfárad.", "Vigyázz, ha gödröt ásol!", "Segíts a másiknak, ha elesik."]],
    ["Lassan járj, tovább érsz.", "Ha nem kapkodsz, többre jutsz.", ["Aki lassú, az lemarad.", "Sétálni egészséges.", "A futás fárasztó."]],
    ["Addig üsd a vasat, amíg meleg.", "Használd ki a kedvező alkalmat, amíg lehet.", ["A kovácsmesterség nehéz.", "Várj, amíg kihűl a dolog.", "Ne siess, ráérsz."]],
    ["Ajtóstul ront a házba.", "Kertelés nélkül, hirtelen mondja ki, amit akar.", ["Betöri az ajtót.", "Mindig késve érkezik.", "Udvariasan kopogtat."]],
    ["Kilóg a lóláb.", "Kiderül a rejtett (rossz) szándék.", ["Rosszul ül a lovon.", "Túl rövid a takaró.", "Elfáradt a ló."]],
    ["Sok lúd disznót győz.", "Sokan együtt erősebbek, mint egy erős egyedül.", ["A libák erősebbek a disznónál.", "Ne tarts sok állatot!", "Aki erős, az mindig nyer."]],
    ["Nem esik messze az alma a fájától.", "A gyerek hasonlít a szüleire.", ["Az alma mindig a fa alá esik.", "Az almát időben kell leszedni.", "A gyerekek messzire költöznek."]],
];
const KEPEK = [
    ["A hold ezüst tallér az égen.", "metafora"], ["Fehér volt, mint a frissen hullott hó.", "hasonlat"], ["A szél mérgesen rázta az ablakot.", "megszemélyesítés"],
    ["Ezerszer megmondtam már!", "túlzás"], ["Fáradt volt, kimerült, egészen elcsigázott.", "fokozás"], ["Fent ragyogó fény, lent sötét árnyék.", "ellentét"],
    ["Szeme két fényes csillag.", "metafora"], ["Úgy futott, mint a szél.", "hasonlat"], ["A fák nevetve hajladoztak a napfényben.", "megszemélyesítés"],
    ["Gyere haza, gyere haza, gyere már!", "ismétlés"], ["Egy hegynyi házi feladatot kaptunk.", "túlzás"], ["Mint a mókus, fürgén mászott fel a fára.", "hasonlat"]
];
const KEP_OPC = ["hasonlat", "metafora", "megszemélyesítés", "túlzás", "fokozás", "ellentét", "ismétlés"];
const STROFAK = [
    { szoveg: "Fehér hó hull a tetőre,<br>ráborul a kerti kőre.<br>Szánkónk siklik, csúszik, fut,<br>hótól csillog minden út.", rim: "páros rím (a a b b)", magy: "tetőre – kőre, fut – út: a szomszédos sorok rímelnek." },
    { szoveg: "Csengő szól a kapu mögött,<br>gyertya ég az ablakon,<br>a szobába öröm költözött,<br>mézes süti az asztalon.", rim: "keresztrím (a b a b)", magy: "mögött – költözött (1. és 3. sor), ablakon – asztalon (2. és 4. sor)." },
    { szoveg: "Tél van, csípős, hideg a szél,<br>a tó jegén csúszkálunk,<br>piros arccal kiabálunk,<br>s a nap is lassan útra kél.", rim: "ölelkező rím (a b b a)", magy: "szél – kél (1. és 4. sor) „öleli körül” a csúszkálunk – kiabálunk párost." },
];
const STILUS = {
    1: [
        () => { const t = valassz(SZOLASOK); return V(`Mit jelent ez a mondás? „${t[0]}”`, [t[1], ...t[2]], "A szólások és közmondások jelentése átvitt, nem szó szerinti – a képet kell „lefordítani” a hétköznapi helyzetre."); },
        () => { const t = valassz(SZOLASOK.filter(x => x !== SZOLASOK[0])); return V(`Mit jelent ez a mondás? „${t[0]}”`, [t[1], ...t[2]], "Gondold végig: milyen helyzetben mondaná ezt valaki? Mit akar vele kifejezni?"); },
        V("Mi a különbség a közmondás és a szólás között?", ["A közmondás önálló mondat, általános igazságot vagy tanácsot fogalmaz meg; a szólás mondatrész, beépül a mondatba.", "Nincs különbség.", "A szólás mindig vers, a közmondás próza.", "A közmondás mindig kérdés."],
            "Közmondás: <i>Lassan járj, tovább érsz.</i> (egész mondat, tanács). Szólás: <i>ajtóstul ront a házba</i> – beépítjük: „Peti ajtóstul rontott a házba.”"),
        () => { const t = valassz(KEPEK.filter(k => k[1] === "hasonlat" || k[1] === "metafora")); return V(`Milyen költői kép? „${t[0]}”`, [t[1], t[1] === "hasonlat" ? "metafora" : "hasonlat", "megszemélyesítés", "ellentét"], "<b>Hasonlat</b>: két dolgot összehasonlít, gyakran „mint”, „akár”, „-ként” szóval. <b>Metafora</b>: azonosít, hasonlító szó nélkül (a hold = ezüst tallér)."); },
        () => { const t = valassz(KEPEK.filter(k => k[1] === "megszemélyesítés")); return V(`Milyen költői kép? „${t[0]}”`, ["megszemélyesítés", "hasonlat", "metafora", "túlzás"], "<b>Megszemélyesítés</b>: élettelen dolog vagy állat emberi tulajdonságot, cselekvést kap (a szél mérges, a fák nevetnek)."); },
    ],
    2: [
        () => { const v = mintaVesz(KEPEK, 4); return L("Melyik költői eszköz?", v.map((k, i) => `„${k[0]}” → [[${i}]]`).join("<br>"), v.map(k => [k[1], ...mintaVesz(KEP_OPC.filter(x => x !== k[1]), 3)]), "Hasonlat: „mint”. Metafora: azonosítás. Megszemélyesítés: emberi tulajdonság. Túlzás: nagyítás. Fokozás: egyre erősebb kifejezések. Ellentét: szembeállítás. Ismétlés: ugyanaz többször."); },
        () => { const v = mintaVesz(KEPEK, 4); return L("Melyik költői eszköz?", v.map((k, i) => `„${k[0]}” → [[${i}]]`).join("<br>"), v.map(k => [k[1], ...mintaVesz(KEP_OPC.filter(x => x !== k[1]), 3)]), "Ha bizonytalan vagy, keresd a jeleket: mint → hasonlat; emberi cselekvés → megszemélyesítés; lehetetlenül nagy szám → túlzás."); },
        () => { const s = valassz(STROFAK); return V(`Milyen a versszak rímelése?<span class="idezet">${s.szoveg}</span>`, [s.rim, ...["páros rím (a a b b)", "keresztrím (a b a b)", "ölelkező rím (a b b a)", "bokorrím (a a a a)"].filter(x => x !== s.rim).slice(0, 3)], s.magy + " Jelöld a sorvégeket betűkkel: az egymással rímelő sorok ugyanazt a betűt kapják."); },
        V("Mi a megszemélyesítés?", ["Amikor élettelen dolog vagy állat emberi tulajdonságot kap.", "Amikor két dolgot a „mint” szóval hasonlítunk össze.", "Amikor egy szót többször megismétlünk.", "Amikor a vers egy valós személyről szól."], "Példa: „A patak vidáman csacsog.” – a patak nem tud vidám lenni, sem csacsogni, ezek emberi tulajdonságok."),
        V("Melyik mondat illik egy <b>hivatalos</b> levélbe (pl. az igazgatónak)?", ["Tisztelettel kérem, hogy engedélyezze a kórus pénteki próbáját a díszteremben.", "Szia! Ugye mehetünk pénteken a díszterembe?", "Figyi, pénteken a díszterem kell nekünk.", "Pénteken díszterem, oké?"], "A hivatalos levél udvarias, választékos, tárgyilagos – kerüli a bizalmas, beszélt nyelvi fordulatokat (szia, figyi, oké)."),
    ],
    3: [
        T("Milyen költői eszközök vannak ebben a két sorban? Jelöld be mindet!", ["hasonlat", "megszemélyesítés", "ellentét", "fokozás"], [0, 1],
            "„Mint óriás” → hasonlat. A hegy „nyújtózik”, a felhők „csendben ülnek” → emberi cselekvés, megszemélyesítés.", { idezet: "Mint óriás, nyújtózik a hegy,<br>vállán a felhők csendben ülnek." }),
        T("Milyen költői eszközök vannak ebben a két sorban? Jelöld be mindet!", ["ellentét", "ismétlés", "hasonlat", "megszemélyesítés"], [0, 1, 3],
            "Nappal – éjjel, fény – sötét: ellentét. A „vár” szó kétszer: ismétlés. A fény és a sötét „vár”, a hajnal „átsétál”: emberi cselekvés, megszemélyesítés. Hasonlat nincs benne (nincs „mint”, „akár”).", { idezet: "Nappal a fény vár, éjjel a sötét vár,<br>s köztük a hajnal csendben átsétál." }),
        V("Mi az <b>allegória</b>?", ["Egy egész művön (vagy hosszabb részen) végigvitt kép, amely mögött egy másik jelentés áll.", "Egyetlen szóból álló hasonlat.", "Rímes, négysoros versszak.", "A vers címe."], "Például egy vers, amely végig egy viharban hánykolódó hajóról szól, de valójában egy nehéz helyzetben lévő országra gondol. A metafora egyetlen kép, az allegória egy egész, végigvitt kép."),
        () => { const s = valassz(STROFAK); return V(`Milyen a versszak rímelése?<span class="idezet">${s.szoveg}</span>`, [s.rim, ...["páros rím (a a b b)", "keresztrím (a b a b)", "ölelkező rím (a b b a)", "bokorrím (a a a a)"].filter(x => x !== s.rim).slice(0, 3)], s.magy); },
        V("Melyik sor tartalmaz <b>fokozást</b>?", ["Szép, szebb, a legszebb volt az este.", "Szép volt az este, mint egy álom.", "Az este szépen mosolygott.", "Este szép, reggel csúnya idő volt."], "A fokozás egyre erősebb kifejezéseket sorol egymás után (szép → szebb → legszebb). A második hasonlat, a harmadik megszemélyesítés, a negyedik ellentét."),
        L("Pótold a hiányzó fogalmat!", "A „Szeme két csillag” mondatban a költő a szemet és a csillagot hasonlító szó nélkül azonosítja – ez [[0]]. Ha azt írná: „Szeme ragyog, mint a csillag”, az [[1]] lenne.", [["metafora", "hasonlat", "megszemélyesítés"], ["hasonlat", "metafora", "ellentét"]], "A „mint” szó a hasonlat jele. Ha eltűnik, és a két dolgot egyenlővé tesszük, metafora lesz belőle.")
    ]
};

// =====================================================================
//  9. FOGALMAZÁS
// =====================================================================
const FOGALMAZAS = {
    1: [
        L("Bontsd fel a fogalmazási feladatot! Mit kér pontosan?", "Műfaj: [[0]]. Kinek szól: [[1]]. Téma: [[2]]. Terjedelem: [[3]]. Kötelező elem: [[4]].",
            [["levél", "elbeszélés", "leírás"], ["a nagymamádnak", "az osztálytársadnak", "az igazgatónak"], ["hogyan telt a karácsonyod", "mit kérsz karácsonyra", "a kedvenc ételed"], ["8–10 mondat", "legalább 10 mondat", "pontosan 8 mondat"], ["megszólítás és elköszönés", "cím", "párbeszéd"]],
            "A fogalmazásnál is az első lépés: <b>pontosan elolvasni, mit kér a feladat</b>. Ha a műfaj vagy a terjedelem nem stimmel, sok pont elveszhet – akkor is, ha a szöveg szép.",
            { idezet: "Írj levelet (8–10 mondatban) a nagymamádnak, amelyben elmeséled, hogyan telt a karácsonyod! Ne felejtsd el a megszólítást és az elköszönést!" }),
        L("Bontsd fel a fogalmazási feladatot! Mit kér pontosan?", "Műfaj: [[0]]. Téma: [[1]]. Ennyi érvet kér legalább: [[2]]. Terjedelem: [[3]].",
            [["érvelés", "leírás", "elbeszélés"], ["kötelező legyen-e az egyenruha az iskolában", "milyen az iskolai egyenruha", "egy nap az iskolában"], ["kettőt", "egyet", "hármat"], ["6–8 mondat", "legalább 8 mondat", "2–3 mondat"]],
            "Az érvelésben meg kell fogalmaznod a <b>véleményed</b>, és <b>alá kell támasztanod</b> érvekkel. Ha a feladat „legalább két érvet” kér, kettőnél kevesebbért pontot vonnak le.",
            { idezet: "Írj 6–8 mondatos érvelést arról, hogy jó ötlet lenne-e, ha az iskolában egyenruhát kellene viselni! Fogalmazd meg a véleményedet, és támaszd alá legalább két érvvel!" }),
        L("Bontsd fel a fogalmazási feladatot! Mit kér pontosan?", "Műfaj: [[0]]. Mit írjon le: [[1]]. Mi a cél: [[2]].",
            [["leírás", "elbeszélés", "levél"], ["a kedvenc helyét a lakásban", "egy kirándulást", "a kedvenc állatát"], ["hogy az olvasó el tudja képzelni", "hogy meggyőzze az olvasót", "hogy megnevettesse az olvasót"]],
            "A <b>leírás</b> egy helyet, tárgyat, személyt mutat be úgy, hogy az olvasó maga előtt lássa. Az <b>elbeszélés</b> eseményeket mesél el időrendben.",
            { idezet: "Írj leírást (kb. 8 mondatban) a kedvenc helyedről a lakásotokban! Úgy írd le, hogy aki olvassa, el tudja képzelni!" }),
        V("Melyik a legjobb <b>bevezetés</b> egy elbeszéléshez, amelynek a címe „Egy emlékezetes hóesés”?", ["Tavaly januárban egy reggel arra ébredtem, hogy furcsa csend van odakint.", "A hó fehér, és hideg.", "Ebben a fogalmazásban egy hóesésről fogok írni, mert ez a feladat.", "Vége lett a télnek, és ennek nagyon örültem."],
            "A jó bevezetés megadja az időt, a helyet, és felkelti az érdeklődést. A „fogok írni…, mert ez a feladat” kerülendő, a negyedik pedig a végére való."),
    ],
    2: [
        L("Válaszd ki a megfelelő kötőszavakat!", "Szerintem fontos a rendszeres mozgás, [[0]] egészségesebbek leszünk tőle. [[1]] aki sportol, általában jobban is alszik. [[2]] sokan azt mondják, hogy nincs rá idejük, [[3]] napi húsz perc séta is sokat számít. [[4]] érdemes már ma elkezdeni.",
            [["mert", "ezért", "de"], ["Ráadásul", "Viszont", "Tehát"], ["Igaz,", "Mert", "Ezért"], ["de", "mert", "vagy"], ["Ezért", "Mert", "Vagy"]],
            "A kötőszavak mutatják a gondolatok kapcsolatát: <b>mert</b> – ok, <b>ráadásul</b> – újabb érv, <b>igaz…, de</b> – ellenvélemény elismerése és cáfolata, <b>ezért/tehát</b> – következtetés."),
        S("Állítsd sorrendbe az elbeszélés részeit!", [
            "Szombat reggel apával elindultunk a hegyekbe szánkózni.",
            "Félúton azonban az autó elakadt a hóban.",
            "Egy traktoros gazda jött a segítségünkre, és kihúzta a kocsit.",
            "Végül délután értünk fel, és sötétedésig szánkóztunk.",
            "Azóta mindig lapátot is viszünk magunkkal, ha télen útra kelünk."],
            "Az elbeszélés időrendben halad: <b>bevezetés</b> (indulás) → <b>bonyodalom</b> (elakadtunk) → <b>tetőpont / megoldás</b> (segítség) → <b>befejezés</b> (mi lett a vége, mi a tanulság). Az időhatározók (reggel, félúton, végül, azóta) segítenek."),
        L("Melyik mondat mi a szerepe az érvelésben?", "„Szerintem több szünet kellene az iskolában.” → [[0]]<br>„A pihenés után jobban tudunk figyelni.” → [[1]]<br>„Például a tesióra után mindig sokkal frissebb vagyok.” → [[2]]<br>„Ezért úgy gondolom, megérné kipróbálni.” → [[3]]",
            [["vélemény (állítás)", "érv", "példa", "következtetés"], ["érv", "vélemény (állítás)", "példa", "következtetés"], ["példa", "érv", "következtetés", "vélemény (állítás)"], ["következtetés", "példa", "érv", "vélemény (állítás)"]],
            "Az érvelés szerkezete: <b>vélemény</b> → <b>érv</b> (miért?) → <b>példa</b> (bizonyíték) → <b>következtetés</b>. A példa önmagában nem érv, csak alátámasztja az érvet!"),
        V("Melyik változat a jobb, gördülékenyebb?", ["Anna elment a boltba, vett kenyeret és tejet, aztán hazasietett.", "Anna elment a boltba. Anna vett kenyeret. Anna vett tejet. Anna hazament.", "Elment a boltba Anna kenyeret tejet vett haza ment.", "Anna a boltba elment, kenyér és tej, és haza."],
            "A második változatban zavaró a <b>szóismétlés</b> és a sok rövid mondat. A harmadikból hiányoznak az írásjelek, a negyedik nem teljes mondat."),
        V("Melyik a legjobb <b>befejezés</b> egy érveléshez az iskolai egyenruháról?", ["Mindezek miatt úgy gondolom, hogy az egyenruha több előnnyel járna, mint hátránnyal.", "Egyébként a kedvenc színem a kék.", "És akkor hazamentem.", "Az egyenruha egy ruha."],
            "Az érvelés befejezése összefoglalja a véleményt az érvek fényében. Új, nem kapcsolódó gondolat nem való a végére."),
    ],
    3: [
        SAJAT("Írj egy <b>6–8 mondatos érvelést</b>: Jó ötlet-e, hogy a szünetben is gyakoroljunk a felvételire? Fogalmazd meg a véleményedet, és írj <b>legalább két érvet</b>, egy példát és egy befejező mondatot!",
            "Szerintem kifejezetten jó ötlet a szünetben is gyakorolni a felvételire. Egyrészt a januári vizsgáig már nincs sok idő, és ha két hétig semmit sem csinálunk, sok mindent elfelejtünk. Másrészt napi fél óra gyakorlás nem sok, így bőven marad idő pihenni és a családdal lenni is. Például ha minden reggel megoldok egy matek- és egy magyarkört, a délutánom teljesen szabad marad. Igaz, sokan azt mondják, hogy a szünet a pihenésé, de a rövid, rendszeres gyakorlás nem fáraszt ki. Ezért úgy gondolom, hogy aki most is gyakorol, nyugodtabban ül majd le a vizsgán.",
            ["Az első mondatban leírtam a véleményemet.", "Legalább két érvet írtam (pl. egyrészt…, másrészt…).", "Írtam egy konkrét példát.", "Kötőszavakkal kapcsoltam össze a gondolatokat (mert, ezért, de, például).", "Van befejező, összefoglaló mondatom.", "Átolvastam, és kijavítottam a helyesírási hibákat."], { minHossz: 200 }),
        SAJAT("Írj egy <b>rövid levelet (5–7 mondat)</b> az egyik barátodnak, amelyben elmeséled, mit csináltál a téli szünetben! Ne felejtsd el a <b>megszólítást</b>, a <b>keltezést</b> és az <b>elköszönést</b>!",
            "Budapest, 2026. december 28.<br><br>Kedves Bálint!<br><br>Remélem, jól telnek a napjaid! Nálunk a karácsony nagyon jó hangulatban telt, a nagyszüleim is nálunk voltak. Szenteste együtt díszítettük fel a fát, és én sütöttem a mézeskalácsot. Azóta minden délelőtt gyakorolok egy kicsit a felvételire, délután pedig szánkózni járok a tesómmal. Alig várom, hogy újra találkozzunk az iskolában, és meséljünk egymásnak!<br><br>Sok szeretettel ölel:<br>Anna",
            ["Van keltezés (hely, dátum).", "Van megszólítás (pl. Kedves …!).", "5–7 mondatot írtam, és mindegyik a szünetről szól.", "Van elköszönés és aláírás.", "A megszólítás után felkiáltójel vagy vessző áll, és új sorban folytattam."], { minHossz: 180 }),
        SAJAT("Írj egy <b>8–10 mondatos leírást</b> egy téli tájról vagy a ti karácsonyfátokról! Használj legalább <b>két hasonlatot</b> vagy megszemélyesítést!",
            "A kertünk végében álló öreg fenyő úgy áll a hóban, mint egy fehér kabátos óriás. Ágain vastag hótakaró pihen, a legkisebb gallyakon apró jégcsapok csillognak, akár a gyémántok. A kerítés mellett a bokrok összebújnak a hidegben, mintha egymást melegítenék. A ház előtti járdát reggel még senki sem taposta le, így a hó szűzfehér és puha. A kémény füstje lassan kanyarog fel a szürke ég felé. Néha egy cinke száll az etetőre, és fürgén csipeget a napraforgómagból. Délutánra a nap is előbújik, és rózsaszínre festi a háztetőket. Ilyenkor az egész táj olyan csendes, mintha visszatartaná a lélegzetét.",
            ["Úgy írtam, hogy az olvasó el tudja képzelni (színek, formák, hangok).", "Használtam legalább két hasonlatot vagy megszemélyesítést.", "8–10 mondatot írtam.", "Nem ismételtem feleslegesen ugyanazokat a szavakat.", "Átolvastam, és kijavítottam a helyesírási hibákat."], { minHossz: 250 }),
        V("A feladat <b>leírást</b> kért a karácsonyfátokról. Melyik bekezdés <b>nem</b> leírás, hanem elbeszélés?", ["Szenteste délután apával elmentünk fát venni, aztán hazahoztuk, és felállítottuk.", "A fa majdnem a plafonig ér, sűrű, sötétzöld ágai illatoznak.", "A csúcsán aranyszínű csillag ragyog, alatta piros és ezüst gömbök csillognak.", "Az alsó ágakon szaloncukrok lógnak színes, rojtos papírban."],
            "Az első bekezdés <b>eseményeket</b> mesél el időrendben (elmentünk, hazahoztuk, felállítottuk) – ez elbeszélés. A leírás azt mutatja be, <b>milyen</b> valami. Ha a feladat leírást kér, ne válts át elbeszélésbe!")
    ]
};

// =====================================================================
//  Felvétel a gyakorlóba
// =====================================================================
Object.assign(MAGYAR_BANK, { nemfolyt: NEMFOLYT, helyesiras: HELYESIRAS, nyelvtan: NYELVTAN, stilus: STILUS, fogalmazas: FOGALMAZAS });
GYAKORLO.keszsegek.forEach(k => k.csoport = k.csoport || "alap");
GYAKORLO.keszsegek.push(
    { id: "nemfolyt", csoport: "tema", nev: "🗞️ Plakát, menetrend, hír, reklám", leiras: "Nem folytonos és média-szövegek: plakát, hirdetés, menetrend, táblázat, hír, reklám – tény vagy vélemény?" },
    { id: "helyesiras", csoport: "tema", nev: "✏️ Helyesírás", leiras: "j vagy ly, rövid vagy hosszú, kiejtés és írás, tulajdonnevek, egybe- és különírás, hibakeresés." },
    { id: "nyelvtan", csoport: "tema", nev: "🔍 Szófajok és mondatrészek", leiras: "Szófajok, mondatfajták, mondatrészek, szóalkotás, szószerkezetek, határozó- és jelzőtípusok." },
    { id: "stilus", csoport: "tema", nev: "🎭 Költői képek és stílus", leiras: "Szólások, közmondások, hasonlat, metafora, megszemélyesítés, rímek, hivatalos és baráti stílus." },
    { id: "fogalmazas", csoport: "tema", nev: "📝 Fogalmazás", leiras: "Mit kér a feladat? Felépítés, kötőszavak, érvelés – és saját szöveg ellenőrzőlistával." }
);
GYAKORLO.villam = {
    ido: 90,
    leiras: "90 másodperc helyesírás: j vagy ly, rövid vagy hosszú?",
    feladat() {
        if (Math.random() < 0.6) { const w = valassz(JLY); return { kerdes: w[0].replace("_", "<b>_</b>").replace(/ \((.*)\)/, ' <span class="halvany">($1)</span>'), opciok: ["j", "ly"], helyes: w[1] === "j" ? 0 : 1 }; }
        const w = valassz(HOSSZU.filter(h => (h[0].match(/_/g) || []).length === 1));
        return { kerdes: w[0].replace("_", "<b>_</b>").replace(/ \((.*)\)/, ' <span class="halvany">($1)</span>'), opciok: [w[1], w[2]].sort(), helyes: [w[1], w[2]].sort().indexOf(w[1]) };
    }
};
