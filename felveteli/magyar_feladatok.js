// =====================================================================
//  MAGYAR FELVÉTELI GYAKORLÓ – FELADATBANK
//  Rövidítések a feladatok megadásához:
//    V(kerdes, opciok, magyarazat, extra)  – egy jó válasz; az ELSŐ opció a helyes (a gép megkeveri)
//    T(kerdes, opciok, helyesIndexek, magyarazat, extra) – több jó válasz
//    L(kerdes, szoveg, resek, magyarazat, extra) – legördülős kitöltés; [[0]], [[1]]... a helyek,
//                                                   minden résnél az ELSŐ opció a helyes
//    S(kerdes, elemek, magyarazat, extra)  – sorrend; az elemeket a HELYES sorrendben kell megadni
//    IH(allitas, "i"/"h"/"n", magyarazat)  – Igaz / Hamis / Nem derül ki a szövegből
//    N(kerdes, mezok, magyarazat, extra)   – számválasz: mezok = [[cimke, helyes, egyseg]]
//    SAJAT(kerdes, minta, ellenorzo)       – saját szavas válasz (nem a gép pontozza, a tanár látja)
//  Egy bankelem lehet feladat, függvény (minden híváskor új feladatot sorsol), vagy feladatok tömbje.
// =====================================================================

const V = (kerdes, opciok, magyarazat = "", extra = {}) => ({ tipus: "valaszt", kerdes, opciok, helyes: 0, magyarazat, ...extra });
const T = (kerdes, opciok, helyes, magyarazat = "", extra = {}) => ({ tipus: "tobb", kerdes, opciok, helyes, magyarazat, ...extra });
const L = (kerdes, szoveg, resek, magyarazat = "", extra = {}) => ({ tipus: "lyukas", kerdes, szoveg, resek: resek.map(r => ({ opciok: r, helyes: 0 })), magyarazat, ...extra });
const S = (kerdes, elemek, magyarazat = "", extra = {}) => ({ tipus: "sorrend", kerdes, elemek, magyarazat, ...extra });
const IH = (allitas, v, magyarazat = "") => ({ tipus: "valaszt", kerdes: "Igaz, hamis, vagy nem derül ki a szövegből?", idezet: allitas, opciok: ["Igaz", "Hamis", "Nem derül ki a szövegből"], helyes: { i: 0, h: 1, n: 2 }[v], kever: false, magyarazat });
const N = (kerdes, mezok, magyarazat = "", extra = {}) => ({ tipus: "szam", kerdes, mezok: mezok.map(([cimke, helyes, egyseg, extra]) => ({ cimke, helyes, egyseg, ...extra })), magyarazat, ...extra });
const SAJAT = (kerdes, minta, ellenorzo, extra = {}) => ({ tipus: "sajat", kerdes, minta, ellenorzo, minHossz: 40, ...extra });

const OLVASD = "Olvasd el figyelmesen az utasítást, és töltsd ki, mit kell csinálnod!";
const OSZLOPOK = ["A", "B", "C", "D", "E", "F"];
function cella() { return valassz(OSZLOPOK) + veletlen(2, 12); }
function kulonbozoCellak(n) { const s = new Set(); while (s.size < n) s.add(cella()); return [...s]; }

// =====================================================================
//  1. UTASÍTÁSOK MEGÉRTÉSE
// =====================================================================
const UTASITAS = {
    1: [
        () => {
            const [a, b, c, d] = kulonbozoCellak(4);
            return L(OLVASD, "Először [[0]] a(z) <b>[[1]]</b> cella tartalmát, aztán [[2]] a(z) <b>[[3]]</b> cellába.",
                [["kimásolom", "kivágom", "törlöm", "átnevezem"], [a, b, c, d], ["beillesztem", "beírom kézzel", "törlöm"], [b, a, c, d]],
                `A <b>„másold ki”</b> = másolás (Ctrl+C): az eredeti a helyén marad. A „vágd ki” más lenne: akkor eltűnne az eredeti helyéről! Az <b>„illeszd be”</b> = beillesztés (Ctrl+V). Honnan? ${a}. Hova? ${b}.`,
                { idezet: `Másold ki a ${a} cella tartalmát, és illeszd be a ${b} cellába!` });
        },
        () => {
            const sorsz = ["első", "második", "harmadik", "negyedik"];
            const i = veletlen(0, 3), m = valassz([12, 14, 16, 18, 20]);
            return L(OLVASD, "Ki kell jelölnöm: [[0]]. Ezt kell megváltoztatnom: [[1]]. Az új érték: [[2]].",
                [[`a ${sorsz[i]} bekezdést`, "az egész szöveget", "a címet", `a ${sorsz[(i + 1) % 4]} bekezdést`], ["a betűméretet", "a betűtípust", "a betű színét", "a sorközt"], [`${m} pont`, `${m + 2} pont`, `${m - 2} pont`, "félkövér"]],
                "Az utasításban minden fontos adat benne van: <b>mit</b> jelölj ki, <b>mit</b> állíts be, és <b>mennyire</b>. Érdemes ilyenkor egyenként kipipálni őket.",
                { idezet: `Jelöld ki a ${sorsz[i]} bekezdést, és állítsd a betűméretét ${m} pontosra!` });
        },
        () => {
            const v = valassz([20, 30, 40, 50, 60]), c = veletlen(2, 4);
            return L(OLVASD, "Ebbe az edénybe öntök: [[0]]. Először ezt öntöm bele: [[1]], ebből ennyit: [[2]]. Utána ennyi csepp indikátort adok hozzá: [[3]].",
                [["főzőpohárba", "kémcsőbe", "lombikba"], ["desztillált vizet", "fenolftaleint", "csapvizet"], [`${v} cm³-t`, `${c} cm³-t`, `${v + 10} cm³-t`], [`${c}`, `${c + 1}`, `${v}`]],
                "A „majd” szó mutatja a sorrendet: először a víz, utána az indikátor. A <b>fenolftalein</b> egy indikátor: a színével jelzi, ha lúgos az oldat (rózsaszín lesz).",
                { idezet: `Önts a főzőpohárba ${v} cm³ desztillált vizet, majd cseppents bele ${c} csepp fenolftaleint!` });
        },
        V("Melyik szó (szókapcsolat) mondja meg, <b>mit kell csinálni</b>?", ["írd be", "a táblázat alatti", "üres sorba", "a saját nevedet"],
            "A teendőt mindig az <b>ige</b> mondja meg (írd be). A többi rész azt mondja meg, <b>hova</b> (a táblázat alatti üres sorba) és <b>mit</b> (a saját nevedet).",
            { idezet: "A táblázat alatti üres sorba írd be a saját nevedet!" }),
        L(OLVASD, "Az igéket [[0]] húzom alá, a főneveket [[1]].", [["kékkel", "pirossal", "zölddel"], ["pirossal", "kékkel", "sehogy, azokat nem kell"]],
            "A második részben („pirossal a főneveket”) nincs ott újra az ige, de ugyanúgy az „aláhúzás” vonatkozik rá. Ezt <b>hiányos mondatnak</b> hívjuk: a hiányzó részt az előző mondatrészből kell érteni.",
            { idezet: "Húzd alá kékkel az igéket, pirossal a főneveket!" }),
        V("Mit kell tenned a 3. feladattal?", ["Most kihagyom, órán közösen beszéljük meg.", "Otthon kell megoldanom.", "Órán egyedül kell megoldanom.", "Le kell másolnom a füzetembe."],
            "A „nem kell megoldanod” egyértelmű: most kihagyod. Figyelj a <b>tagadó szavakra</b> (nem, ne, sem)! Ezek az utasítás értelmét az ellenkezőjére fordítják.",
            { idezet: "A 3. feladatot nem kell megoldanod, azt majd órán közösen beszéljük meg." }),
        V("Mit csinálsz?", ["Kört rajzolok a helyes válasz betűjele köré.", "Kiírom a helyes választ a sor végére.", "Áthúzom a rossz válaszokat.", "Aláhúzom a helyes választ."],
            "<b>Bekarikázni</b> = kört rajzolni valami köré. A felvételin pontosan azt kell csinálni, amit az utasítás kér – ha aláhúzod vagy kiírod, abból vita lehet a javításnál.",
            { idezet: "Karikázd be a helyes válasz betűjelét!" }),
        L(OLVASD, "Mit csinálok? [[0]] Hova? [[1]] Milyen néven? [[2]]",
            [["elmentem a dokumentumot", "kinyomtatom a dokumentumot", "bezárom a dokumentumot"], ["a saját mappámba", "a Beadott mappába", "az Asztalra"], ["level", "dokumentum", "a saját nevemen"]],
            "Az idézőjel (» «) jelzi, hogy pontosan mit kell beírni: a fájl neve <b>level</b> legyen, nem a saját neved.",
            { idezet: "Mentsd el a dokumentumot a saját mappádba »level« néven!" }),
        () => {
            const osz = valassz(["B", "C", "D", "E"]), sor = veletlen(10, 15);
            const masik = OSZLOPOK[(OSZLOPOK.indexOf(osz) + 1) % 6];
            return V("Melyik cellába kerül az eredmény?", [`${osz}${sor}`, `${osz}1`, `${masik}${sor}`, `A${sor}`],
                `Az utasítás végén áll, hova kell írni: <b>${osz}${sor}</b>. A hosszú mondatokban a „hova?” sokszor a mondat végére kerül – ezért kell <b>végig</b>olvasni!`,
                { idezet: `Add össze a táblázat ${osz} oszlopában lévő számokat, és az eredményt írd a(z) ${osz}${sor} cellába!` });
        },
        () => {
            const a = veletlen(3, 9);
            return L(OLVASD, "Alakzat: [[0]], oldalhossz: [[1]], ezt színezem ki: [[2]].",
                [["négyzet", "téglalap", "kör"], [`${a} cm`, `${a * 2} cm`, `${a} mm`], ["a belsejét", "csak a szélét", "a hátteret"]],
                "Figyelj a <b>mértékegységre</b> is: a cm és a mm között tízszeres a különbség!",
                { idezet: `Rajzolj egy ${a} cm oldalú négyzetet, és színezd ki a belsejét!` });
        },
        V("Hány különböző dolgot kell csinálnod?", ["kettőt", "egyet", "hármat", "négyet"],
            "Két ige van: <b>tegyél</b> (pontot a végére) és <b>kezdd</b> (nagybetűvel a következőt). Jó szokás: számold meg az igéket az utasításban!",
            { idezet: "Tegyél pontot a mondat végére, és kezdd nagybetűvel a következő mondatot!" }),
        L(OLVASD, "Mit csinálok? [[0]] Mi kerül a vonalra? [[1]]", [["leírok valamit a vonalra", "aláhúzok valamit", "bekarikázok valamit"], ["a mondat alanya", "az egész mondat", "a mondat állítmánya"]],
            "Az utasítás két kérdésre felel: <b>mit</b> írj (az alanyt) és <b>hova</b> (a vonalra).",
            { idezet: "Írd a vonalra a mondat alanyát!" })
    ],
    2: [
        () => {
            const n = valassz([4, 5, 6]), d = valassz([6, 7, 8, 9]);
            return V("<b>Ne oldd meg a feladatot!</b> Csak azt válaszd ki, melyik művelettel lehetne megoldani!", ["osztással", `${d}`, "szorzással", "kivonással"],
                `A feladat azt kérte, hogy a <b>műveletet</b> válaszd ki, nem az eredményt. ${n * d} : ${n} = ${d}, de most nem ezt kérdezték! Aki a ${d}-et jelöli be, jól számol, de nem olvasta el figyelmesen az utasítást.`,
                { idezet: `Egy dobozban ${n * d} szaloncukor van, ezt ${n} gyerek között egyenlően osztják el. Hány szaloncukrot kap egy gyerek?` });
        },
        () => {
            const ar = valassz([1600, 1800, 2200, 2500]), f = valassz([3, 4, 5]);
            return V("<b>Ne számold ki!</b> Melyik kifejezéssel lehetne kiszámolni?", [`${f} · ${ar}`, `${(f * ar).toLocaleString("hu-HU")} Ft`, `${ar} + ${f}`, `${ar} : ${f}`],
                `A feladat a <b>kifejezést</b> kérte, nem az eredményt. Az ${(f * ar).toLocaleString("hu-HU")} Ft a helyes eredmény lenne, de most nem azt kérdezték.`,
                { idezet: `Egy mozijegy ${ar} Ft. Mennyit fizet egy ${f} fős család, ha mindenki vesz jegyet?` });
        },
        S("Milyen sorrendben kell elvégezni a lépéseket?", ["Elmentem a fájlt.", "Bezárom a programot.", "Átmásolom a fájlt a Beadott mappába."],
            "A szövegben a lépések nem a végrehajtás sorrendjében szerepelnek! A <b>„mielőtt”</b> azt jelenti, hogy az a lépés jön <b>előbb</b>, amelyik utána áll a mondatban. A „csak a bezárás után” pedig a végére teszi a másolást.",
            { idezet: "Mielőtt bezárnád a programot, mentsd el a fájlt! A Beadott mappába csak a program bezárása után másold át." }),
        () => {
            const sor = veletlen(8, 15);
            return S("Milyen sorrendben kell elvégezni a lépéseket?", ["Rákattintok a D2 cellára.", "Beírom a képletet.", "Entert nyomok.", `Lehúzom a kitöltőjelet a D${sor} celláig.`],
                "A „mielőtt beírnád a képletet” azt jelenti: a kattintás van <b>előbb</b>, pedig a mondatban később szerepel.",
                { idezet: `Mielőtt beírnád a képletet, kattints a D2 cellába! A képlet beírása után nyomj Entert, majd húzd le a kitöltőjelet a D${sor} celláig.` });
        },
        () => {
            const sor = veletlen(8, 14);
            return L(OLVASD, "Először a(z) [[0]] cellába írok. Ezt írom be: [[1]]. Ezután a képletet lemásolom egészen a(z) [[2]] celláig. Ahhoz, hogy ezt meg tudjam csinálni, [[3]].",
                [["D2", "C2", `D${sor}`, `C${sor}`], ["=C2*1,27", "=D2*1,27", "=C2+1,27", "bruttó"], [`D${sor}`, `C${sor}`, "D2", `D${sor + 1}`],
                ["nem kell tudnom, mit jelent a „bruttó”, mert a szöveg megmondja a képletet", "pontosan tudnom kell, mi az a bruttó", "meg kell várnom, amíg a tanár elmagyarázza"]],
                "A szöveg pontosan megmondja, mit kell csinálni (=C2*1,27). A „bruttó” jelentését jó tudni (az ár az áfával, vagyis az adóval együtt), de <b>a feladat megoldásához most nem kell</b>. Ha elakadsz egy szónál, először nézd meg: megmondja-e a szöveg, mit kell vele csinálni?",
                { idezet: `A C oszlopban a termékek nettó ára látható. A D oszlopba számold ki a bruttó árat! A bruttó árat úgy kapod meg, hogy a nettó árat megszorzod 1,27-tel. A D2 cellába ezt írd: <code>=C2*1,27</code>, aztán másold le a képletet a D${sor} celláig.` });
        },
        () => {
            const so = veletlen(3, 9), viz = valassz([40, 45, 50, 60, 90]);
            return L(OLVASD, "Só: [[0]]. Víz: [[1]]. Ezzel keverem: [[2]]. Addig keverem, amíg [[3]]. Melegíthetem? [[4]]",
                [[`${so} g`, `${viz} g`, `${so + viz} g`], [`${viz} g`, `${so} g`, `${viz - so} g`], ["üvegbottal", "kanállal", "rázogatással"], ["a só teljesen fel nem oldódik", "habos nem lesz", "fel nem melegszik"], ["nem", "igen", "csak ha lassan oldódik"]],
                "Az utasítás végén álló „Ne melegítsd!” ugyanolyan fontos, mint az eleje. Gyakori hiba, hogy valaki elolvassa az első mondatot, és a többit már nem.",
                { idezet: `Mérj ki ${so} g konyhasót, és oldd fel ${viz} g vízben. Az oldatot üvegbottal kevergesd, amíg a só teljesen fel nem oldódik. Ne melegítsd!` });
        },
        L(OLVASD, "Kötelező kérdések: [[0]]. Így válaszolok: [[1]].",
            [["az 1., a 3. és az 5.", "mind az öt", "csak a 2. és a 4.", "csak az 1."], ["egész mondatban", "egy szóval", "rajzzal"]],
            "Ha a 2. és a 4. szorgalmi, akkor a maradék (1., 3., 5.) kötelező. A „szorgalmi” azt jelenti: nem kötelező, de megoldhatod, ha szeretnéd.",
            { idezet: "Válaszolj a kérdésekre egész mondatban! Összesen 5 kérdés van, de a 2. és a 4. csak szorgalmi." }),
        V("Te <b>nem</b> jársz emelt csoportba. Mit kell tenned a 6. feladattal?", ["Nem kötelező, de ha megoldom, plusz pontot kaphatok.", "Kötelező megoldanom.", "Nem szabad megoldanom.", "Meg kell várnom, amíg az emelt csoportosok megoldják."],
            "A mondat két részből áll: kinek kötelező (az emelt csoportosoknak), és mi van a többiekkel (plusz pontot kaphatnak). <b>Mindkét részt</b> el kell olvasni!",
            { idezet: "A dolgozat 1–5. feladatát mindenki oldja meg. A 6. feladat csak azoknak kötelező, akik emelt csoportba járnak; a többiek plusz pontot kaphatnak rá." }),
        T("Mit kell csinálnod? Jelöld be az összeset!", ["Az első sor kivételével minden sort kijelölök.", "A sorokat név szerint ábécérendbe rendezem.", "Törlöm az első sort.", "A fejlécet is kijelölöm."], [0, 1],
            "Az első mondat tilt (ne töröld), a második kér (jelöld ki a többit, és rendezd). A <b>„többi”</b> szó azt jelenti: a fejléc nélkül.",
            { idezet: "A táblázat első sorát (a fejlécet) ne töröld! Az összes többi sort jelöld ki, és rendezd őket név szerint ábécérendbe." }),
        L(OLVASD, "Hűtés: [[0]]. Vastagság: [[1]]. Forma: [[2]].",
            [["legalább fél óra (lehet több is)", "pontosan fél óra", "legfeljebb fél óra"], ["fél centi", "1 centi", "fél milliméter"], ["csillag", "kör", "szív"]],
            "A <b>„legalább”</b> azt jelenti: ennyi vagy több. A <b>„legfeljebb”</b>: ennyi vagy kevesebb. Ez a két szó a matekfeladatokban is nagyon gyakori!",
            { idezet: "A tésztát tedd a hűtőbe legalább fél órára, aztán nyújtsd ki fél centi vastagra, és szaggass belőle csillagokat." }),
        () => {
            const osz = valassz(["D", "E", "F"]), sor = veletlen(12, 20), tj = valassz([1, 2]);
            return L(OLVASD, "Függvény: [[0]]. Ide írom: [[1]]. Ennyi tizedesjegyet mutatok: [[2]].",
                [["ÁTLAG", "SZUM", "DARAB"], [`${osz}${sor}`, `${osz}1`, `${OSZLOPOK[OSZLOPOK.indexOf(osz) - 1]}${sor}`], [String(tj), String(tj + 1), "0"]],
                "Az utasítás három különböző adatot tartalmaz egy mondatban. Ha hosszú a mondat, bontsd részekre: <b>mit</b> használj, <b>hova</b> írd, <b>hogyan</b> jelenjen meg.",
                { idezet: `Számold ki a tanulók átlagpontszámát! Használd az ÁTLAG függvényt, és az eredményt ${tj} tizedesjegyre kerekítve jelenítsd meg a(z) ${osz}${sor} cellában.` });
        },
        L(OLVASD, "Hossz: [[0]]. Téma: [[1]]. Tilos: [[2]].",
            [["legalább 5 mondat", "pontosan 5 mondat", "legfeljebb 5 mondat"], ["a téli szünetem", "a nyári szünetem", "a kedvenc ünnepem"], ["a felsorolás", "a párbeszéd", "a hosszú mondatok"]],
            "A fogalmazásfeladatoknál a feltételek (hossz, téma, tiltás) megszegése pontlevonással jár, még ha a szöveg egyébként szép is.",
            { idezet: "Írj egy legalább 5 mondatos fogalmazást a téli szünetedről, de ne használj benne felsorolást!" })
    ],
    3: [
        () => {
            const h = valassz([3000, 5000, 8000, 10000]);
            const fole = h + valassz([200, 1500, 2700]), ala = h - valassz([1, 10, 100]);
            const ft = x => x.toLocaleString("hu-HU") + " Ft";
            return L(OLVASD, `Ha a bruttó ár ${ft(fole)}, ezt írom ki: [[0]]. Ha pontosan ${ft(h)}, ezt: [[1]]. Ha ${ft(ala)}, ezt: [[2]].`,
                [["drága", "olcsó", "semmit"], ["olcsó", "drága", "semmit"], ["olcsó", "drága", "semmit"]],
                `A <b>„nagyobb, mint ${ft(h)}”</b> nem ugyanaz, mint a „legalább ${ft(h)}”! Pontosan ${ft(h)} nem nagyobb önmagánál, ezért arra az „olcsó” jár. Az Excelben ez a különbség a <code>&gt;</code> és a <code>&gt;=</code> jel között.`,
                { idezet: `Az E oszlopba írd ki, hogy „drága”, ha a bruttó ár nagyobb ${ft(h)}-nál; minden más esetben azt, hogy „olcsó”. Ehhez a HA függvényt használd.` });
        },
        L("Olvasd el a feladatlap utasítását! Mit szabad és mit nem?",
            "Zöld tollal írni: [[0]]. Ceruzával szerkeszteni: [[1]]. Ceruzával megoldani egy szöveges feladatot: [[2]]. A rossz választ áthúzni és mellé írni a jót: [[3]]. Hibajavító rollert használni: [[4]]. Számológépet használni: [[5]].",
            [["nem szabad", "szabad"], ["szabad", "nem szabad"], ["nem szabad", "szabad"], ["szabad", "nem szabad"], ["nem szabad", "szabad"], ["nem szabad", "szabad"]],
            "A „csak” szó leszűkít: ceruza <b>csak</b> a szerkesztéshez. A „kék vagy fekete” kizárja a többi színt. A javításra egyetlen módot enged az utasítás: az áthúzást.",
            { idezet: "A feladatlapot kék vagy fekete tollal töltsd ki! Ceruzát csak a szerkesztési feladatnál használhatsz. Javítani csak áthúzással szabad, hibajavító (radír, roller) nem használható. Számológépet nem használhatsz. A megoldásra 45 perced van." }),
        (() => {
            const blokk = {
                id: "ecet-szoda", cim: "Kísérletleírás",
                html: "<p>A kísérlethez szükséged lesz egy kémcsőre, ecetre és szódabikarbónára. (A szódabikarbóna a konyhában is megtalálható, a sütéshez is használják.) Mielőtt bármit a kémcsőbe öntenél, vedd fel a védőszemüveget! Önts a kémcsőbe kb. 2 cm magasan ecetet. A szódabikarbónát csak azután szórd bele egy kiskanállal, hogy az ecet már a kémcsőben van. Figyeld meg, mi történik, és írd le a füzetedbe!</p>"
            };
            return () => [
                S("A kísérletleírás alapján milyen sorrendben dolgozol?", ["Felveszem a védőszemüveget.", "Ecetet öntök a kémcsőbe.", "Beleszórom a szódabikarbónát.", "Megfigyelem, mi történik.", "Leírom a füzetembe."],
                    "A „mielőtt bármit… öntenél” a szemüveget teszi az első helyre, a „csak azután” pedig a szódabikarbónát az ecet utánra – függetlenül attól, hogy milyen sorrendben szerepelnek a mondatok.", { szovegBlokk: blokk }),
                V("Melyik mondat nem kell a kísérlet elvégzéséhez?", ["A szódabikarbóna a konyhában is megtalálható, a sütéshez is használják.", "Önts a kémcsőbe kb. 2 cm magasan ecetet.", "Vedd fel a védőszemüveget!", "Figyeld meg, mi történik."],
                    "A zárójeles mondat érdekes kiegészítés, de a kísérlet nélküle is elvégezhető. A szövegekben gyakran van ilyen <b>kiegészítő információ</b> – meg kell tanulni elválasztani a lényegtől.", { szovegBlokk: blokk })
            ];
        })(),
        L("Olvasd el a levelet, és töltsd ki!", "Érkezés: [[0]]. Ha nem kér ebédet: [[1]]. A befizetés határideje: [[2]]. Kötelező: [[3]]. Nem szabad hozni: [[4]].",
            [["7:45", "8:00", "16:00"], ["csomagot kell hoznia", "2500 Ft-ot kell fizetnie", "nem jöhet a kirándulásra"], ["csütörtök", "péntek", "hétfő"], ["esőkabát", "mobiltelefon", "ebédpénz"], ["mobiltelefont", "esőkabátot", "csomagot"]],
            "A busz 8:00-kor indul, de a gyerekeket 7:45-re kérik! Az ilyen levelekben sok szám van – mindig nézd meg, <b>melyik szám mire vonatkozik</b>.",
            { idezet: "Kedves Szülők! A pénteki kirándulásra reggel 7:45-re kérjük a gyerekeket az iskola elé. A busz 8:00-kor indul, és délután 4 körül érünk vissza. Aki nem kér ebédet a szálláson, annak csomagot kell hoznia; aki kér, annak a 2500 Ft-ot csütörtökig kell befizetnie az osztályfőnöknél. Esőkabát mindenkinek kötelező, a mobiltelefon viszont maradjon otthon." }),
        () => {
            const akcios = valassz([2000, 3000, 4000]), osszes = valassz([11000, 12000, 13000]);
            const nemAkc = osszes - akcios, jar = nemAkc > 10000;
            const ft = x => x.toLocaleString("hu-HU") + " Ft";
            return V(`Kati ${ft(osszes)}-ért vásárol, ebből ${ft(akcios)} értékű akciós termék. Jár-e neki kedvezmény?`,
                jar ? [`Igen, mert a nem akciós termékek ${ft(nemAkc)}-ot érnek, ez több 10 000 Ft-nál.`, "Nem, mert akciós terméket is vett.", `Nem, mert ${ft(osszes)} nem elég.`, "Igen, mert minden vásárlásra jár."]
                    : [`Nem, mert a nem akciós termékek csak ${ft(nemAkc)}-ot érnek.`, `Igen, mert ${ft(osszes)} több 10 000 Ft-nál.`, "Igen, mert minden vásárlásra jár.", "Nem, mert akciós terméket is vett."],
                `A feltétel nem a teljes vásárlásra vonatkozik, hanem csak a <b>nem akciós</b> termékekre: ${ft(osszes)} − ${ft(akcios)} = ${ft(nemAkc)}.`,
                { idezet: "A boltban 10% kedvezmény jár, de csak akkor, ha a vásárolt nem akciós termékek együttes ára meghaladja a 10 000 Ft-ot." });
        },
        T("Kik maradnak a listában a szűrés után? Jelöld be mindet!",
            ["Bence (matek: 5, magyar: 3)", "Dani (matek: 4, magyar: 4)", "Anna (matek: 4, magyar: 5)", "Csilla (matek: 3, magyar: 4)", "Emma (matek: 5, magyar: 5)"], [0, 1],
            "Két feltételnek <b>egyszerre</b> kell teljesülnie: matekból legalább 4-es (4 vagy 5) <b>ÉS</b> magyarból nem 5-ös. Anna és Emma a második, Csilla az első feltételen bukik el.",
            { idezet: "Szűrd ki azokat a tanulókat, akik matekból legalább 4-est kaptak, de magyarból nem kaptak 5-öst!" }),
        V("Peti segített a sütésben. Legfeljebb hány darabot vehet?", ["3", "2", "1", "akármennyit"],
            "A <b>„kivéve”</b> szó után jön a kivétel: aki segített, az hármat vehet. Peti segített, tehát rá a kivétel vonatkozik.",
            { idezet: "Az ünnepi sütiből mindenki legfeljebb két darabot vehet, kivéve azokat, akik segítettek a sütésben: ők hármat is." }),
        L("Olvasd el a használati utasítást!", "Hány felületre kenem a ragasztót? [[0]] Mennyit várok az összenyomás előtt? [[1]] Mikor terhelhető teljesen? [[2]]",
            [["mindkettőre", "csak az egyikre", "egyikre sem, a kettő közé"], ["10 percet", "24 órát", "semennyit"], ["24 óra múlva", "10 perc múlva", "azonnal"]],
            "A használati utasításokban a sorrend és az időtartamok a legfontosabbak. Két különböző idő is szerepel (10 perc, 24 óra) – meg kell nézni, melyik mire vonatkozik.",
            { idezet: "Tisztítsd meg és szárítsd meg a felületeket. Vékony rétegben kend fel a ragasztót mindkét felületre, várj 10 percet, majd erősen nyomd össze őket. A ragasztás a teljes szilárdságát 24 óra alatt éri el." })
    ]
};

// =====================================================================
//  2. A LÉNYEG KIEMELÉSE
// =====================================================================
const MIKROMUANYAG = {
    id: "mikromuanyag", cim: "Mikroműanyagok",
    html: "<p>A mikroműanyagok 5 milliméternél kisebb műanyagdarabkák. Egy részük eleve kicsinek készül, például egyes kozmetikumokban, de a legtöbb nagyobb műanyag tárgyak – zacskók, palackok, szintetikus ruhák szálai – lassú aprózódásával keletkezik. Mivel a műanyag nagyon lassan bomlik le, ezek a darabkák évtizedekig megmaradnak a környezetben. Megtalálták őket a tengerekben, a sarkvidéki jégben, sőt az ivóvízben is. Hogy pontosan milyen hatással vannak az emberi szervezetre, azt a kutatók még vizsgálják.</p>"
};
const HUTO = {
    id: "huto", cim: "Hogyan hűt a hűtőszekrény?",
    html: "<p>Ha kezedre alkoholt vagy kölnit cseppentesz, hűvösnek érzed, mert a párolgáshoz hő kell, és ezt a hőt a folyadék a bőrödtől vonja el. A hűtőszekrény ugyanezt a jelenséget használja ki. A hűtő belsejében, a falakban futó csövekben egy könnyen párolgó anyag, a hűtőközeg kering. Ez a hűtőtérben elpárolog, és közben hőt von el az élelmiszerektől. A gázzá vált hűtőközeget a kompresszor – a hűtő hátulján lévő, időnként halkan zúgó gép – összenyomja, és a hűtő hátoldalán lévő csőkígyóba juttatja. Ott a gáz újra folyadékká alakul, és közben leadja a hőt a szoba levegőjének. Ezért meleg a hűtőszekrény hátulja.</p>"
};
const LENYEG = {
    1: [
        V("Melyik mondatra <b>nincs szükség</b> a kérdés megválaszolásához?", ["Peti nagyon szereti a vonatokat.", "A vonat reggel 9 órakor indult.", "Peti vonattal utazott a nagymamájához."],
            "Itt <b>nem</b> a „Hány órakor indult?” kérdésre kellett válaszolni! A feladat azt kérte, hogy jelöld be azt a mondatot, amelyik <b>felesleges</b> a kérdés megválaszolásához. A kérdés az indulás idejére kíváncsi, ehhez a „9 órakor indult” mondat <b>kell</b> – az a felesleges, hogy Peti szereti a vonatokat. Ez a felvételi egyik kedvenc csapdája: a szövegben is van egy kérdés, de neked mindig <b>a feladat utasítására</b> kell felelned.",
            { idezet: "Peti vonattal utazott a nagymamájához. A vonat reggel 9 órakor indult. Peti nagyon szereti a vonatokat.<br><b>Kérdés:</b> Hány órakor indult Peti vonata?" }),
        V("Melyik a legjobb cím ehhez a rövid szöveghez?", ["Hogyan telel a sün?", "A sünök tüskéi", "Az ősz színei", "Mit eszik a sün nyáron?"],
            "Mindhárom mondat azt írja le, hogyan készül fel a sün a télre, és hol tölti azt. A jó cím a <b>szöveg egészét</b> fedi le, nem csak egy részletét.",
            { idezet: "A sünök télen téli álmot alszanak. Ősszel sokat esznek, hogy legyen elég tartalékuk. Egy avarkupacban vagy farakás alatt húzzák meg magukat egészen tavaszig." }),
        V("Mi a legfontosabb <b>új</b> információ ebben az üzenetben?", ["Holnap 8:55-re kell jönni, mert elmarad az első óra.", "Kell a tornacucc.", "Az ebédbefizetés a szokásos módon megy.", "Holnap van tesióra."],
            "Az ebédbefizetés „a szokásos módon” megy – ez nem új. A tornacucc emlékeztető. Az igazi újdonság, ami nélkül rossz időben érkeznél, a 8:55.",
            { idezet: "Holnap elmarad az első óra, ezért mindenki 8:55-re jöjjön! A tornacuccot ne felejtsétek el! Az ebédbefizetés a szokásos módon megy." }),
        () => {
            const a = veletlen(10, 20), k = veletlen(3, 9), e = veletlen(2, a - 3);
            return V("Melyik adatra <b>nincs szükség</b> a feladat megoldásához?", [`${k} körte`, `${a} alma`, `${e} alma`],
                `Nem azt kellett kiszámolni, hány alma maradt (az ${a - e} lenne), hanem azt kellett bejelölni, melyik adat <b>felesleges</b>. A kérdés csak az almákról szól, ezért a körték száma nem kell. A felvételin is előfordul felesleges adat – ne használd fel csak azért, mert ott van!`,
                { idezet: `Egy kosárban ${a} alma és ${k} körte van. Anna megevett ${e} almát. Hány alma maradt a kosárban?` });
        },
        V("A szöveg szerint miért forr a hegyen alacsonyabb hőmérsékleten a víz?", ["Mert ott kisebb a légnyomás.", "Mert ott hidegebb van.", "Mert ott tisztább a víz.", "Mert ott nagyobb a légnyomás."],
            "A második mondat <b>„ezért”</b> szava köti össze az okot és a következményt: kisebb a légnyomás → ezért alacsonyabb hőmérsékleten forr. Az „ezért”, „mert”, „ugyanis” szavak után mindig fontos dolog jön!",
            { idezet: "A víz 100 °C-on forr, ha a légnyomás normál értékű. Magas hegyeken a légnyomás kisebb, ezért ott a víz alacsonyabb hőmérsékleten forr." }),
        T("Melyik két rész mondja meg a legtöbbet arról, <b>mit kell kiszámolni</b> és <b>miből</b>?", ["a téglalap kerületét", "4 cm és 7 cm", "Számítsd ki", "ha az oldalai"], [0, 1],
            "A kérdés: <b>kerület</b> (és nem terület!). Az adatok: <b>4 cm és 7 cm</b>. A „Számítsd ki” minden feladatban ott van, abból még nem derül ki, mit kell csinálni.",
            { idezet: "Számítsd ki a téglalap kerületét, ha az oldalai 4 cm és 7 cm hosszúak!" }),
        () => {
            const n = valassz([24, 27, 30]), osz = valassz([[3, "harmada"], [6, "hatoda"]].filter(x => n % x[0] === 0));
            return V("Mit kérdez a feladat?", ["a NEM szemüveges tanulók számát", "a szemüveges tanulók számát", "az osztály létszámát", "hogy hányad részük szemüveges"],
                `Figyelj a <b>NEM</b> szóra! Aki a szemüvegesek számát (${n / osz[0]}) írja le, elveszíti a pontot, pedig jól számolt. A helyes válasz: ${n} − ${n / osz[0]} = ${n - n / osz[0]}.`,
                { idezet: `Egy ${n} fős osztályban a tanulók ${osz[1]} szemüveges. Hány tanuló NEM szemüveges?` });
        },
        L("Mi ennek a mondatnak a lényege?", "Az osztály idén [[0]] szeretne lenni.", [["az első", "a második", "a harmadik"]],
            "A „de” szó után jön a lényeg: <b>idén</b> szeretnék megnyerni, vagyis elsők lenni. A tavalyi második hely csak előzmény.",
            { idezet: "A tavalyi versenyen a mi osztályunk lett a második, de idén szeretnénk megnyerni." }),
        V("Melyik adat <b>felesleges</b> a kérdés megválaszolásához?", ["12 vásárló állt sorban", "3 tábla csokit vett", "egy tábla 450 Ft volt"],
            "Nem azt kellett kiszámolni, mennyit fizetett Lili (az 1350 Ft lenne)! A feladat azt kérte, hogy keresd meg a <b>felesleges</b> adatot. A sorban álló vásárlók száma semmit nem változtat azon, mennyit fizet Lili.",
            { idezet: "Lili 3 tábla csokit vett a boltban, egy tábla 450 Ft volt. A pénztárnál 12 vásárló állt sorban.<br><b>Kérdés:</b> Mennyit fizetett Lili?" }),
        V("Hányadik mondatban van a válasz a kérdésre? (Nem a választ kell kiválasztanod!)", ["a (2.) mondatban", "17:30-kor", "az (1.) mondatban", "a (3.) mondatban"],
            "A feladat azt kérdezte, <b>hányadik mondatban</b> van a válasz – nem azt, hogy mikor nyitják a kapukat. Aki a „17:30-kor”-t jelölte be, jól olvasta ki az adatot, de nem arra felelt, amit a feladat kért.",
            { idezet: "(1) A koncert 18 órakor kezdődik. (2) A kapunyitás 17:30-kor lesz. (3) A belépés ingyenes.<br><b>Kérdés:</b> Mikor nyitják a kapukat?" }),
        V("Hány különböző dolgot kell megadnod a válaszodban?", ["3", "1", "2", "4"],
            "Számold meg, mit kér a feladat: <b>1.</b> a területet, <b>2.</b> a kerületet, <b>3.</b> hogy a kettő közül melyik a nagyobb szám. A felkiáltójeles mondatban két kérés is van, a kérdőjeles mondat a harmadik! Ha csak a területet írod le, a pontok kétharmadát elveszíted.",
            { idezet: "Számold ki a téglalap területét és kerületét, ha oldalai 3 cm és 5 cm hosszúak! Melyik a nagyobb szám?" })
    ],
    2: [
        V("Melyik mondat foglalja össze a legjobban a szöveget?", [
            "A szelektív gyűjtés segít újrahasznosítani a hulladékot, de csak akkor, ha a hulladék tiszta.",
            "A pizzásdobozt nem szabad a papírgyűjtőbe dobni.",
            "Magyarországon mindenhol külön gyűjtik a hulladékot.",
            "A szelektív gyűjtés teljesen megoldja a hulladék problémáját."],
            "A második válasz csak egy példát emel ki (túl szűk). A harmadik hamis: a szöveg szerint „egyre több helyen”, nem mindenhol. A negyedik túloz: a szöveg ilyet nem állít. A jó összefoglaló a <b>fő gondolatot és a fontos feltételt</b> is tartalmazza.",
            { idezet: "Magyarországon egyre több helyen gyűjtik külön a papírt, a műanyagot és az üveget. A szelektíven gyűjtött hulladékból új termékek készülhetnek, így kevesebb nyersanyagot kell kitermelni. Ez azonban csak akkor működik, ha a hulladék tiszta: a zsíros pizzásdoboz például már nem hasznosítható papírként." }),
        V("Melyik mondat foglalja össze a legjobban a szöveget?", [
            "A kamaszoknak sok alvás kell, mert az segíti a tanulást, a lefekvés előtti képernyőzés pedig késleltetheti az elalvást.",
            "A képernyő fénye tönkreteszi a szemet.",
            "Aki sokat alszik, mindig jó jegyeket kap.",
            "A felnőtteknek 8–10 óra alvásra van szükségük."],
            "A második válasz olyat állít, ami nincs a szövegben. A harmadik túloz („mindig”). A negyedik összekeveri a kamaszokat a felnőttekkel. Vigyázz a <b>túlzó szavakra</b> (mindig, soha, mindenki) a válaszlehetőségekben!",
            { idezet: "A kamaszoknak éjszakánként 8–10 óra alvásra van szükségük. Alvás közben az agy rendezi a nap során tanultakat, ezért aki keveset alszik, nehezebben tanul. A lefekvés előtti képernyőhasználat késleltetheti az elalvást, mert a kijelző fénye megzavarja a szervezet belső óráját." }),
        V("Melyik mondat a bekezdés fő gondolata?", ["(1)", "(2)", "(3)", "(4)"],
            "Az (1) mondat egy általános állítás, a többi ezt bizonyítja vagy részletezi. Ezt hívjuk <b>témamondatnak</b> – gyakran a bekezdés elején áll.",
            { idezet: "(1) A kórusban éneklés sokkal több, mint zene. (2) A kórustagoknak figyelniük kell egymásra, különben szétesik a hangzás. (3) Meg kell tanulniuk alkalmazkodni, és vállalni a felelősséget a közös produkcióért. (4) Nem véletlen, hogy sokan a kórusban szerzik életük legjobb barátait.", kever: false }),
        L("Emeld ki a lényeget a hosszú üzenetből!", "Kötelező hozni: [[0]]. Mikor? [[1]] Mire kell? [[2]] Nem kötelező: [[3]].",
            [["üres befőttesüveg", "nagyító", "semmi"], ["kedden", "hétfőn", "a hétvégén"], ["a kristálynövesztéshez", "a projekthét megnyitójához", "ebédhez"], ["nagyító", "befőttesüveg", "kísérleti eszközök"]],
            "A hosszú üzenetekben a lényeg sokszor a közepén van, kedves töltelékszövegek között („Mint tudjátok…”, „Jó pihenést…”). Keresd a <b>kötelező</b>, <b>kell</b>, <b>hozzatok</b> szavakat!",
            { idezet: "Sziasztok! Mint tudjátok, jövő héten lesz a projekthét, amit már nagyon várunk. Sokan kérdeztétek, mit kell hozni. Nos, a legfontosabb, hogy kedden mindenki hozzon magával egy üres befőttesüveget, mert abban készítjük el a kristálynövesztő kísérletet. Ezenkívül, ha van otthon, hozhattok nagyítót is, de ez nem kötelező. Jó pihenést a hétvégére!" }),
        V("Melyik a legjobb rövid összefoglalás?", ["Jelentkezz ki (de ne kapcsold ki a gépet), és told be a széked.", "Kapcsold ki a gépet, és told be a széked.", "Told be a székedet, és maradj bejelentkezve.", "Ha végeztél, szólj a tanárnak."],
            "Két teendő van: kijelentkezés és a szék visszatolása – és egy tiltás (ne kapcsold ki). A második válasz épp a tiltott dolgot kéri!",
            { idezet: "Ha végeztél a feladattal, ne kapcsold ki a számítógépet, hanem jelentkezz ki, és told vissza a széked az asztal alá." }),
        S("Rendezd a víz körforgásának lépéseit a szöveg alapján!", ["A Nap felmelegíti a tengerek vizét.", "A víz elpárolog.", "A pára a magasban lehűl, és felhő lesz belőle.", "A felhőből eső vagy hó hullik.", "A víz a folyókon át visszajut a tengerbe."],
            "A szöveg a végével kezdi! Az időrendet a <b>„mielőtt”</b>, „végül”, „így születik” kifejezések segítenek kibogozni.",
            { idezet: "A felhőből végül eső vagy hó hullik, és a víz a folyókon át visszajut a tengerbe. Mielőtt azonban felhő lenne belőle, a víznek el kell párolognia: ezt a Nap melege okozza, amikor felmelegíti a tengerek vizét. A felszálló pára a magasban lehűl, és apró cseppekké sűrűsödik – így születik a felhő." }),
        () => {
            const n = valassz([80, 120, 160, 200]), nap = valassz([10, 15, 20]);
            return L("Emeld ki a lényeget!", "Egy nap ennyi zselés készül: [[0]]. Ennyi napig: [[1]]. A kérdés: [[2]]. Kell-e tudni, hogy a többi marcipános? [[3]]",
                [[`${n / 4}`, `${n}`, `${n * 3 / 4}`, `${n / 2}`], [`${nap}`, `${nap - 1}`, "31"], ["összesen hány zselés szaloncukor készül", "összesen hány szaloncukor készül", "hány marcipános készül naponta"], ["nem kell", "igen, kell"]],
                `December 1-jétől ${nap}-ig az ${nap} nap (mindkét napot beleszámolva). A negyed ${n} = ${n / 4}. A marcipános mondat felesleges adat. (A válasz egyébként ${n / 4} · ${nap} = ${n / 4 * nap}.)`,
                { idezet: `Egy cukrászda karácsony előtt naponta ${n} szaloncukrot készít. A szaloncukrok negyedét zselével, a többit marcipánnal töltik. A cukrászda december 1-jétől ${nap}-ig minden nap nyitva tart. Hány zselés szaloncukor készül összesen ebben az időszakban?` });
        },
        V("Melyik kérdésre <b>nem</b> ad választ a szöveg?", ["Milyen hőmérsékletű volt a víz?", "Mennyi cukrot oldottunk fel?", "Mennyi ideig kevertük az oldatot?", "Mennyi vizet használtunk?"],
            "A szövegből kiderül a cukor tömege (20 g), a víz tömege (180 g) és a keverés ideje (5 perc). A víz hőmérsékletéről viszont egy szó sincs. Most azt kellett megtalálni, amire <b>nincs</b> válasz – figyelj a „nem” szóra a kérdésben!",
            { idezet: "A kísérlethez 20 g cukrot oldottunk fel 180 g vízben, és az oldatot 5 percig kevergettük, amíg teljesen át nem látszott." }),
        V("Melyik mondat felesleges <b>a feladat megoldásához</b>?", ["A kórus tavaly is fellépett ezen a koncerten.", "A kórusban 32-en énekelnek.", "Minden kórustag 2 jegyet kaphat a családjának.", "A díszteremben 220 hely van."],
            "Nem azt kellett kiszámolni, hány hely marad (220 − 32 · 2 = 156)! A feladat azt kérte, hogy jelöld meg a <b>felesleges</b> mondatot. Ahhoz, hogy hány hely marad, kell a létszám, a jegyek száma és a terem mérete – a tavalyi fellépés nem kell.",
            { idezet: "A kórusban 32-en énekelnek. A kórus tavaly is fellépett ezen a koncerten. Minden kórustag 2 jegyet kaphat a családjának. A díszteremben 220 hely van.<br><b>Kérdés:</b> Hány hely marad a többi nézőnek, ha minden kórustag elkéri mindkét jegyét?" })
    ],
    3: [
        [
            SAJAT("Foglald össze <b>1–2 mondatban, a saját szavaiddal</b>: mik a mikroműanyagok, honnan származnak, és miért jelentenek gondot?",
                "A mikroműanyagok 5 mm-nél kisebb műanyagdarabkák, amelyek főleg nagyobb műanyag tárgyak aprózódásából keletkeznek. Mivel nagyon lassan bomlanak le, szinte mindenhová eljutnak – még az ivóvízbe is –, és hogy ez hogyan hat ránk, azt még kutatják.",
                ["Leírtam, mik ezek (nagyon kicsi műanyagdarabkák).", "Leírtam, honnan származnak.", "Leírtam, miért gond (lassan bomlanak le, mindenhol ott vannak).", "A saját szavaimmal írtam, nem másoltam ki a mondatokat."], { szovegBlokk: MIKROMUANYAG }),
            V("Melyik állítás <b>NEM</b> szerepel a szövegben?", ["A mikroműanyagok biztosan megbetegítik az embert.", "Az ivóvízben is találtak mikroműanyagot.", "Egyes kozmetikumokban eleve apró műanyagdarabok vannak.", "A szintetikus ruhák szálaiból is keletkezhet mikroműanyag."],
                "A szöveg épp azt mondja, hogy a hatásukat <b>még vizsgálják</b> – vagyis nem tudjuk biztosan. A „biztosan” szó itt csapda.", { szovegBlokk: MIKROMUANYAG })
        ],
        [
            SAJAT("Magyarázd el <b>2–3 mondatban, a saját szavaiddal</b>, egy ötödikesnek is érthetően: hogyan hűt a hűtő, és miért meleg a hátulja?",
                "A hűtő csöveiben egy könnyen párolgó anyag kering. Amikor ez bent elpárolog, hőt von el az ételektől – mint amikor a bőrünkön elpárolgó kölni hűt. Hátul a kompresszor összenyomja, ott újra folyadék lesz, és a hőt kiadja a szobába, ezért meleg a hűtő hátulja.",
                ["Leírtam, hogy a párolgás hőt von el.", "Leírtam, hogy a hő a hűtő hátulján távozik.", "Egy ötödikes is megértené.", "Nem másoltam ki szó szerint a mondatokat."], { szovegBlokk: HUTO }),
            V("Mi a szöveg szerint a hasonlóság a kölni és a hűtőszekrény között?", ["Mindkettőnél a párolgás von el hőt.", "Mindkettő illatos.", "Mindkettőben kompresszor van.", "Mindkettő melegít."],
                "A szöveg az elején egy hétköznapi példával (kölni) magyarázza meg, mi történik a hűtőben. Ez gyakori szövegépítési fogás: <b>ismerős példa → új jelenség</b>.", { szovegBlokk: HUTO }),
            L("Egészítsd ki a folyamatot a szöveg alapján!", "A hűtőtérben a hűtőközeg [[0]], és közben hőt [[1]]. A kompresszor a gázt [[2]]. A hátoldalon a gáz [[3]], és a hőt [[4]].",
                [["elpárolog", "megfagy", "felrobban"], ["von el az élelmiszerektől", "ad át az élelmiszereknek", "termel"], ["összenyomja", "kiengedi", "lehűti"], ["újra folyadék lesz", "elpárolog", "eltűnik"], ["a szoba levegőjének adja le", "a hűtőtérbe viszi vissza", "eltárolja"]],
                "", { szovegBlokk: HUTO })
        ],
        V("Melyik összefoglaló a legpontosabb?", [
            "Kodály és Bartók falvakban gyűjtötték és rögzítették a népdalokat, hogy ne vesszenek el; Kodály szerint a gyerekeknek a népdalokon keresztül kell megtanulniuk a zene nyelvét.",
            "Kodály Zoltán fonográfot épített, hogy felvegye a népdalokat.",
            "Bartók Béla találta ki a Kodály-módszert.",
            "A 20. század elején a falvakban már senki sem énekelt népdalokat."],
            "A második válasz félreérti a szöveget (nem építették, hanem használták a fonográfot). A harmadik összekeveri a neveket. A negyediket a szöveg nem állítja (csak azt, hogy a népdalok eltűnhetnek).",
            { idezet: "Kodály Zoltán Bartók Bélával együtt a 20. század elején falvakat járt be, és fonográffal rögzítette a népdalokat. Úgy gondolták, hogy a népzene egy közösség közös kincse, amely eltűnhet, ha senki sem jegyzi le. Kodály később azt is fontosnak tartotta, hogy a gyerekek az iskolában a saját népdalaikon keresztül tanulják meg a zene nyelvét – ebből az elgondolásból született a róla elnevezett zenepedagógiai módszer." }),
        T("Mi következik a szövegből? Jelöld be mindet!", ["Éjszaka az akkumulátorban tárolt energiát lehet használni.", "Borús napon kevesebb áram termelődik, mint napsütésben.", "A napelem télen egyáltalán nem működik.", "Az akkumulátor éjszaka áramot termel."], [0, 1],
            "A „következik” azt jelenti: ki lehet találni a szövegből, akkor is, ha szó szerint nincs benne. A harmadikra a szövegben nincs alap. A negyedik hamis: az akkumulátor nem termel, hanem <b>tárol</b>.",
            { idezet: "A napelem a napfény energiáját közvetlenül elektromos árammá alakítja. Borús időben is termel, de jóval kevesebbet, éjszaka pedig egyáltalán nem. Ezért a napelemes rendszerekhez gyakran akkumulátort is kötnek, amely a nappal megtermelt fölösleget tárolja." }),
        L("Tény vagy vélemény?", "A Balaton Közép-Európa legnagyobb tava. → [[0]]<br>A Balaton a legszebb hely nyáron. → [[1]]<br>Szerintem túl drágák a szállások. → [[2]]<br>A Balaton átlagos mélysége körülbelül 3 méter. → [[3]]<br>A balatoni nyaralás a legjobb program egy család számára. → [[4]]",
            [["tény", "vélemény"], ["vélemény", "tény"], ["vélemény", "tény"], ["tény", "vélemény"], ["vélemény", "tény"]],
            "A <b>tény</b> ellenőrizhető (megmérhető, utánanézhető). A <b>vélemény</b> valakinek az ízlése, értékítélete – ezt sokszor jelzi a „szerintem”, „legszebb”, „legjobb”, „túl”."),
        S("Rendezd az érvelés mondatait logikus sorrendbe!", [
            "Sok diák úgy gondolja, hogy a felvételire elég az utolsó héten készülni.",
            "A kutatások azonban azt mutatják, hogy amit rövid idő alatt zsúfolunk be, azt gyorsan el is felejtjük.",
            "Ha viszont hetekig, naponta egy kicsit gyakorolunk, a tudás tartósan megmarad.",
            "Érdemes tehát már most elkezdeni a rendszeres gyakorlást."],
            "Egy érvelés gyakran így épül fel: <b>egy elterjedt vélemény → ellenérv („azonban”) → a jobb megoldás („viszont”) → következtetés („tehát”)</b>. A kötőszavak megmutatják a mondatok helyét!")
    ]
};

// =====================================================================
//  3. ISMERETLEN SZAVAK
// =====================================================================
const SZOJELENTES = {
    1: [
        V("Mit jelent itt az <b>„elmarad”</b>?", ["nem tartják meg", "később indul", "hátul halad", "lassan halad"], "A szövegkörnyezet segít: ha a kirándulás „elmarad”, akkor nem lesz megtartva.", { idezet: "Az igazgató kihirdette, hogy a holnapi kirándulás elmarad." }),
        V("Mit jelent a <b>„kb.”</b>?", ["körülbelül", "kilóban", "kötelezően", "kevesebb, mint"], "A kb. a körülbelül rövidítése. Ha a recept „kb.”-t ír, nem kell milliméterre pontosan mérni.", { idezet: "A recept szerint a tésztát kb. 3 mm vastagra kell kinyújtani." }),
        V("Mit jelent a <b>„tilos”</b>?", ["nem szabad", "kötelező", "szabad, ha akarod", "ajánlott"], "A tilos = nem szabad. Ennek az ellentéte a kötelező (muszáj), a kettő között van a „szabad” (lehet, de nem muszáj).", { idezet: "Tilos a dolgozat közben a mobiltelefont használni." }),
        V("Mit jelent az <b>„egyénileg”</b>?", ["mindenki egyedül", "párban", "csoportban", "a tanárral közösen"], "Egyénileg = egyedül, önállóan. Az ellentéte: párban, csoportban.", { idezet: "A feladatot egyénileg oldjátok meg!" }),
        V("Mit kell tenned, ha a feladat azt írja: <b>„kerekítsd egész számra”</b>?", ["Leírom a hozzá legközelebbi egész számot.", "Körberajzolom.", "Megszorzom kettővel.", "Leírom az összes tizedesjegyet."], "Kerekítés: a 7,6-ból 8 lesz, a 7,3-ból 7. Az 5-től felfelé kerekítünk. A matekfeladatokban nagyon gyakori kérés!", { idezet: "A kapott összeget kerekítsd egész számra!" }),
        L("Mit jelentenek a rövidítések?", "pl. = [[0]] · stb. = [[1]] · db = [[2]] · ill. = [[3]]",
            [["például", "pontosan", "plusz"], ["és így tovább", "stabil", "sorban"], ["darab", "deciméter", "dobás"], ["illetve", "illik", "illusztráció"]],
            "Ezek a rövidítések a feladatlapokon is gyakran előfordulnak – érdemes biztosan tudni őket."),
        V("Mit kell tenned, ha ezt látod: <b>„Indokold a válaszodat!”</b>", ["Leírom, miért gondolom azt, amit válaszoltam.", "Csak a választ írom le.", "Kihúzom a rossz válaszokat.", "Rajzot készítek."], "Indokolni = megmondani, <b>miért</b>. A felvételin az indoklás nélküli választ sokszor nem fogadják el teljes pontértékkel!"),
        V("Mit jelent a <b>„kakukktojás”</b>?", ["ami nem illik a többi közé", "a legnagyobb szám", "egy igazi tojás", "a helyes válasz"], "A kakukk a tojását más madár fészkébe rakja, ahol az „kilóg” a többi közül. Innen a kifejezés: ami nem illik a sorba.", { idezet: "Húzd át a kakukktojást: alma, körte, répa, szilva!" }),
        V("Mit jelent a <b>„satírozd be”</b>?", ["Színezd ki teljesen.", "Húzd át.", "Karikázd be.", "Radírozd ki."], "Satírozni = sűrű vonalakkal kitölteni, beszínezni. Teszteknél (pl. válaszlapon) gyakran ezt kérik.", { idezet: "Satírozd be a helyes válasz melletti kört!" }),
        V("Mit jelent az <b>„érvényes”</b>?", ["arra vonatkozik, akkor számít", "tilos", "nagyon fontos", "új"], "Ha valami érvényes, akkor „él”, számít. Egy jegy, bérlet, szabály is lehet érvényes vagy lejárt.", { idezet: "Ez a szabály csak a hét első felére érvényes." })
    ],
    2: [
        V("Mit jelent a <b>bruttó ár</b>?", ["az ár az adóval (áfával) együtt", "az ár adó nélkül", "a kedvezményes ár", "a szállítás díja"],
            "<b>Nettó</b> = adó nélkül, <b>bruttó</b> = adóval együtt. Magyarországon a legtöbb terméknél az áfa 27%, ezért szorozzuk a nettót 1,27-tel. A bolti árak mindig bruttó árak."),
        V("Nem tudod, mi az a kerület. Mit csinálj?", ["Elolvasom a zárójeles részt, mert az elmagyarázza.", "Kihagyom a feladatot.", "Kiszámolom a területet helyette.", "Leírom, hogy nem tanultuk."],
            "A szöveg sokszor <b>maga magyarázza meg</b> az ismeretlen szót – zárójelben, gondolatjel után, vagy a következő mondatban. Mielőtt feladod, keresd meg!",
            { idezet: "Számold ki a téglalap kerületét! (A kerület a téglalap oldalainak összege.)" }),
        L("Mit jelent a <b>„mérleg”</b> szó az egyes mondatokban?",
            "A kémiaórán a mérlegen 5 g sót mértünk ki. → [[0]]<br>Az egyenlet olyan, mint egy mérleg: a két oldalnak egyensúlyban kell lennie. → [[1]]<br>Január elején megvontam az elmúlt év mérlegét. → [[2]]",
            [["tömegmérő eszköz", "összegzés, értékelés", "hasonlat az egyensúlyra"], ["hasonlat az egyensúlyra", "tömegmérő eszköz", "összegzés, értékelés"], ["összegzés, értékelés", "tömegmérő eszköz", "hasonlat az egyensúlyra"]],
            "Ugyanannak a szónak több jelentése is lehet (<b>többjelentésű szó</b>). Hogy melyikről van szó, azt mindig a mondat többi része dönti el."),
        V("Mit kell tenned?", ["Annyi vizet adok hozzá, hogy a térfogata kétszer akkora legyen.", "Kétszer annyi sót teszek bele.", "Kiöntöm a felét.", "Kétszer megkeverem."],
            "Hígítani = vizet (oldószert) adni hozzá, hogy kevésbé legyen tömény. „Kétszeresére” = a térfogata a duplája legyen. Az oldott anyag mennyisége nem változik, csak több vízben oszlik el.",
            { idezet: "Az oldatot hígítsd a kétszeresére!" }),
        V("A mondat alapján mire jó az <b>indikátor</b>?", ["A színével megmutatja, hogy lúgos-e az oldat.", "Felmelegíti az oldatot.", "Lúgossá teszi az oldatot.", "Eltünteti az oldat színét."],
            "Akkor is kitalálhatod, ha még nem tanultad: ha lúgos oldatban <b>színt vált</b>, akkor a színéből látszik, lúgos-e. Az indikátor szó jelentése is ez: jelző.",
            { idezet: "A fenolftalein indikátor lúgos oldatban rózsaszínre színeződik." }),
        V("Mit jelent a <b>„megtérül”</b>?", ["visszajön az elköltött pénz", "visszafordul", "lebomlik", "újrakezdődik"],
            "Ha egy beruházás (pl. napelem) megtérül, akkor az általa megspórolt vagy megkeresett pénz visszahozza az árát.",
            { idezet: "A napelemek ára a megspórolt áramdíjból várhatóan hét év alatt térül meg." }),
        V("Mit jelent a <b>„mérsékelt”</b>?", ["nem túl erős", "nagyon erős", "hideg", "változó irányú"], "Mérsékelt = közepes, nem túlzott. Az időjárás-jelentésben gyakran hallod: mérsékelt szél, mérsékelt hőmérséklet.", { idezet: "Az előrejelzés szerint holnap mérsékelt szél várható." }),
        V("Mit jelent a <b>„nevezési határidő”</b>?", ["Eddig a napig lehet jelentkezni.", "Ezen a napon van a verseny.", "Ekkor hirdetnek eredményt.", "Ettől a naptól lehet jelentkezni."], "Nevezni = jelentkezni egy versenyre. A határidő az utolsó nap, ameddig még lehet.", { idezet: "A versenyre a nevezési határidő december 15." }),
        V("Melyik szóval cserélhető fel a <b>„meglepő”</b> ebben a mondatban?", ["váratlan", "unalmas", "veszélyes", "sikeres"], "Szinonima = rokon értelmű szó. A meglepő az, amire nem számítottunk: váratlan.", { idezet: "A kísérlet eredménye meglepő volt." }),
        V("Mit jelent itt a <b>„részlet”</b>?", ["a teljes összeg egy része, amelyet külön fizetnek ki", "egy apró dolog", "egy kép kis darabja", "egy késedelmi díj"], "A „részlet” szónak több jelentése is van; itt a pénzhez kapcsolódik: két részletben = két alkalommal, két részre bontva.", { idezet: "A tábor díját két részletben kell kifizetni: az elsőt januárban, a másodikat áprilisban." })
    ],
    3: [
        V("Mit jelent a mondat?", ["Nem olyan egyszerű, mint amilyennek első ránézésre tűnik.", "Nagyon könnyű feladat.", "Tejtermékekről szól.", "Teljesen hibás a feladat."], "Szólás: „nem fenékig tejfel” = van benne nehézség, kellemetlenség is.", { idezet: "Ez a feladat nem fenékig tejfel." }),
        V("Mikor mondjuk: <b>„két legyet üt egy csapásra”</b>?", ["Ha egyetlen cselekvéssel két dolgot is elintéz.", "Ha kétszer próbálkozik.", "Ha párban dolgozik.", "Ha két hibát vét."], "Példa: ha a boltba menet bedobod a levelet is a postaládába, két legyet ütsz egy csapásra."),
        L("Mit jelent az <b>„olvas”</b> ige a különböző igekötőkkel?", "Olvasd át a dolgozatot beadás előtt! → [[0]]<br>Olvasd fel a verset az osztálynak! → [[1]]<br>Olvasd le a hőmérőről a hőmérsékletet! → [[2]]",
            [["nézd végig még egyszer, ellenőrizd", "olvasd hangosan", "nézd meg rajta az értéket"], ["olvasd hangosan", "nézd végig még egyszer, ellenőrizd", "nézd meg rajta az értéket"], ["nézd meg rajta az értéket", "olvasd hangosan", "nézd végig még egyszer, ellenőrizd"]],
            "Az <b>igekötő</b> (át-, fel-, le-) megváltoztatja az ige jelentését. A feladatlapokon ezért kell figyelni rájuk!"),
        V("Mit jelent a mondat?", ["Mindent egyetlen lehetőségre kockáztattak.", "Mindent felírtak egy papírra.", "Egy kártyalapot választottak.", "Feladták a versenyt."], "„Mindent egy lapra tesz fel” = mindent egyetlen esélyre épít, nagy kockázatot vállal. A kártyajátékból ered.", { idezet: "A csapat mindent egy lapra tett fel a döntőben." }),
        L("Mit jelent az <b>„old”</b> ige ezekben a mondatokban?", "A só jól oldódik vízben. → [[0]]<br>Oldd meg a feladatot! → [[1]]<br>Oldd ki a cipőfűződet! → [[2]]",
            [["eloszlik a vízben (mint a cukor a teában)", "megtalálja a megoldást", "kibogoz"], ["megtalálja a megoldást", "eloszlik a vízben (mint a cukor a teában)", "kibogoz"], ["kibogoz", "megtalálja a megoldást", "eloszlik a vízben (mint a cukor a teában)"]],
            "Az old ige is többjelentésű. Kémiából fontos: az <b>oldódás</b> során az anyag részecskéi szétoszlanak a vízben – ezért „tűnik el” a só, pedig ott van (meg is kóstolhatod)."),
        V("A mondatból mire lehet következtetni: mi az a <b>komponens</b>?", ["az elegy egyik összetevője", "egy laboratóriumi eszköz", "a hőmérséklet", "az elválasztás ideje"], "Ha az elegynek „két komponense” van, amit szétválasztunk, akkor a komponens csak az egyik összetevő lehet. Ez a <b>szövegkörnyezetből való következtetés</b>.", { idezet: "Az elegy két komponensét desztillációval választjuk szét." }),
        V("Mit jelent a <b>„stagnál”</b>?", ["nem változik lényegesen", "gyorsan nő", "hirtelen csökken", "eltűnik"], "Stagnál = egy helyben áll, nem halad. (Az álló, nem folyó vizet is stagnáló víznek hívják.)", { idezet: "A cég bevétele az elmúlt évben stagnált." }),
        V("Mit jelent az <b>„elengedhetetlen”</b>?", ["feltétlenül szükséges", "lehetetlen", "nem fontos", "tilos"], "Szó szerint: nem lehet elengedni = nem lehet nélküle. Vigyázz, a „-hetetlen” végű szavak sokszor tagadást rejtenek!", { idezet: "Elengedhetetlen, hogy a kísérlet minden lépését pontosan kövesd." }),
        V("Mit kérnek tőled?", ["Gondold végig a két lehetőség előnyeit és hátrányait.", "Mérd meg a tömegüket.", "Válaszd a nehezebbet.", "Írd le mindkettőt."], "Mérlegelni = mint egy mérlegen: összevetni, melyik oldal „nehezebb”, vagyis melyik mellett szól több érv.", { idezet: "Mérlegeld, melyik megoldás a jobb, és indokold a döntésedet!" }),
        V("Mit jelent a <b>„burkoltan”</b>?", ["nem mondja ki nyíltan, de érezhető", "nagyon hangosan", "egyértelműen kimondva", "egyáltalán nem"], "Burkolt = becsomagolt, rejtett. Szövegértési feladatokban gyakran kérdezik, mit fejez ki egy szöveg <b>burkoltan</b>, „a sorok között”.", { idezet: "A szereplő burkoltan utal arra, hogy fél a vizsgától." })
    ]
};

// =====================================================================
//  4. SZÖVEGÉRTÉS (olvasmányok + kérdések)
// =====================================================================
const OLVASMANYOK = {
    1: [
        {
            id: "so", cim: "Miért sózzák télen az utakat?",
            html: `<p>Télen, amikor fagy, a nedves út jeges és csúszós lesz. Ezért az utakat gyakran sóval szórják fel. A só és a jég találkozásakor sós víz keletkezik, a sós víz pedig nem 0 °C-on fagy meg, mint a tiszta víz, hanem csak alacsonyabb hőmérsékleten. Így a jég elolvad, és nem képződik új.</p>
                <p>Nagyon hidegben azonban – körülbelül −10 °C alatt – a só már alig segít. Ilyenkor homokot vagy apró zúzott követ szórnak ki, ami nem olvasztja el a jeget, de érdesebbé teszi a felületet, így kevésbé csúszik.</p>
                <p>A sónak hátránya is van: árt a fáknak és a növényeknek, és rozsdásodást okoz az autókon.</p>`,
            kerdesek: [
                IH("A tiszta víz 0 °C-on fagy meg.", "i", "Az első bekezdés ezt írja: „nem 0 °C-on fagy meg, mint a tiszta víz” – vagyis a tiszta víz 0 °C-on fagy."),
                IH("−20 °C-ban a só nagyon jól olvasztja a jeget.", "h", "−10 °C alatt a só „már alig segít”, a −20 °C pedig jóval hidegebb ennél."),
                IH("A homok elolvasztja a jeget.", "h", "A szöveg kifejezetten azt írja, hogy a homok „nem olvasztja el a jeget”, csak érdesebbé teszi a felületet."),
                IH("A legtöbb városban több sót használnak, mint homokot.", "n", "Erről a szöveg nem ír semmit. A „nem derül ki” akkor a jó válasz, ha sem igazolni, sem cáfolni nem lehet a szöveggel."),
                V("Miért szórnak homokot nagyon hidegben?", ["Mert érdesebbé teszi a felületet, így kevésbé csúszik az út.", "Mert elolvasztja a jeget.", "Mert olcsóbb a sónál.", "Mert nem árt a fáknak."], "A második bekezdés adja meg az okot. Az „olcsóbb” és a „nem árt a fáknak” lehet, hogy igaz, de <b>a szöveg nem ezt írja</b> – mindig a szöveg alapján válaszolj!"),
                T("Milyen hátrányai vannak a sónak a szöveg szerint? Jelöld be mindet!", ["árt a fáknak és növényeknek", "rozsdásodást okoz az autókon", "drága", "csúszósabb lesz tőle az út"], [0, 1], "Az utolsó bekezdés két hátrányt sorol fel.")
            ]
        },
        {
            id: "nyul", cim: "A törpenyúl gondozása",
            html: `<p>A törpenyúl kedves, de nem igénytelen háziállat. A legfontosabb tápláléka a széna, amiből mindig legyen előtte bőven. Ennek oka, hogy a nyúl fogai egész életében folyamatosan nőnek, a széna rágása pedig koptatja őket. Ha a nyúl nem rág eleget, a fogai túl hosszúra nőhetnek, és ez fájdalmat okoz neki.</p>
                <p>Sokan azt hiszik, hogy a nyúl kedvenc és legegészségesebb étele a répa. A répa azonban sok cukrot tartalmaz, ezért csak ritkán, jutalomként szabad adni. Friss vízre minden nap szüksége van.</p>
                <p>A törpenyúl társasági állat: ha egyedül tartjuk, sok időt kell vele foglalkoznunk.</p>`,
            kerdesek: [
                IH("A nyúl fogai egy idő után már nem nőnek.", "h", "„Egész életében folyamatosan nőnek.”"),
                IH("A répát naponta többször kell adni a nyúlnak.", "h", "A répát „csak ritkán, jutalomként szabad adni”."),
                IH("A széna rágása koptatja a nyúl fogait.", "i", "Ez szó szerint benne van az első bekezdésben."),
                IH("A törpenyúl legfeljebb 5 évig él.", "n", "Az élettartamról nincs szó a szövegben."),
                V("Mi történhet, ha a nyúl nem rág eleget?", ["Túl hosszúra nőnek a fogai, és ez fájdalmat okoz.", "Elhízik.", "Nem iszik elég vizet.", "Magányos lesz."], "Az első bekezdés utolsó mondata pontosan erre felel."),
                L("Egészítsd ki az összefoglalót!", "A nyúl fő tápláléka a [[0]]; a répa csak [[1]] adható, mert sok [[2]] van benne.", [["széna", "répa", "saláta"], ["ritkán, jutalomként", "naponta", "soha"], ["cukor", "víz", "fehérje"]])
            ]
        },
        {
            id: "szolmi", cim: "A dó-ré-mi és a kézjelek",
            html: `<p>A Kodály-módszerben a gyerekek a hangokat szolmizációs szótagokkal éneklik: dó, ré, mi, fá, szó, lá, ti. Ezek a szótagok nem egy rögzített hangmagasságot jelölnek, hanem azt, hogy egy hang hányadik helyen áll a hangsorban. Így ugyanaz a dallam bármilyen magasságból elénekelhető, a szolmizációja mégis ugyanaz marad.</p>
                <p>A szótagokhoz kézjelek is tartoznak: a dó például ökölbe szorított kéz, a lá lazán lelógó kéz. A kézjeleket nem Kodály találta ki, hanem John Curwen angol tanár a 19. században. Kodály és munkatársai átvették és továbbfejlesztették a módszert.</p>`,
            kerdesek: [
                IH("A kézjeleket Kodály Zoltán találta ki.", "h", "A szöveg szerint „nem Kodály találta ki, hanem John Curwen”."),
                IH("A dó kézjele ökölbe szorított kéz.", "i", "Ez szerepel a második bekezdésben."),
                IH("A szolmizációs szótagok mindig ugyanazt a hangmagasságot jelölik.", "h", "Épp ellenkezőleg: „nem egy rögzített hangmagasságot jelölnek”."),
                IH("A Kodály-módszert ma több mint száz országban tanítják.", "n", "Lehet, hogy igaz, de a szöveg nem ír róla – így a helyes válasz: nem derül ki."),
                V("Ki volt John Curwen?", ["angol tanár", "magyar zeneszerző", "Kodály tanára", "egy kórus vezetője"], "„John Curwen angol tanár.” Hogy Kodály tanára lett volna, az nincs a szövegben – ne találj ki dolgokat!"),
                N("Hány szolmizációs szótagot sorol fel a szöveg?", [["Szótagok száma:", 7, "db"]], "dó, ré, mi, fá, szó, lá, ti – ez 7.")
            ]
        }
    ],
    2: [
        {
            id: "elefant", cim: "Az elefántfogkrém",
            html: `<p>Az elefántfogkrém-kísérlet az egyik leglátványosabb bemutató a kémiaórákon. A neve onnan ered, hogy egy henger alakú edényből hatalmas, fogkrémszerű habkígyó tör elő – mintha egy elefánt nyomná ki a fogkrémes tubust.</p>
                <p>A kísérlet lényege egy bomlási reakció. A hidrogén-peroxid (H₂O₂) magától is lassan bomlik vízre és oxigéngázra, de ez szobahőmérsékleten nagyon lassú folyamat. Ha azonban katalizátort adunk hozzá – például kálium-jodidot vagy élesztőt –, a bomlás pillanatok alatt végbemegy. A katalizátor felgyorsítja a reakciót, de közben ő maga nem fogy el.</p>
                <p>A habot a mosogatószer okozza: a keletkező oxigéngáz buborékait a mosogatószer csapdába ejti, így jön létre a hatalmas habhegy. Ha ételfestéket is cseppentünk bele, színes csíkos lesz a hab.</p>
                <p>A reakció során hő is felszabadul, ezért a hab tapintásra meleg. A kísérletet csak védőszemüvegben és kesztyűben szabad elvégezni, mert a töményebb hidrogén-peroxid-oldat marja a bőrt.</p>`,
            kerdesek: [
                V("Honnan kapta a nevét a kísérlet?", ["A hab úgy néz ki, mintha egy óriási fogkrémes tubusból nyomnák ki.", "Elefántok fogát tisztítják vele.", "Elefántfogkrémből készül.", "Egy Elefánt nevű tudós találta ki."], "Az első bekezdés magyarázza meg."),
                IH("A katalizátor elfogy a reakció során.", "h", "„…de közben ő maga nem fogy el.”"),
                IH("A hidrogén-peroxid katalizátor nélkül egyáltalán nem bomlik.", "h", "„Magától is lassan bomlik” – vagyis bomlik, csak lassan. Figyelj az „egyáltalán nem” túlzására!"),
                IH("A habot a mosogatószer és az oxigénbuborékok együtt hozzák létre.", "i", "A harmadik bekezdés szerint a mosogatószer csapdába ejti az oxigén buborékait."),
                IH("Élesztővel lassabb a reakció, mint kálium-jodiddal.", "n", "A szöveg mindkettőt csak példaként említi, összehasonlítást nem tartalmaz."),
                L("Egészítsd ki a szöveg alapján!", "A hidrogén-peroxid [[0]] és [[1]] bomlik. A bomlást a [[2]] gyorsítja fel. A hab meleg, mert a reakció során [[3]].",
                    [["vízre", "hidrogénre", "sóra"], ["oxigénre", "szén-dioxidra", "nitrogénre"], ["katalizátor", "mosogatószer", "ételfesték"], ["hő szabadul fel", "hő nyelődik el", "az ételfesték felmelegszik"]]),
                V("Miért kell védőszemüveg és kesztyű?", ["Mert a töményebb hidrogén-peroxid-oldat marja a bőrt.", "Mert a hab olyan forró, hogy megéget.", "Mert az ételfesték nem jön le a bőrről.", "Mert felrobbanhat az edény."], "Az utolsó mondat adja meg az okot a „mert” után.")
            ]
        },
        {
            id: "koncert", cim: "Meghívó a téli hangversenyre",
            html: `<p>Az iskola hagyományos téli hangversenyét december 18-án, csütörtökön tartjuk a díszteremben. A kapunyitás 17:30-kor lesz, a koncert 18:00-kor kezdődik, és a szünettel együtt körülbelül 90 percig tart. Az első részben a kisebbek kórusa és a zongoristák lépnek fel, a 15 perces szünet után pedig a nagykórus és a kamarazenekar következik.</p>
                <p>A belépés ingyenes, de a helyek száma korlátozott: a díszteremben 220 ülőhely van. Ezért a fellépők családjai legfeljebb három helyet foglalhatnak december 12-ig az osztályfőnöknél. A megmaradt helyeket a koncert napján, érkezési sorrendben lehet elfoglalni.</p>
                <p>A fellépőknek 16:45-re kell megérkezniük a beéneklésre, sötét nadrágban vagy szoknyában és fehér felsőben. A koncertről videofelvétel készül, amely később az iskola honlapján is megtekinthető lesz.</p>`,
            kerdesek: [
                V("Körülbelül hány órakor ér véget a koncert?", ["19:30 körül", "19:00 körül", "18:15 körül", "20:00 körül"], "18:00 + 90 perc = 19:30. A 90 percben a szünet már benne van („a szünettel együtt”)."),
                IH("A koncertre belépődíjat kell fizetni.", "h", "„A belépés ingyenes.”"),
                IH("Egy fellépő családja négy helyet is foglalhat.", "h", "„Legfeljebb három” – a négy már több ennél."),
                IH("A nagykórus előtt zongoristák is fellépnek.", "i", "Az első részben lépnek fel a zongoristák, a nagykórus a szünet után jön."),
                IH("A koncerten Kodály-művek is elhangzanak.", "n", "A műsorról, a darabokról nincs szó a szövegben."),
                L("Töltsd ki a fellépőknek szóló tudnivalókat!", "Érkezés: [[0]]. Felső: [[1]]. Nadrág vagy szoknya: [[2]].", [["16:45", "17:30", "18:00"], ["fehér", "sötét", "piros"], ["sötét", "fehér", "bármilyen"]]),
                N("Hány perc telik el a fellépők érkezésétől a koncert kezdetéig?", [["Idő:", 75, "perc"]], "16:45-től 17:45-ig 60 perc, onnan 18:00-ig még 15, összesen 75 perc.")
            ]
        },
        {
            id: "meh", cim: "A méhek tánca",
            html: `<p>Ha egy mézelő méh jó táplálékforrást talál, visszarepül a kaptárba, és a társainak egy különleges tánccal mutatja meg, merre kell repülniük. Ezt Karl von Frisch osztrák kutató fedezte fel, aki munkájáért 1973-ban Nobel-díjat kapott.</p>
                <p>Ha a virágok közel vannak a kaptárhoz, a méh körtáncot jár: kis köröket ír le, hol az egyik, hol a másik irányba. Ez csak annyit jelent: „Van élelem a közelben, keressétek!” Ha a forrás messzebb van, a méh rezgőtáncot jár: egy egyenes szakaszon a potrohát riszálva halad előre, majd körbefordul, és újrakezdi. Az egyenes szakasz iránya megmutatja, hogy a Naphoz képest milyen szögben kell repülni, a rezgés időtartama pedig a távolságról árulkodik: minél tovább tart, annál messzebb van az élelem.</p>
                <p>A többi méh a táncoló méh közelében tolong, és a virágok illatát is megérzi rajta – így a táncból és az illatból együtt tudják meg, hova kell repülniük.</p>`,
            kerdesek: [
                V("Mit jelez a körtánc?", ["Közel van élelem, de az irányát nem mutatja meg.", "Pontosan megmutatja az élelem irányát.", "Veszély közeleg.", "Messze van az élelem."], "„Ez csak annyit jelent: Van élelem a közelben, keressétek!” – az irányt a rezgőtánc mutatja meg."),
                IH("Minél tovább tart a rezgés, annál messzebb van az élelem.", "i", "Szó szerint ez áll a második bekezdés végén."),
                IH("Karl von Frisch német kutató volt.", "h", "A szöveg szerint osztrák."),
                IH("A méhek az illatból is tájékozódnak.", "i", "„…a virágok illatát is megérzi rajta.”"),
                IH("Egy méh naponta több mint száz virágot keres fel.", "n", "Erről nincs szó a szövegben."),
                S("Milyen sorrendben történnek az események?", ["A méh táplálékforrást talál.", "Visszarepül a kaptárba.", "Rezgőtáncot jár.", "A társai a tánc és az illat alapján elrepülnek a virágokhoz."])
            ]
        }
    ],
    3: [
        {
            id: "eg", cim: "Miért kék az ég?",
            html: `<p>Ha megkérdezünk valakit, milyen színű az ég, szinte biztosan azt feleli: kék. De miért éppen kék, amikor a Nap fénye fehér?</p>
                <p>A Nap fehér fénye valójában a szivárvány összes színének keveréke. Ezt bárki ellenőrizheti egy üveghasábbal vagy egy kerti locsolóval, amelynek permetén a napfény színekre bomlik. A különböző színű fények abban különböznek egymástól, hogy mekkora a hullámhosszuk: a vörös fénynek a leghosszabb, a kéknek és az ibolyának a legrövidebb.</p>
                <p>Amikor a napfény belép a légkörbe, beleütközik a levegő apró részecskéibe, főként nitrogén- és oxigénmolekulákba. Ezek a molekulák a fényt minden irányba szétszórják, de nem egyformán: a rövidebb hullámhosszú kék fényt sokkal erősebben szórják, mint a vöröset. Ezért bárhová nézünk az égen, mindenhonnan szórt kék fény érkezik a szemünkbe. (Az ibolyát még erősebben szórják, de a szemünk arra kevésbé érzékeny, és a napfényben is kevesebb van belőle.)</p>
                <p>Napnyugtakor a fény sokkal hosszabb utat tesz meg a légkörben, mire hozzánk ér. Útközben a kék fény nagy része már szétszóródik, így a közvetlenül érkező fényben a vörös és a narancssárga marad túlsúlyban. Ezért vöröses a lemenő Nap, és ezért pirosak ilyenkor a felhők is.</p>
                <p>A jelenséget a 19. században John William Strutt, ismertebb nevén Lord Rayleigh írta le matematikailag, ezért Rayleigh-szórásnak nevezik.</p>`,
            kerdesek: [
                V("Mi a szöveg fő kérdése?", ["Miért kék az ég, ha a napfény fehér?", "Miért fehér a Nap fénye?", "Ki volt Lord Rayleigh?", "Hogyan keletkezik a szivárvány?"], "A fő kérdést maga a szöveg teszi fel az első bekezdésben – a többi bekezdés erre válaszol."),
                IH("A vörös fénynek rövidebb a hullámhossza, mint a kéknek.", "h", "Fordítva: a vörösé a leghosszabb."),
                IH("A levegő molekulái a kék fényt erősebben szórják, mint a vöröset.", "i", "Ez a harmadik bekezdés lényege."),
                IH("Az ibolyaszínű fényt gyengébben szórják, mint a kéket.", "h", "A zárójeles rész szerint az ibolyát „még erősebben” szórják."),
                IH("Lord Rayleigh ezért a felfedezésért Nobel-díjat kapott.", "n", "A szöveg nem ír díjról – akkor sem, ha esetleg máshonnan tudsz valamit erről. Mindig a szöveg alapján dönts!"),
                V("Miért vöröses a lemenő Nap?", ["Mert a fény hosszabb utat tesz meg a légkörben, és közben a kék fény nagy része szétszóródik.", "Mert este melegebb a levegő.", "Mert a Nap este vörös fényt bocsát ki.", "Mert a felhők vörösre festik."], "Az ok a negyedik bekezdésben van, és a harmadik bekezdés magyarázatára épül."),
                L("Következtess a szövegből!", "Ha a Földnek nem lenne légköre, az ég nappal is [[0]] lenne, mert nem volna, ami [[1]] a fényt.", [["fekete (sötét)", "kék", "vörös"], ["szétszórja", "elnyeli", "kibocsátja"]],
                    "Ez nincs benne szó szerint, de a szövegből kikövetkeztethető: a kék eget a légkör szórása okozza – ha nincs légkör, nincs szórás. (A Holdon valóban fekete az ég nappal is!)")
            ]
        },
        {
            id: "mengyelejev", cim: "A periódusos rendszer születése",
            html: `<p>1869-ben egy orosz kémikus, Dmitrij Mengyelejev kártyákra írta fel az akkor ismert 63 kémiai elem nevét és legfontosabb tulajdonságait, köztük az atomtömegüket. A kártyákat rakosgatva észrevette, hogy ha az elemeket atomtömegük szerint sorba rendezi, a hasonló tulajdonságú elemek szabályos időközönként visszatérnek. Ebből a felismerésből született meg a periódusos rendszer.</p>
                <p>Mengyelejev nagysága nemcsak abban állt, hogy rendszerezte az ismert elemeket. Bátran hagyott üres helyeket a táblázatában, mert úgy gondolta, hogy ott olyan elemeknek kell állniuk, amelyeket még nem fedeztek fel. Sőt, megjósolta ezeknek a hiányzó elemeknek a tulajdonságait is. Az egyiket például „eka-szilíciumnak” nevezte, mert a táblázatban a szilícium alá került volna.</p>
                <p>Kortársai közül sokan kételkedtek benne. Néhány évvel később azonban sorra felfedezték a hiányzó elemeket: 1875-ben a galliumot, 1886-ban pedig a germániumot, amely szinte pontosan olyan volt, amilyennek Mengyelejev az eka-szilíciumot leírta. Ez meggyőzte a tudósokat arról, hogy a periódusos rendszer nem csupán egy ügyes táblázat, hanem a természet valódi törvényszerűségét tükrözi.</p>
                <p>Ma 118 elemet ismerünk, és a táblázat már nem az atomtömeg, hanem a rendszám, vagyis az atommagban található protonok száma szerint rendezi az elemeket.</p>`,
            kerdesek: [
                N("Hány évvel a periódusos rendszer megalkotása után fedezték fel a germániumot?", [["Évek száma:", 17, "év"]], "1886 − 1869 = 17. A szövegértési feladatokban gyakran kell két adatot összekapcsolni, és egy kis számolást is végezni."),
                IH("Mengyelejev az összes akkor ismert elemet felírta a kártyáira.", "i", "„…az akkor ismert 63 kémiai elem nevét” – mind a 63-at."),
                IH("A germánium tulajdonságai nagyon hasonlítottak az eka-szilíciuméhoz.", "i", "„…szinte pontosan olyan volt, amilyennek Mengyelejev az eka-szilíciumot leírta.”"),
                IH("Ma is atomtömeg szerint rendezzük az elemeket a periódusos rendszerben.", "h", "Ma a rendszám szerint – ez az utolsó bekezdésben áll."),
                IH("Mengyelejev Nobel-díjat kapott a periódusos rendszerért.", "n", "Díjról a szöveg nem ír."),
                V("Miért hagyott üres helyeket Mengyelejev a táblázatban?", ["Mert úgy gondolta, oda még fel nem fedezett elemek kerülnek.", "Mert elfelejtett néhány elemet.", "Mert nem fért ki minden a kártyákra.", "Mert a kortársai ezt kérték tőle."], "A második bekezdés „mert” kezdetű mellékmondata adja meg az okot."),
                V("Mi győzte meg végül a tudósokat?", ["Hogy a megjósolt elemeket később valóban felfedezték.", "Hogy Mengyelejev kártyákat használt.", "Hogy akkor 63 elem volt ismert.", "Hogy Mengyelejev orosz volt."], "A harmadik bekezdés: a jóslatok beigazolódása „meggyőzte a tudósokat”.")
            ]
        },
        {
            id: "hang", cim: "Hogyan halljuk a hangot?",
            html: `<p>Amikor megpendítünk egy gitárhúrt, az rezegni kezd. A rezgő húr meglöki a körülötte lévő levegő részecskéit, azok a szomszédaikat, és így a rezgés hullámként terjed tovább – egészen a fülünkig. A hang tehát rezgés, amely valamilyen közegben, például levegőben, vízben vagy szilárd anyagban terjed. Légüres térben, ahol nincsenek részecskék, a hang nem tud terjedni: a világűrben ezért teljes a csend.</p>
                <p>Azt, hogy egy test másodpercenként hányat rezeg, rezgésszámnak vagy frekvenciának nevezzük, mértékegysége a hertz (Hz). Minél nagyobb a frekvencia, annál magasabbnak halljuk a hangot. Az egészséges emberi fül nagyjából 20 és 20 000 Hz közötti hangokat érzékel; a kutyák ennél jóval magasabb hangokat is meghallanak, ezért működik a számunkra néma kutyasíp.</p>
                <p>A zenekarok hangolásakor ma általában a normál A hangot használják, amelynek frekvenciája 440 Hz. A szimfonikus zenekarban hagyományosan az oboa adja meg ezt a hangot, mert a hangja tiszta, jól hallható, és kevésbé változik, mint más hangszereké. A koncert előtt hallható zsongás tehát nem összevisszaság: a zenészek ilyenkor igazítják hangszerüket az oboa A hangjához.</p>
                <p>A hang erősségét decibelben (dB) mérjük. A suttogás körülbelül 30 dB, egy hangos rockkoncert akár 110 dB is lehet. A tartósan 85 dB feletti zaj már károsíthatja a hallást.</p>`,
            kerdesek: [
                IH("A világűrben nem terjed a hang.", "i", "„A világűrben ezért teljes a csend.”"),
                IH("A 25 000 Hz-es hangot az ember általában nem hallja.", "i", "Ez nincs benne szó szerint, de következik belőle: az emberi fül kb. 20 000 Hz-ig hall, a 25 000 ennél magasabb."),
                IH("A zenekarban a hegedű adja meg a hangoló A hangot.", "h", "Az oboa adja meg."),
                IH("A kutyák rosszabbul hallják a magas hangokat, mint az emberek.", "h", "A kutyák „jóval magasabb hangokat is meghallanak”."),
                IH("A gitárhúrok acélból készülnek.", "n", "A húrok anyagáról nincs szó."),
                V("Miért az oboa adja meg a hangoló hangot?", ["Mert tiszta, jól hallható és kevésbé változó a hangja.", "Mert ez a leghangosabb hangszer.", "Mert ez a legrégebbi hangszer.", "Mert csak oboán lehet A hangot játszani."], "A „mert” után három ok is szerepel – a jó válasz mindhármat tartalmazza."),
                L("Egészítsd ki!", "Ha a frekvencia nő, a hang [[0]] lesz. A hangerősség mértékegysége: [[1]]. A frekvencia mértékegysége: [[2]].", [["magasabb", "mélyebb", "halkabb"], ["decibel", "hertz", "méter"], ["hertz", "decibel", "másodperc"]]),
                N("Hányszorosa a normál A hang frekvenciája a 220 Hz-nek?", [["Hányszoros:", 2, ""]], "440 : 220 = 2. (Zeneileg ez pontosan egy oktáv különbség: az oktáv mindig kétszeres frekvenciát jelent.)")
            ]
        }
    ]
};

// =====================================================================
//  A GYAKORLÓ BEÁLLÍTÁSAI
// =====================================================================
const MAGYAR_BANK = { utasitas: UTASITAS, lenyeg: LENYEG, szojelentes: SZOJELENTES };

function bankElemKifejt(elem, azon) {
    let e = typeof elem === "function" ? elem() : elem;
    e = Array.isArray(e) ? e : [e];
    // mély másolat: a feladatobjektumokat a motor módosítja (sorszám stb.)
    return e.map((f, i) => ({ ...(typeof f === "function" ? f() : f), azon: azon + (e.length > 1 ? String.fromCharCode(97 + i) : "") }));
}
function bankbolHuz(k, sz, db) {
    const t = MAGYAR_BANK[k][sz];
    const indexek = mintaVesz(t.map((_, i) => i), t.length);
    const ki = [];
    for (const i of indexek) {
        if (ki.length >= db) break;
        ki.push(...bankElemKifejt(t[i], `${k}${sz}-${i + 1}`).map(f => ({ ...f, keszseg: k, szint: sz })));
    }
    return ki;
}
function olvasmanyKor(sz, kerdesDb) {
    const kulcs = "felveteli-utolso-olvasmany-" + sz;
    const lista = OLVASMANYOK[sz];
    const utolso = tarolo.get(kulcs);
    const valaszthato = lista.length > 1 ? lista.filter(o => o.id !== utolso) : lista;
    const o = valassz(valaszthato);
    tarolo.set(kulcs, o.id);
    const blokk = { id: o.id, cim: o.cim, html: o.html };
    let kerdesek = o.kerdesek.map((k, i) => ({ ...k, szovegBlokk: blokk, keszseg: "szovegertes", szint: sz, azon: `${o.id}-${i + 1}` }));
    if (kerdesDb) kerdesek = mintaVesz(kerdesek, kerdesDb);
    return kerdesek;
}

const GYAKORLO = {
    oldal: "magyar",
    cim: "✍️ Magyar – szövegértés",
    keszsegek: [
        { id: "utasitas", nev: "📋 Utasítások megértése", leiras: "Mit kell csinálni, mivel, hova, milyen sorrendben? Mit tilt és mit enged a feladat?" },
        { id: "lenyeg", nev: "🎯 A lényeg kiemelése", leiras: "Mi a fontos és mi a felesleges? Mi a jó cím, a jó összefoglaló? Foglald össze a saját szavaiddal!" },
        { id: "szojelentes", nev: "🔤 Ismeretlen szavak", leiras: "Ki lehet-e találni a szövegből? Kell-e egyáltalán tudni? Többjelentésű szavak, szólások." },
        { id: "szovegertes", nev: "📖 Szövegértés", leiras: "Olvasd el a szöveget, és válaszolj a kérdésekre: igaz, hamis vagy nem derül ki?" }
    ],
    general(k, sz) {
        if (k === "szovegertes") return olvasmanyKor(sz);
        return bankbolHuz(k, sz, 6);
    },
    diagnosztika() {
        return [
            ...bankbolHuz("utasitas", 1, 1), ...bankbolHuz("utasitas", 2, 1), ...bankbolHuz("utasitas", 3, 1),
            ...bankbolHuz("lenyeg", 1, 1), ...bankbolHuz("lenyeg", 2, 1),
            ...bankbolHuz("szojelentes", 1, 1), ...bankbolHuz("szojelentes", 2, 1),
            ...olvasmanyKor(1, 3)
        ];
    }
};
