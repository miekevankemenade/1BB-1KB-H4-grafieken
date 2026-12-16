/* =============================================================
   GTA COÖRDINATENJACHT — Gemini City · klas 1 (1BB & 1KB) · H4 Grafieken
   De stad is een groot assenstelsel: de straten hebben nummers 0 t/m 8.
   Rijd naar punten, lees coördinaten af en lees en teken grafieken.
   5 levels × 4 missies (§4.1 t/m §4.5) + eindeloze bonusmissies
   + Eindbaas-toets (15 vragen). Opslaan gaat via hetzelfde Supabase-
   project als de oefenapp (config.js): voortgang met een leerlingcode
   en de uitslag van de eindtoets in de tabel "resultaten".
   ============================================================= */
"use strict";

const MODULE = (window.APP_CONFIG && window.APP_CONFIG.MODULE) || "1BB/1KB H4 GTA Coördinatenjacht";
const OPSLAG = "gta-coord";
const CFG = window.APP_CONFIG || {};

/* ---------------- hulpjes ---------------- */
const $ = id => document.getElementById(id);
const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------------- levels ---------------- */
const WIJKEN = [
  { id: 0, sec: "4.1", naam: "Level 1: Assenstelsel", sub: "Coördinaten (x, y) en de assen", eind: "WI/K/4.3 · coördinaten in een assenstelsel" },
  { id: 1, sec: "4.2", naam: "Level 2: Coördinaten", sub: "Punten, figuren en verschuiven", eind: "WI/K/4.3 · werken met coördinaten" },
  { id: 2, sec: "4.3", naam: "Level 3: Aflezen", sub: "Grafieken aflezen: stijgend, dalend, constant", eind: "WI/K/4.3 · grafieken aflezen" },
  { id: 3, sec: "4.4", naam: "Level 4: Tekenen", sub: "Grafieken tekenen bij een tabel", eind: "WI/K/4.3 · grafiek bij een tabel" },
  { id: 4, sec: "4.5", naam: "Level 5: Langs de assen", sub: "Stapgrootte, verbanden en zaagtand", eind: "WI/K/4.3 · assen met stapgrootte" },
  { id: 5, sec: "bonus", naam: "⭐ Bonus", sub: "Extra missies: blijf munten verdienen!", eind: "Bonusmissie · herhaling H4" }
];
const BASIS_SCHAAL = { sx: 1, sy: 1, ex: "", ey: "" };

/* ---------------- garage-catalogus staat in gta-garage.js ---------------- */

/* =============================================================
   MISSIES MAKEN — per leerling andere getallen (seed)
   Een missie bestaat uit stappen:
     { t: "rij", x, y, naam }  → rijd naar dat punt en druk op HIER IS HET
     { t: "vraag", q }         → beantwoord de vraag in het missiescherm
   ============================================================= */
const P = (x, y, l, kleur) => ({ x, y, label: l, kleur: kleur || 0xF0C000 });
const RIJ = (x, y, naam) => ({ t: "rij", x, y, naam: naam || "" });
const VR = q => ({ t: "vraag", q });
function verschillend(rng, k, n, opts) {
  const uit = [];
  for (let p = 0; p < 300 && uit.length < n; p++) {
    const [x, y] = randPunt(rng, k, opts);
    if (x + y < 2) continue;
    if (uit.some(q => Math.abs(q[0] - x) + Math.abs(q[1] - y) < 2)) continue;
    uit.push([x, y]);
  }
  return uit;
}
const LT = ["A", "B", "C", "D", "E"];
const ptVraag = (sec, tekst, vraag, x, y, extra) => vraagPunt(sec, tekst, vraag, x, y, extra);

const SJABLONEN = [
  /* ---------------- LEVEL 1 · §4.1 ---------------- */
  (rng, k) => {
    const pts = verschillend(rng, k, 3);
    return { titel: "Pakketkoerier", verhaal: ["Je bent koerier in Gemini City. De stad is één groot assenstelsel: de straten hebben nummers.", "Een adres schrijf je als een punt (x, y). Eerst x: zoveel straten naar rechts. Dan y: zoveel straten omhoog."],
      doel: "Breng <b>3 pakketjes</b> naar de goede adressen.", stappen: pts.map((p, i) => RIJ(p[0], p[1], "pakketje " + (i + 1))) };
  },
  (rng, k) => {
    const pts = verschillend(rng, k, 3, { nietAs: true, anders: true });
    return { titel: "Wie staat waar?", verhaal: ["Drie klasgenoten wachten op een lift. Ze staan bij de gele lichtbundels A, B en C.", "Rijd erheen of kijk op de grote kaart (K). Lees de getallen langs de rode assen of op de straatbordjes."],
      doel: "Schrijf de <b>coördinaten</b> van A, B en C op.", bakens: pts.map((p, i) => P(p[0], p[1], LT[i])),
      stappen: pts.map((p, i) => VR(ptVraag("4.1", [], `Wat zijn de coördinaten van punt ${LT[i]}?`, p[0], p[1], { hint: `Zoek punt ${LT[i]} op de kaart (K). Ga vanaf de oorsprong eerst naar rechts (x) en dan omhoog (y).` }))) };
  },
  (rng, k) => {
    const a = rInt(rng, 2, 8), b = rInt(rng, 2, 8);
    return { titel: "Langs de assen", verhaal: ["De rode straten zijn de assen. De x-as loopt onderlangs, de y-as aan de linkerkant.", "Waar ze elkaar raken, is de oorsprong: het punt (0, 0)."],
      doel: "Rijd over de <b>x-as</b> en de <b>y-as</b> naar de goede punten.",
      stappen: [RIJ(a, 0, "het punt op de x-as"), RIJ(0, b, "het punt op de y-as"), VR(maakVraag("4.1", rng, k, "as")), RIJ(0, 0, "de oorsprong")] };
  },
  (rng, k) => {
    let a, b; do { a = rInt(rng, 1, 7); b = rInt(rng, 1, 7); } while (Math.abs(a - b) < 2);
    const pEerst = rng() < 0.5, P1 = pEerst ? [a, b] : [b, a], Q1 = pEerst ? [b, a] : [a, b];
    return { titel: "Eerst x, dan y!", verhaal: ["Pas op: (3, 6) is iets anders dan (6, 3)!", "Bij P en Q staan twee gele lichtbundels. Ze lijken op elkaar…"],
      doel: "Kies het goede punt en rijd naar de <b>goede</b> plek.", bakens: [P(P1[0], P1[1], "P"), P(Q1[0], Q1[1], "Q", 0x3FA9F5)],
      stappen: [VR(vraagMk("4.1", [], `Welk punt heeft de coördinaten ${ptTekst(a, b)}?`, ["punt P", "punt Q"], pEerst ? 0 : 1, { hint: "Eerst x (naar rechts), dan y (omhoog).", uitleg: `${ptTekst(a, b)}: ${a} naar rechts en ${b} omhoog.`, cats: { [pEerst ? 1 : 0]: "x en y omgedraaid" } })),
        RIJ(b, a, ""), VR(maakVraag("4.1", rng, k, "welkPunt"))] };
  },
  /* ---------------- LEVEL 2 · §4.2 ---------------- */
  (rng, k) => {
    const x = rInt(rng, 1, 3), y = rInt(rng, 1, 3), w = rInt(rng, 2, 4), h = k ? rInt(rng, 2, 4) : w, mis = rInt(rng, 0, 3);
    const hk = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], vorm = w === h ? "vierkant" : "rechthoek";
    return { titel: "Het ontbrekende hoekpunt", verhaal: [`De punten ${LT.slice(0, 4).filter((l, i) => i !== mis).join(", ")} zijn drie hoekpunten van een ${vorm}.`, `Het vierde hoekpunt ${LT[mis]} is zoek!`],
      doel: `Vind hoekpunt <b>${LT[mis]}</b> van de ${vorm}.`, bakens: hk.map((p, i) => i === mis ? null : P(p[0], p[1], LT[i])).filter(Boolean),
      stappen: [RIJ(hk[mis][0], hk[mis][1], "hoekpunt " + LT[mis]), VR(ptVraag("4.2", [], `Wat zijn de coördinaten van ${LT[mis]}?`, hk[mis][0], hk[mis][1])),
        VR(vraagMk("4.2", [], "Wat voor figuur is ABCD?", ["vierkant", "rechthoek", "driehoek", "parallellogram"], vorm === "vierkant" ? 0 : 1, { hint: "Zijn alle zijden even lang? Dan is het een vierkant.", uitleg: `De zijden zijn ${w} en ${h} lang: een ${vorm}.` }))] };
  },
  (rng, k) => {
    const soort = k ? rKies(rng, ["driehoek", "rechthoek", "parallellogram", "vierkant"]) : rKies(rng, ["driehoek", "vierkant", "rechthoek"]);
    const x = rInt(rng, 1, 3), y = rInt(rng, 1, 3), w = rInt(rng, 2, 4), h = soort === "vierkant" ? w : rKies(rng, [2, 3, 4].filter(v => v !== w));
    const hoek = { driehoek: [[x, y], [x + w, y], [x + rInt(rng, 0, w), y + h]], vierkant: [[x, y], [x + w, y], [x + w, y + w], [x, y + w]], rechthoek: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], parallellogram: [[x, y], [x + w, y], [x + w + 1, y + h], [x + 1, y + h]] }[soort];
    const opties = ["driehoek", "vierkant", "rechthoek", "parallellogram"];
    return { titel: "Teken een figuur met je auto", verhaal: ["Jouw auto tekent in de lucht een lijn van punt naar punt.", "Rijd de hoekpunten in de goede volgorde af. Kijk wat voor figuur er ontstaat!"],
      doel: `Rijd langs <b>${hoek.length} hoekpunten</b> en ontdek de figuur.`, lijnRij: true, sluit: true,
      stappen: hoek.map((p, i) => RIJ(p[0], p[1], "hoekpunt " + LT[i])).concat([VR(vraagMk("4.2", [], "Welke figuur heb je getekend? Kijk op de kaart (K).", opties, opties.indexOf(soort), { hint: "Tel de hoekpunten. Zijn de zijden even lang? Staan ze recht op elkaar?", uitleg: `Het is een ${soort}.` }))]) };
  },
  (rng, k) => {
    const yy = rInt(rng, 1, 7), a = rInt(rng, 0, 3), d = k ? rKies(rng, [3, 5]) : rKies(rng, [2, 4]), hor = rng() < 0.6;
    const A = hor ? [a, yy] : [yy, a], B = hor ? [a + d, yy] : [yy, a + d], M = hor ? [a + d / 2, yy] : [yy, a + d / 2];
    return { titel: "Precies in het midden", verhaal: ["Twee vrienden spreken af op een plek precies tussen hun huizen A en B in.", k ? "Let op: het midden kan ook tussen twee straten in liggen. Dan krijg je een kommagetal, zoals 2,5." : "Tel de straten tussen A en B."],
      doel: "Rijd naar het punt <b>precies in het midden</b> van A en B.", bakens: [P(A[0], A[1], "A"), P(B[0], B[1], "B")],
      stappen: [VR(vraagGetal("4.2", [], "Hoeveel hokjes (straten) liggen A en B uit elkaar?", d, { hint: "Tel de stappen van A naar B.", uitleg: `${d} hokjes.` })), RIJ(M[0], M[1], "het midden"),
        VR(ptVraag("4.2", [], "Wat zijn de coördinaten van het midden?", M[0], M[1]))] };
  },
  (rng, k) => {
    let A, dx, dy, dx2, dy2, B, C;
    for (let n = 0; n < 200; n++) {
      A = randPunt(rng, k, { min: 1, max: 7 }); dx = rKies(rng, [-3, -2, -1, 1, 2, 3]); dy = rKies(rng, [-3, -2, -1, 1, 2, 3]); dx2 = rKies(rng, [-2, -1, 1, 2]); dy2 = rKies(rng, [-2, -1, 1, 2]);
      B = [A[0] + dx, A[1] + dy]; C = [B[0] + dx2, B[1] + dy2]; if (ptOk(...B) && ptOk(...C)) break;
    }
    const z = (d, plus, min) => `${Math.abs(d)} naar ${d > 0 ? plus : min}`;
    return { titel: "Schattenjacht", verhaal: [`De schatkaart begint bij punt A ${ptTekst(A[0], A[1])}.`, `Ga vanaf A ${z(dx, "rechts", "links")} en ${z(dy, "boven", "beneden")}: daar ligt aanwijzing B.`, `Vanaf B ga je ${z(dx2, "rechts", "links")} en ${z(dy2, "boven", "beneden")}: daar ligt de schat C.`],
      doel: "Volg de schatkaart: eerst naar <b>B</b>, dan naar de schat <b>C</b>.", bakens: [P(A[0], A[1], "A")], lijnRij: true,
      stappen: [RIJ(B[0], B[1], "aanwijzing B"), RIJ(C[0], C[1], "de schat C"), VR(ptVraag("4.2", [], "Wat zijn de coördinaten van de schat C?", C[0], C[1]))] };
  },
  /* ---------------- LEVEL 3 · §4.3 ---------------- */
  (rng, k) => {
    const c = rKies(rng, CONTEXTEN), pts = maakGrafiek(rng), ys = pts.map(p => p[1]);
    let a = rInt(rng, 1, 7), ya = ys[a]; if (k) { const i = rInt(rng, 0, 7); a = i + 0.5; ya = (ys[i] + ys[i + 1]) / 2; }
    const b = rInt(rng, 1, 8), mx = ys.indexOf(Math.max(...ys));
    return { titel: c.titel, verhaal: ["De grafiek hangt als een blauwe lichtlijn boven de stad. Hij staat ook hieronder.", "Lees eerst langs de horizontale as, dan opzij langs de verticale as."], svg: svgAssen({ punten: pts, ex: c.ex, ey: c.ey }), lijnVast: pts,
      doel: "Lees de grafiek af en rijd naar een punt <b>op de grafiek</b>.",
      stappen: [VR(vraagGetal("4.3", [], c.vraagY(gt(a)), ya, { eenheid: c.yw, hint: `Zoek ${gt(a)} op de horizontale as, ga recht omhoog naar de grafiek en kijk opzij.`, uitleg: `Bij ${gt(a)} hoort ${gt(ya)}.` })),
        RIJ(b, ys[b], `het punt van de grafiek bij x = ${b}`),
        VR(vraagGetal("4.3", [], c.vraagMax, mx, { eenheid: c.xw, hint: "Zoek het hoogste punt en kijk recht naar beneden.", uitleg: `Het hoogste punt is ${ptTekst(mx, ys[mx])}.`, fouten: [{ w: ys[mx], bericht: "Dat is de waarde op de verticale as. Gevraagd is de tijd (horizontale as).", cat: "Verkeerde as afgelezen" }] }))] };
  },
  (rng, k) => {
    const c = rKies(rng, CONTEXTEN), pts = maakGrafiek(rng), ys = pts.map(p => p[1]), mx = ys.indexOf(Math.max(...ys)), mn = ys.indexOf(Math.min(...ys));
    return { titel: "Toppen en dalen", verhaal: [`De grafiek gaat over: ${c.titel.toLowerCase()}.`, "Het hoogste punt heet de top. Het laagste punt is het dal."], svg: svgAssen({ punten: pts, ex: c.ex, ey: c.ey }), lijnVast: pts,
      doel: "Rijd naar het <b>hoogste</b> en het <b>laagste</b> punt van de grafiek.",
      stappen: [RIJ(mx, ys[mx], "het hoogste punt"), RIJ(mn, ys[mn], "het laagste punt"), VR(vraagGetal("4.3", [], `Hoeveel is het verschil tussen het hoogste en het laagste punt (in ${c.yw})?`, ys[mx] - ys[mn], { hint: "Hoogste waarde min laagste waarde.", uitleg: `${ys[mx]} − ${ys[mn]} = ${ys[mx] - ys[mn]}.` }))] };
  },
  (rng, k) => {
    const c = rKies(rng, CONTEXTEN); let pts, iv = [];
    for (let n = 0; n < 100 && iv.length < 2; n++) {
      pts = maakGrafiek(rng); iv = [];
      for (let a = 0; a < 8; a++) for (let b = a + 1; b <= Math.min(8, a + 2); b++) { const t = trendVan(pts, a, b); if (t && !iv.some(q => q.t === t)) iv.push({ a, b, t }); }
      iv = schud(rng, iv).slice(0, 2);
    }
    const opties = ["stijgend", "dalend", "constant"];
    return { titel: "Stijgen, dalen of gelijk?", verhaal: ["Een grafiek kan stijgen (omhoog), dalen (omlaag) of constant zijn (gelijk blijven).", "Lees altijd van links naar rechts!"], svg: svgAssen({ punten: pts, ex: c.ex, ey: c.ey }), lijnVast: pts,
      doel: "Bekijk de grafiek: waar <b>stijgt</b>, <b>daalt</b> of <b>blijft</b> hij gelijk?",
      stappen: iv.map(v => VR(vraagMk("4.3", [], `Is de grafiek tussen x = ${v.a} en x = ${v.b} stijgend, dalend of constant?`, opties, opties.indexOf(v.t), { hint: "Gaat de lijn van links naar rechts omhoog, omlaag of recht vooruit?", uitleg: `Van ${ptTekst(v.a, pts[v.a][1])} naar ${ptTekst(v.b, pts[v.b][1])}: ${v.t}.` })))
        .concat([RIJ(8, pts[8][1], "het laatste punt van de grafiek")]) };
  },
  (rng, k) => {
    const patronen = [["s", "c", "d"], ["d", "c", "s"], ["s", "d", "c"], ["c", "s", "d"], ["s", "c", "s"], ["c", "d", "s"]];
    const pat = rKies(rng, patronen), pts = maakStukkenGrafiek(rng, pat);
    const zin = { s: "fietst steeds verder van huis", c: "staat stil om te kletsen", d: "fietst terug, dichter naar huis" };
    const verhaal = p => `Eerst ${zin[p[0]]}, daarna ${zin[p[1]]}, tot slot ${zin[p[2]]}.`;
    const ander = schud(rng, patronen.filter(p => p.join() !== pat.join())).slice(0, 2);
    const [opties, goed] = mkSchud(rng, verhaal(pat), ander.map(verhaal));
    const end = pts[pts.length - 1];
    return { titel: "Welk verhaal past?", verhaal: ["Mo fietst een rondje. De grafiek laat zien hoe ver hij van huis is.", "Bij een stuk dat gelijk blijft, staat hij stil."], svg: svgAssen({ punten: pts, ex: "tijd (min)", ey: "afstand tot huis (km)" }), lijnVast: pts,
      doel: "Kies het <b>verhaal</b> dat bij de grafiek past.",
      stappen: [VR(vraagMk("4.3", ["Mo …"], "Welk verhaal past bij de grafiek?", opties, goed, { hint: "Kijk naar de drie stukken: omhoog = verder van huis, gelijk = stilstaan, omlaag = terug naar huis.", uitleg: "Mo " + verhaal(pat) })),
        RIJ(end[0], end[1], "het eindpunt van Mo")] };
  },
  /* ---------------- LEVEL 4 · §4.4 ---------------- */
  (rng, k) => {
    const xs = k ? [0, 2, 4, 6, 8] : [0, 1, 2, 3, 4];
    let ys; do { ys = xs.map(() => rInt(rng, 0, 8)); } while (ys.filter(v => v === Math.max(...ys)).length > 1);
    const mx = ys.indexOf(Math.max(...ys));
    return { titel: "Teken de grafiek", verhaal: ["Bij een tabel hoort een grafiek. Elke kolom van de tabel is een punt.", "Rijd de punten af van links naar rechts: jouw auto tekent de grafiek in de lucht!"], tabel: tabelHtml("x", "y", xs, ys), lijnRij: true,
      doel: `Rijd de <b>${xs.length} punten</b> van de tabel af, van links naar rechts.`,
      stappen: xs.map((x, i) => RIJ(x, ys[i], `punt ${i + 1} van de tabel`)).concat([VR(ptVraag("4.4", [], "Wat is het hoogste punt van jouw grafiek?", xs[mx], ys[mx]))]) };
  },
  (rng, k) => {
    const L = rInt(rng, 6, 8), per = k ? 1.5 : 1, xs = k ? [0, 2, 4] : [0, 1, 2, 3], ys = xs.map(x => L - per * x);
    const vraagX = k ? 3 : null, op = L / per;
    return { titel: "Het brandende kaarsje", verhaal: [`Een kaars is ${L} cm lang. Elk uur brandt er ${gt(per)} cm af.`, "In de tabel zie je hoe lang de kaars nog is. De grafiek is een rechte lijn."], tabel: tabelHtml("tijd (uur)", "lengte (cm)", xs, ys), lijnRij: true,
      doel: "Teken de grafiek van de kaars door de punten af te rijden.",
      stappen: xs.map((x, i) => RIJ(x, ys[i], `punt ${i + 1}`)).concat([k
        ? VR(vraagGetal("4.4", [], `Hoe lang is de kaars na ${vraagX} uur?`, L - per * vraagX, { eenheid: "cm", hint: "De grafiek is recht. Lees af tussen de punten in, of reken: lengte − 1,5 × aantal uren.", uitleg: `${L} − 1,5 × 3 = ${gt(L - 4.5)} cm.` }))
        : VR(vraagGetal("4.4", [], "Na hoeveel uur is de kaars helemaal op (0 cm)?", op, { eenheid: "uur", hint: "Trek de lijn door tot de horizontale as (lengte 0).", uitleg: `${L} cm : 1 cm per uur = ${op} uur.` }))]) };
  },
  (rng, k) => {
    const b = rInt(rng, 0, 2), s = k ? 0.5 : 1, pts = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(x => [x, b + s * x]).filter(p => p[1] <= 8);
    const xs = [0, 1, 2, 3, 4, 5], ys = xs.map(x => b + s * x), leeg = schud(rng, [2, 3, 4, 5]).slice(0, 2).sort();
    const doelX = pts[pts.length - 1][0];
    return { titel: "Vul de tabel aan", verhaal: ["De grafiek hiernaast (en in de lucht) hoort bij de tabel.", "In de tabel zijn twee getallen weggevallen."], svg: svgAssen({ punten: pts }), lijnVast: pts, tabel: tabelHtml("x", "y", xs, ys, leeg),
      doel: "Lees de ontbrekende getallen af uit de grafiek.",
      stappen: leeg.map(i => VR(vraagGetal("4.4", [], `Welk getal hoort in de tabel bij x = ${xs[i]}?`, ys[i], { hint: `Zoek x = ${xs[i]}, ga omhoog naar de grafiek en lees de y af.`, uitleg: `Bij x = ${xs[i]} hoort y = ${gt(ys[i])}.` })))
        .concat([RIJ(doelX, b + s * doelX, `het punt van de grafiek bij x = ${doelX}`)]) };
  },
  (rng, k) => {
    const xs = [0, 1, 2, 3, 4]; let ys; do { ys = xs.map(() => rInt(rng, 1, 7)); } while (new Set(ys).size < 4);
    const pts = xs.map((x, i) => [x, ys[i]]), rij = a => "y: " + a.join(" · ");
    const wissel = (a, i, j) => { const c = a.slice(); [c[i], c[j]] = [c[j], c[i]]; return c; };
    const kand = [wissel(ys, 1, 3), wissel(ys, 0, 2), wissel(ys, 2, 4), ys.slice().reverse(), ys.map(v => v + 1), ys.map(v => v - 1)].map(rij);
    const fout = [...new Set(kand)].filter(r => r !== rij(ys)).slice(0, 2);
    const [opties, goed] = mkSchud(rng, rij(ys), fout);
    return { titel: "Welke tabel hoort erbij?", verhaal: ["Bij deze grafiek hoort één van de tabellen hieronder.", "De x-waarden zijn steeds 0 · 1 · 2 · 3 · 4."], svg: svgAssen({ punten: pts }), lijnVast: pts,
      doel: "Kies de <b>goede tabel</b> en rijd naar het laatste punt.",
      stappen: [VR(vraagMk("4.4", ["x: 0 · 1 · 2 · 3 · 4"], "Welke y-waarden horen bij de grafiek?", opties, goed, { hint: "Lees bij elke x de y af en vergelijk.", uitleg: "Goed: " + rij(ys) })), RIJ(4, ys[4], "het laatste punt van de grafiek")] };
  },
  /* ---------------- LEVEL 5 · §4.5 (assen met stapgrootte) ---------------- */
  (rng, k) => {
    const sx = k ? rKies(rng, [0.5, 2]) : 1, sy = k ? rKies(rng, [25, 50]) : rKies(rng, [5, 10]);
    const sc = { sx, sy, ex: "uur", ey: "km" }, [p1, p2] = verschillend(rng, false, 2, { nietAs: true });
    const opties = [...new Set([sy, 1, sy * 2, sy / 5 >= 1 ? sy / 5 : sy + 5])].slice(0, 4), so = schud(rng, opties.map(String));
    return { titel: "Fietstocht met stappen", verhaal: ["Let op! De getallen langs de assen zijn veranderd.", `Op de x-as staat de tijd in uren, op de y-as de afstand in km. Eén straat is niet altijd 1!`], schaal: sc,
      doel: "Kijk goed naar de <b>getallen langs de assen</b> en rijd naar de goede punten.",
      stappen: [VR(vraagMk("4.5", [], "Hoeveel km is één straat (één hokje) op de y-as?", so.map(o => gt(+o) + " km"), so.indexOf(String(sy)), { hint: "Kijk naar de getallen langs de y-as (links): 0, dan …?", uitleg: `Eén hokje is ${gt(sy)} km.` })),
        RIJ(p1[0], p1[1], "rustplek 1"), RIJ(p2[0], p2[1], "rustplek 2")] };
  },
  (rng, k) => {
    const sx = k ? rKies(rng, [0.5, 2]) : rKies(rng, [1, 2]), sy = k ? rKies(rng, [25, 0.5, 50]) : rKies(rng, [5, 10]);
    let [x, y] = randPunt(rng, false, { nietAs: true }); if (k && rng() < 0.5) y = Math.min(7.5, y + 0.5);
    return { titel: "Meetpunt A", verhaal: ["Een drone meet hoe hoog hij vliegt. Bij meetpunt A staat een gele lichtbundel.", "Let op de stapgrootte van de assen!"], schaal: { sx, sy, ex: "min", ey: "m" }, bakens: [P(x, y, "A")],
      doel: "Lees af bij welke <b>tijd</b> en <b>hoogte</b> meetpunt A hoort.",
      stappen: [VR(vraagGetal("4.5", [], "Na hoeveel minuten was de drone bij punt A?", x * sx, { eenheid: "min", hint: `Eén straat op de x-as is ${gt(sx)} minuten.`, uitleg: `${x} hokjes × ${gt(sx)} = ${gt(x * sx)} minuten.`, fouten: [{ w: x, bericht: `Je telde de hokjes. Maar één hokje is ${gt(sx)} minuten.`, cat: "Stapgrootte vergeten" }] })),
        VR(vraagGetal("4.5", [], "Hoe hoog vloog de drone bij punt A?", y * sy, { eenheid: "m", hint: `Eén straat op de y-as is ${gt(sy)} meter.`, uitleg: `${gt(y)} hokjes × ${gt(sy)} = ${gt(y * sy)} meter.`, fouten: [{ w: y, bericht: `Je telde de hokjes. Maar één hokje is ${gt(sy)} meter.`, cat: "Stapgrootte vergeten" }] })),
        RIJ(x, y, "meetpunt A")] };
  },
  (rng, k) => {
    const sx = k ? 2 : 1, sy = 20, pts = [[0, 5], [1, 4], [2, 3], [3, 2], [3, 5], [4, 4], [5, 3], [6, 2], [6, 5], [7, 4], [8, 3]];
    const t = rKies(rng, [1, 2, 4, 5, 7]), y = pts.find(p => p[0] === t)[1];
    const opties = ["zaagtandgrafiek", "stijgende grafiek", "dalende grafiek", "constante grafiek"];
    return { titel: "Batterij leeg, batterij vol", verhaal: ["De grafiek laat zien hoeveel procent de batterij van een telefoon heeft.", "Als de telefoon aan de lader gaat, is hij in één keer weer vol."], schaal: { sx, sy, ex: "uur", ey: "%" }, lijnVast: pts,
      svg: svgAssen({ punten: pts, sx, sy, ex: "tijd (uur)", ey: "batterij (%)" }),
      doel: "Bekijk de <b>zaagtand</b> en rijd naar het moment dat de telefoon weer vol is.",
      stappen: [VR(vraagMk("4.5", [], "Wat voor soort grafiek is dit?", opties, 0, { hint: "Hij gaat steeds rustig omlaag en dan in één keer omhoog: net als de tanden van een zaag.", uitleg: "Dit is een zaagtandgrafiek." })),
        VR(vraagGetal("4.5", [], `Hoeveel procent had de batterij na ${t * sx} uur?`, y * sy, { eenheid: "%", hint: "Eén hokje omhoog is 20%.", uitleg: `${y} hokjes × 20 = ${y * sy}%.`, fouten: [{ w: y, bericht: "Je telde de hokjes. Eén hokje is 20%.", cat: "Stapgrootte vergeten" }] })),
        RIJ(6, 5, "het moment dat de telefoon voor de 2e keer vol is")] };
  },
  (rng, k) => {
    const sy = k ? 50 : 10, sx = 1, [x, y] = randPunt(rng, false, { nietAs: true });
    return { titel: "Verbanden in de stad", verhaal: ["Wiskunde is overal: bij bellen, sparen, een kaars of je telefoon.", "Bij elk verband past een soort grafiek."], schaal: { sx, sy, ex: "week", ey: "euro" },
      doel: "Kies de goede grafiek en de goede <b>stapgrootte</b>.",
      stappen: [VR(maakVraag("4.5", rng, k, "verband")), VR(maakVraag("4.5", rng, k, "stapKies")), RIJ(x, y, "het spaardoel")] };
  }
];

/* bonusmissies: een willekeurige missie uit alle levels, met nieuwe getallen */
function bouwMissie(i, sjabloon, wijk, rng, k, id, nr) {
  const m = SJABLONEN[sjabloon](rng, k);
  return Object.assign({ id, nr, wijk, sjabloon, bakens: [], schaal: null }, m);
}
let MISSIES = [];
function bouwMissies() {
  const k = N() === "k";
  MISSIES = SJABLONEN.map((s, i) => bouwMissie(i, i, Math.floor(i / 4), maakRng((S.seed || 1) * 31 + i * 977), k, "G" + (i + 1), i + 1));
  for (let b = 1; b <= (S.bonus || 0); b++) {
    const rng = maakRng((S.seed || 1) + 50000 + b * 131), sj = Math.floor(rng() * SJABLONEN.length);
    MISSIES.push(bouwMissie(19 + b, sj, 5, rng, k, "B" + b, 20 + b));
  }
}

/* =============================================================
   TOESTAND
   ============================================================= */
let S = null, niveauKeuze = "b", huidig = 0, missieStart = 0;
function nieuweStaat(naam, klas, niv, proef) {
  return {
    app: "gta", module: MODULE, naam, klas, niveau: niv, proef: !!proef, code: null, seed: Math.floor(Math.random() * 1e9),
    start: new Date().toISOString(), huidig: 0, items: {}, bonus: 0, gevonden: 0,
    game: { munten: 0, verdiend: 0, reeks: 0, beste: 0, badges: {}, gekocht: [], levels: {}, straffen: 0 },
    wanted: 0, kleur: "#F8FAFC", auto: null,
    aantalVragen: 60, vragenDoel: 60, vragen: { totaal: 0, inEens: 0, soort: {} }, aantalToets: 15, toetsKlaar: false, toetsOpgeslagen: false
  };
}
const N = () => (S && S.niveau) || "b";
const missie = () => MISSIES[huidig];
const schaalVan = m => m.schaal || BASIS_SCHAAL;
const plekTekst = (m, x, y) => { const s = schaalVan(m); return s.ex ? `(${gt(x * s.sx)} ${s.ex}; ${gt(y * s.sy)} ${s.ey})` : ptTekst(x, y); };
const stapTekst = (m, st) => st.t === "rij" ? `Rijd naar ${plekTekst(m, st.x, st.y)}${st.naam ? " · " + st.naam : ""}` : st.q.vraag;
const stapJuist = (m, st) => st.t === "rij" ? plekTekst(m, st.x, st.y) : st.q.juist;

function item(id) {
  if (!S.items[id]) S.items[id] = { pogingen: [], hint: 0, opgelost: false, tijd: 0, stap: 0, hintStap: -1 };
  const x = S.items[id], m = MISSIES.find(q => q.id === id);
  if (m && !x.label) {
    const w = WIJKEN[m.wijk];
    x.label = (m.wijk === 5 ? "Bonus " : "Missie ") + (m.wijk === 5 ? m.nr - 20 : m.nr) + ": " + m.titel;
    x.vraag = m.doel.replace(/<[^>]+>/g, "");
    x.tekst = m.verhaal.concat(m.stappen.map((s, i) => `${i + 1}. ${stapTekst(m, s)}`)).join("\n");
    x.juist = "[" + m.stappen.map(s => stapJuist(m, s)).join(" | ") + "]";
    x.sec = m.wijk === 5 ? "bonus" : w.sec; x.secTitel = (N() === "k" ? "Kader · " : "Basis · ") + w.naam;
    x.eind = w.eind; x.toets = false; x.volg = m.nr;
  }
  return x;
}

/* =============================================================
   OPSLAAN: lokaal + Supabase (via config.js)
   ============================================================= */
let DB = null;
function db() {
  if (!DB && CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase) {
    try { DB = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY); } catch (e) { DB = null; }
  }
  return DB;
}
function nieuweCode() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; const r = new Uint32Array(8); crypto.getRandomValues(r);
  const t = Array.from(r, x => abc[x % abc.length]).join(""); return t.slice(0, 4) + "-" + t.slice(4);
}
function normCode(c) { const t = String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); return t.length === 8 ? t.slice(0, 4) + "-" + t.slice(4) : ""; }
let wolkTimer = null;
function status(t, kleur) { const e = $("opslaanStatus"); if (e) { e.textContent = t; e.style.color = kleur || "var(--groen)"; } }
function bewaar() {
  if (!S || S.proef) return;
  S.huidig = huidig;
  try { localStorage.setItem(OPSLAG, JSON.stringify(S)); } catch (e) {}
  if (S.code && db()) { clearTimeout(wolkTimer); status("Opslaan…", "var(--grijs)"); wolkTimer = setTimeout(wolkNu, 1200); }
}
async function wolkNu() {
  clearTimeout(wolkTimer);
  if (!S || S.proef || !S.code || !db()) return;
  try {
    const { error } = await db().rpc("voortgang_opslaan", { p_code: S.code, p_leerling: S.naam || "onbekend", p_klas: S.klas || null, p_data: S });
    if (error) throw error;
    status("✓ Opgeslagen");
  } catch (e) { status("⚠ Niet opgeslagen (geen internet?)", "var(--rood)"); }
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") wolkNu(); });

/* =============================================================
   START / LADEN
   ============================================================= */
function kiesNiveau(n) {
  niveauKeuze = n === "kader" ? "k" : "b";
  $("btnKiesBasis").classList.toggle("actief", niveauKeuze === "b");
  $("btnKiesKader").classList.toggle("actief", niveauKeuze === "k");
}
function melding(el, soort, tekst) { const e = $(el); e.className = "feedback " + soort; e.textContent = tekst; }
function startNieuwSpel() {
  const naam = $("inNaam").value.trim(), klas = $("inKlas").value.trim();
  if (!naam) { $("inNaam").focus(); $("inNaam").style.borderColor = "var(--rood)"; return; }
  S = nieuweStaat(naam.slice(0, 100), klas.slice(0, 40), niveauKeuze, false);
  if (db()) S.code = nieuweCode();
  huidig = 0; naarSpel(); bewaar(); wolkNu();
  if (S.code) { $("codeGroot").textContent = S.code; openModal("modalCode"); }
  else status("Online opslaan staat uit — je voortgang blijft alleen op deze computer.", "var(--grijs)");
}
function startProefModus() {
  S = nieuweStaat("Docent (proef)", "", niveauKeuze, true);
  huidig = 0; naarSpel(); status("Proefmodus: er wordt niets opgeslagen.", "var(--grijs)");
}
async function laadVoortgang() {
  const code = normCode($("inCode").value);
  if (!code) return melding("loginMelding", "fout", "Een code heeft 8 tekens, bijvoorbeeld ABCD-2345.");
  if (!db()) return melding("loginMelding", "fout", "Online opslaan staat uit, dus laden met een code lukt hier niet.");
  melding("loginMelding", "hint", "Bezig met laden…");
  try {
    const { data, error } = await db().rpc("voortgang_laden", { p_code: code });
    if (error) throw error;
    if (!data) return melding("loginMelding", "fout", "Deze code bestaat niet. Kijk of je hem goed hebt overgeschreven, of vraag je docent.");
    if (!data.data || data.data.module !== MODULE) return melding("loginMelding", "fout", "Deze code hoort bij een andere oefenapp. Gebruik de code die je bij GTA Coördinatenjacht hebt gekregen.");
    S = Object.assign(nieuweStaat(data.leerling, data.klas, "b", false), data.data, { code, proef: false });
    S.game = Object.assign(nieuweStaat("", "", "b").game, S.game || {});
    huidig = Math.max(0, S.huidig || 0);
    naarSpel(); bewaar(); status("✓ Voortgang geladen");
  } catch (e) { melding("loginMelding", "fout", "Laden lukt niet. Heb je internet?"); }
}
function naarSpel() {
  bouwMissies();
  huidig = Math.min(huidig, MISSIES.length - 1);
  $("schermLogin").classList.add("hidden"); $("schermToets").classList.add("hidden"); $("schermSpel").classList.remove("hidden");
  $("hudBalk").style.display = "flex";
  $("toonCode").textContent = S.proef ? "PROEF" : (S.code || "geen (offline)");
  if (!huidigOpen()) huidig = eersteOpen();
  if (typeof autoVan === "function") autoVan();
  Stad.start(); Stad.zetWanted(S.wanted || 0);
  updateHud(); tekenTabs(); toonMissie();
}

/* =============================================================
   LEVELS EN MISSIES
   ============================================================= */
const afgerond = m => { const x = S.items[m.id]; return !!(x && (x.opgelost || x.overgeslagen)); };
const hoofdMissies = () => MISSIES.filter(m => m.wijk < 5);
function wijkOpen(w) {
  if (S.proef || w === 0) return true;
  if (w === 5) return hoofdMissies().every(afgerond);
  return MISSIES.filter(m => m.wijk === w - 1).every(afgerond);
}
const huidigOpen = () => wijkOpen(missie().wijk);
function eersteOpen() { const i = MISSIES.findIndex(m => wijkOpen(m.wijk) && !afgerond(m)); return i < 0 ? 0 : i; }
const opgelostAantal = () => hoofdMissies().filter(m => S.items[m.id] && S.items[m.id].opgelost).length;
const TOETS_NODIG = 15;
/* =============================================================
   60 VRAGEN: elke leerling maakt minstens 60 vragen in de missies.
   Elke goede vraag levert munten op (in één keer goed: +5 🪙, anders +2 🪙).
   Energie- en checkpointvragen geven ook munten (+3 / +1), maar tellen niet mee voor de 60.
   De eindtoets gaat pas open als de 60 vragen gemaakt zijn.
   ============================================================= */
const VRAGEN_DOEL = 60;
function vraagGemaakt(soort, eersteKeer, telt) {
  if (!S) return 0;
  if (!S.vragen) S.vragen = { totaal: 0, inEens: 0, soort: {} };
  const munt = telt ? (eersteKeer ? 5 : 2) : (eersteKeer ? 3 : 1);
  S.game.munten += munt; S.game.verdiend += munt; S.game.vraagMunten = (S.game.vraagMunten || 0) + munt;
  if (telt) {
    S.vragen.totaal++; if (eersteKeer) S.vragen.inEens++; S.vragen.soort[soort] = (S.vragen.soort[soort] || 0) + 1;
    if (S.vragen.totaal === VRAGEN_DOEL && !S.proef && window.Stad && Stad.toast) Stad.toast("🏆 60 vragen gemaakt! De Eindbaas-toets is open.");
  }
  updateHud(); if (typeof tekenTabs === "function" && telt) tekenTabs();
  return munt;
}
const vragenAantal = () => (S && S.vragen ? S.vragen.totaal : 0);
const toetsOpen = () => !!S && (S.proef || vragenAantal() >= VRAGEN_DOEL || S.toetsKlaar);
const muntTekst = (munt, telt) => ` <span class="munt-erbij">+${munt} 🪙</span>${telt ? ` <span class="klein">· 📝 ${vragenAantal()}/${VRAGEN_DOEL} vragen</span>` : ""}`;

function openSecs() { return WIJKEN.filter(w => w.id < 5 && wijkOpen(w.id)).map(w => w.sec); }

function tekenTabs() {
  $("wijkTabs").innerHTML = WIJKEN.map(w => {
    const ms = MISSIES.filter(m => m.wijk === w.id), af = ms.filter(m => S.items[m.id] && S.items[m.id].opgelost).length;
    const open = wijkOpen(w.id), act = missie().wijk === w.id;
    if (w.id === 5 && !open) return `<button class="tab-btn" disabled title="Haal eerst alle 20 missies">🔒 ⭐ Bonus</button>`;
    return `<button class="tab-btn ${act ? "actief" : ""}" ${open ? "" : "disabled"} onclick="kiesWijk(${w.id})" title="${esc(w.sub)}">${open ? "" : "🔒 "}${esc(w.naam)} · ${af}/${w.id === 5 ? ms.length : 4}</button>`;
  }).join("");
  const kan = toetsOpen();
  const b = $("btnEindtoets");
  b.textContent = S.toetsKlaar ? "🏆 Eindtoets (ingeleverd)" : kan ? "🏆 Eindtoets (open!)" : `🔒 Eindtoets (${vragenAantal()}/${VRAGEN_DOEL} vragen)`;
  b.disabled = !kan;
}
function kiesWijk(w) {
  if (!wijkOpen(w)) return;
  if (w === 5 && !MISSIES.some(m => m.wijk === 5 && !afgerond(m))) nieuweBonus();
  const ms = MISSIES.filter(m => m.wijk === w), m = ms.find(x => !afgerond(x)) || ms[ms.length - 1];
  bewaarTijd(); huidig = MISSIES.indexOf(m); toonMissie(); tekenTabs(); bewaar();
}
/* Er blijven altijd missies: na de 20 missies komt er steeds een nieuwe bonusmissie bij */
function nieuweBonus() { S.bonus = (S.bonus || 0) + 1; bouwMissies(); return MISSIES.length - 1; }
function bewaarTijd() {
  if (!S || !missieStart) return;
  const x = item(missie().id); x.tijd = (x.tijd || 0) + (Date.now() - missieStart); missieStart = Date.now();
}

function toonMissie() {
  const m = missie(), w = WIJKEN[m.wijk], x = item(m.id);
  const inWijk = MISSIES.filter(q => q.wijk === m.wijk).indexOf(m) + 1;
  $("missieEindterm").textContent = w.eind;
  $("missieTeller").textContent = m.wijk === 5 ? `Bonusmissie ${inWijk}` : `Missie ${inWijk} / 4 · ${w.naam.split(":")[1].trim()}`;
  $("missieTitel").textContent = `🎯 ${m.wijk === 5 ? "Bonus" : "Missie"} ${m.wijk === 5 ? inWijk : m.nr}: ${m.titel}`;
  $("missieDoel").innerHTML = m.doel + (m.schaal ? `<span class="vraag">⚠️ Let op de assen: 1 straat = ${gt(m.schaal.sx)} ${esc(m.schaal.ex)} (x) en ${gt(m.schaal.sy)} ${esc(m.schaal.ey)} (y)</span>` : "");
  $("missieTekst").innerHTML = m.verhaal.map(t => `<p>${esc(t)}</p>`).join("") + (m.svg ? `<div class="svg-plek">${m.svg}</div>` : "") + (m.tabel ? `<div class="tabel-plek">${m.tabel}</div>` : "");
  $("feedbackBox").className = "feedback"; $("feedbackBox").innerHTML = "";
  missieStart = Date.now();
  toonStappen(); toonStap();
  Stad.nieuweMissie(); zetRekenmachine("rmPlekMissie");
  if (x.opgelost) { $("feedbackBox").className = "feedback goed"; $("feedbackBox").innerHTML = `✅ Deze missie heb je al gehaald (${x.punten} pt).`; }
  $("naMissie").style.display = x.opgelost ? "block" : "none";
  if (!x.opgelost || $("naMissie").style.display === "block") openMissie();
}
function toonStappen() {
  const m = missie(), x = item(m.id), nu = x.opgelost ? -1 : x.stap;
  $("missieStappen").innerHTML = m.stappen.map((s, i) => {
    const klaar = x.opgelost || i < x.stap;
    return `<li class="${klaar ? "klaar" : i === nu ? "nu" : ""}"><span class="nr">${klaar ? "✓" : i + 1}</span>${s.t === "rij" ? "🚗 " : "✍️ "}${esc(stapTekst(m, s))}</li>`;
  }).join("");
}
function huidigeStap() { const m = missie(), x = item(m.id); return x.opgelost ? null : m.stappen[x.stap] || null; }
function toonStap() {
  const m = missie(), st = huidigeStap(), box = $("stapBox");
  if (!st) { box.innerHTML = ""; return; }
  if (st.t === "rij") {
    box.innerHTML = `<div class="rij-doel"><span>📍 Rijd naar</span><b>${esc(plekTekst(m, st.x, st.y))}</b>${st.naam ? `<i>${esc(st.naam)}</i>` : ""}</div>
      <p class="klein" style="margin:6px 0 8px">Eerst x: zoveel straten naar rechts. Dan y: zoveel straten omhoog. Sta je erop? Druk in de stad op <b>📍 HIER IS HET</b> (of Enter).</p>
      <button type="button" class="btn-primary" style="width:auto" onclick="Stad.hierIsHet()">📍 Hier is het!</button><button type="button" class="btn-primary" style="width:auto; margin-left:6px" onclick="sluitMissie()">🚗 Rijden!</button>`;
  } else {
    box.innerHTML = `<span class="eindterm-tag">${esc(ONDERWERP[st.q.sec] || "")}</span>${vraagBlokHtml(st.q)}${invoerHtml(st.q, "mq")}<label class="ber-lab" for="mqBer">${BER_LABEL}</label><textarea id="mqBer" class="ber-in" placeholder="bijv. 6 − 2 = 4"></textarea>
      <button type="button" class="btn-primary" style="width:auto; margin-top:10px" onclick="controleerStap()">Controleer ✔</button>`;
    koppelInvoer("mq", controleerStap);
  }
  if (st.t === "vraag") openMissie();
}

/* ---------------- een stap goed of fout ---------------- */
function poging(x, goed, antw, cat) {
  const ms = Date.now() - (x.geopend || missieStart); x.geopend = Date.now();
  const p = { goed, antw: "[" + antw + "]", ms, hint: x.hintStap === x.stap, stap: x.stap + 1 }; if (!goed) p.cat = cat || "Fout";
  x.pogingen.push(p); if (x.pogingen.length > 80) x.pogingen.splice(0, x.pogingen.length - 80);
}
function foutGemaakt(tekst) {
  S.wanted = Math.min(5, (S.wanted || 0) + 1); S.game.reeks = 0; Stad.alarm(S.wanted, "🚨 Fout antwoord!");
  updateHud(); bewaar(); return tekst + `<br>🚔 Je hebt ${S.wanted} Wanted-${S.wanted === 1 ? "ster" : "sterren"}. Rijd weg of ga naar SPUIT & WIS.`;
}
const eersteKeerStap = x => !x.pogingen.some(p => p.stap === x.stap + 1 && !p.goed) && x.hintStap !== x.stap;
function controleerStap() {
  const m = missie(), x = item(m.id), st = huidigeStap(), fb = $("feedbackBox");
  if (!st || st.t !== "vraag") return;
  const v = leesInvoer(st.q, "mq"), r = kijkVraag(st.q, v);
  if (r.leeg) { fb.className = "feedback hint"; fb.textContent = r.bericht; return; }
  bewaarTijd();
  const eersteKeer = eersteKeerStap(x);
  poging(x, !!r.goed, antwTekst(st.q, v), r.cat);
  if (r.goed) {
    const ber = (($("mqBer") || {}).value || "").trim(); if (ber) { x.berekeningen = x.berekeningen || []; x.berekeningen.push(ber.slice(0, 200)); }
    const munt = vraagGemaakt(st.q.sec, eersteKeer, true), extra = berekeningBeloning(ber);
    fb.className = "feedback goed"; fb.innerHTML = `✅ <strong>Goed!</strong>${muntTekst(munt, true)}${extra} ${esc(st.q.uitleg || "")}`; volgendeStap();
  }
  else { fb.className = "feedback fout"; fb.innerHTML = foutGemaakt(`❌ <strong>${esc(r.bericht)}</strong>${x.pogingen.filter(p => !p.goed && p.stap === x.stap + 1).length >= 2 ? "<br>Gebruik de 💡 hint als je vastzit." : ""}`); }
  bewaar();
}
/* Aangeroepen door de 3D-stad als je op HIER IS HET drukt (cx, cy = waar je auto staat, in straten) */
function hierIsHet(cx, cy) {
  if (!S) return null;
  const m = missie(), x = item(m.id), st = huidigeStap();
  if (!st || st.t !== "rij") return { goed: false, tekst: x.opgelost ? "Deze missie is al klaar. Ga naar de volgende missie." : "Je hoeft nu nergens heen: beantwoord eerst de vraag in het missiescherm." };
  const d = Math.hypot(cx - st.x, cy - st.y), rx = Math.round(cx * 2) / 2, ry = Math.round(cy * 2) / 2, fb = $("feedbackBox");
  bewaarTijd();
  if (d <= 0.3) {
    const eerste = !x.pogingen.some(p => p.stap === x.stap + 1 && !p.goed) && x.hintStap !== x.stap;
    poging(x, true, plekTekst(m, st.x, st.y)); S.gevonden = (S.gevonden || 0) + 1;
    const munt = vraagGemaakt(m.wijk === 5 ? "bonus" : WIJKEN[m.wijk].sec, eerste, true);
    fb.className = "feedback goed"; fb.innerHTML = `✅ <strong>Gevonden: ${esc(plekTekst(m, st.x, st.y))}!</strong>${muntTekst(munt, true)}`;
    const laatste = x.stap === m.stappen.length - 1; volgendeStap();
    return { goed: true, titel: laatste ? "Missie geslaagd" : "Gevonden!", tekst: plekTekst(m, st.x, st.y) + "  +" + munt + " 🪙" };
  }
  let cat = "Verkeerde plek", tip = `Jij staat nu ongeveer bij ${plekTekst(m, rx, ry)}. Je moet naar ${plekTekst(m, st.x, st.y)}.`;
  if (Math.hypot(cx - st.y, cy - st.x) <= 0.3 && st.x !== st.y) { cat = "x en y omgedraaid"; tip = `Je hebt x en y omgedraaid! Eerst x (naar rechts), dan y (omhoog). Je moet naar ${plekTekst(m, st.x, st.y)}.`; }
  else if (d <= 1.15) { cat = "Eén straat ernaast"; tip = `Bijna! Je staat één straat verkeerd. ${tip}`; }
  poging(x, false, plekTekst(m, rx, ry), cat);
  fb.className = "feedback fout"; fb.innerHTML = foutGemaakt("❌ <strong>Dit is niet de goede plek.</strong> " + esc(tip));
  bewaar();
  return { goed: false, tekst: tip };
}
function volgendeStap() {
  const m = missie(), x = item(m.id);
  x.stap++; x.geopend = Date.now();
  if (x.stap >= m.stappen.length) return missieGehaald();
  toonStappen(); toonStap(); Stad.ververs(); bewaar();
  const st = huidigeStap();
  if (st && st.t === "rij") setTimeout(() => { const s2 = huidigeStap(); if (s2 && s2.t === "rij" && $("modalMissie").classList.contains("open")) sluitMissie(); }, 1500);
}
function missieGehaald() {
  const m = missie(), x = item(m.id), fb = $("feedbackBox");
  x.opgelost = true; x.stap = m.stappen.length;
  const fouten = x.pogingen.filter(p => !p.goed).length;
  x.punten = (fouten === 0 && !x.hint) ? 2 : fouten <= 2 ? 1 : 0;
  const munt = x.punten === 2 ? 20 : 10;
  S.game.munten += munt; S.game.verdiend += munt;
  S.game.reeks = fouten === 0 ? S.game.reeks + 1 : 0; S.game.beste = Math.max(S.game.beste, S.game.reeks);
  badges(m);
  fb.className = "feedback goed";
  fb.innerHTML = `✅ <strong>Missie geslaagd!</strong> +${x.punten} punten · +${munt} 🪙 <span class="klein">(munten besteed je in de 🔧 Werkplaats)</span>`;
  toonStappen(); toonStap(); $("naMissie").style.display = "block";
  Stad.geslaagd(munt, m.nr); tekenTabs(); updateHud(); bewaar();
  setTimeout(openMissie, 900);
}
function badges(m) {
  const g = S.game.badges, n = opgelostAantal();
  if (n >= 1) g.eerste = true; if (S.game.reeks >= 3) g.reeks3 = true; if (S.game.reeks >= 5) g.reeks5 = true;
  if (n === 20) g.alles = true;
  const ms = MISSIES.filter(q => q.wijk === m.wijk);
  if (m.wijk < 5 && ms.every(q => S.items[q.id] && S.items[q.id].opgelost)) {
    const pt = ms.reduce((t, q) => t + (S.items[q.id].punten || 0), 0);
    S.game.levels[WIJKEN[m.wijk].sec] = pt >= 7 ? 3 : pt >= 5 ? 2 : 1;
  }
}
function geefHint() {
  const m = missie(), x = item(m.id), st = huidigeStap(), fb = $("feedbackBox");
  if (!st) return;
  x.hint = (x.hint || 0) + 1; x.hintStap = x.stap;
  fb.className = "feedback hint";
  if (st.t === "rij") {
    const s = schaalVan(m);
    fb.innerHTML = `💡 <strong>Hint:</strong> ${s.ex ? `Reken eerst om naar straten: ${gt(st.x * s.sx)} ${esc(s.ex)} : ${gt(s.sx)} = ${gt(st.x)} straten naar rechts, ${gt(st.y * s.sy)} ${esc(s.ey)} : ${gt(s.sy)} = ${gt(st.y)} straten omhoog. ` : `Vanaf de oorsprong: ${gt(st.x)} straten naar rechts en ${gt(st.y)} straten omhoog. `}Op de kaart staat nu een paarse <b>?</b> en je GPS wijst de weg.`;
    Stad.ververs();
  } else fb.innerHTML = `💡 <strong>Hint:</strong> ${esc(st.q.hint || "Lees de vraag nog eens rustig.")}`;
  bewaar();
}
function slaOver() {
  const m = missie(), x = item(m.id);
  if (!x.opgelost) { x.overgeslagen = true; bewaarTijd(); }
  volgendeMissie();
}
function volgendeMissie() {
  bewaarTijd();
  let volgende = MISSIES.findIndex((m, i) => i > huidig && wijkOpen(m.wijk) && !afgerond(m));
  if (volgende < 0) volgende = MISSIES.findIndex(m => wijkOpen(m.wijk) && !afgerond(m));
  if (volgende < 0) volgende = nieuweBonus();                         // alles af? Dan een nieuwe bonusmissie
  huidig = volgende;
  toonMissie(); tekenTabs(); updateHud(); bewaar();
  if (!S.proef && vragenAantal() >= VRAGEN_DOEL && !S.toetsKlaar && !S.toetsMelding) {
    S.toetsMelding = true;
    const fb = $("feedbackBox"); fb.className = "feedback goed"; fb.innerHTML = "🏆 <strong>De Eindbaas-toets is open!</strong> Klik bovenaan op Eindtoets als je er klaar voor bent.";
  }
}
function updateHud() {
  $("hudLeerling").textContent = "👤 " + S.naam + (S.klas ? " · " + S.klas : "") + (S.niveau === "k" ? " · Kader" : " · Basis");
  $("hudBudget").textContent = "📍 Gevonden: " + (S.gevonden || 0);
  $("hudVragen").textContent = `📝 ${vragenAantal()}/${VRAGEN_DOEL} vragen`; $("hudVragen").classList.toggle("klaar", vragenAantal() >= VRAGEN_DOEL);
  $("hudMunten").textContent = "🪙 " + S.game.munten;
  const pt = MISSIES.reduce((t, m) => t + ((S.items[m.id] && S.items[m.id].punten) || 0), 0);
  $("hudPunten").textContent = `⭐ ${pt} pt`;
  $("hudWanted").textContent = `🚨 Wanted ${S.wanted || 0}/5`;
}
/* ---------------- voorlezen ---------------- */
function spreek(t) {
  try {
    if (!window.speechSynthesis) return; speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(t).replace(/<[^>]+>/g, "").replace(/\((-?[\d,]+)[,;] (-?[\d,]+)\)/g, "x is $1, y is $2").replace(/(\d+),(\d+)/g, "$1 komma $2").replace(/°C/g, " graden").replace(/×/g, " keer ").replace(/−/g, " min "));
    u.lang = "nl-NL"; u.rate = 0.95; speechSynthesis.speak(u);
  } catch (e) {}
}
function leesVoor() { const m = missie(), st = huidigeStap(); spreek(m.verhaal.concat([m.doel, st ? stapTekst(m, st) : ""]).join(". ")); }

/* =============================================================
   KOPPELING MET DE 3D-STAD (gta3d.js)
   ============================================================= */
function gepakt() { const boete = 0;   // je raakt nooit munten kwijt als straf
  S.wanted = 0; Stad.zetWanted(0); updateHud(); bewaar(); return boete; }
function ontsnapt() { S.wanted = 0; Stad.zetWanted(0); /* politie gelost: alle sterren weg */ updateHud(); bewaar(); }
function muntGepakt(n) { S.game.munten += n; S.game.verdiend += n; S.game.straat = (S.game.straat || 0) + n; updateHud(); bewaar(); }
window.Spel = {
  staat: () => S, missie: () => (S ? missie() : null), gepakt, ontsnapt, munt: muntGepakt, garage: () => openGarage(), db,
  doel: () => {
    if (!S) return null; const m = missie(), st = huidigeStap(), x = item(m.id);
    return st && st.t === "rij" ? { x: st.x, y: st.y, naam: st.naam, tekst: plekTekst(m, st.x, st.y), toon: x.hintStap === x.stap } : null;
  },
  bakens: () => (S ? missie().bakens || [] : []),
  lijn: () => {
    if (!S) return []; const m = missie(), x = item(m.id);
    if (m.lijnVast) return m.lijnVast;
    if (!m.lijnRij) return [];
    const klaar = m.stappen.filter((s, i) => s.t === "rij" && (x.opgelost || i < x.stap)).map(s => [s.x, s.y]);
    const allesGereden = m.stappen.filter(s => s.t === "rij").length === klaar.length;
    return m.sluit && allesGereden && klaar.length > 2 ? klaar.concat([klaar[0]]) : klaar;
  },
  schaal: () => (S ? schaalVan(missie()) : BASIS_SCHAAL),
  straatbordjes: () => !!S && (N() === "b" ? missie().wijk <= 1 : missie().wijk === 0),
  hierIsHet,
  hudTekst: () => {
    if (!S) return ""; const m = missie(), st = huidigeStap();
    return `<b>🎯 ${esc(m.titel)}</b>` + (st ? (st.t === "rij" ? `📍 Rijd naar ${esc(plekTekst(m, st.x, st.y))}` : "✍️ Beantwoord de vraag in het missiescherm →") : "✓ Gehaald! Klik op Volgende missie.");
  },
  overtreding: tekst => { if (!S) return; S.wanted = Math.min(5, (S.wanted || 0) + 1); Stad.alarm(S.wanted, tekst); updateHud(); bewaar(); },
  strafGehad: reden => { if (!S) return; S.game.straffen = (S.game.straffen || 0) + 1; bewaar(); },
  tanken: (m, o) => openTank(m, o), energie: () => (S ? (S.energie == null ? 100 : S.energie) : 100), zetEnergie: v => { if (S) S.energie = Math.max(0, Math.min(100, v)); },
  info: () => ({ missies: opgelostAantal(), punten: MISSIES.reduce((t, m) => t + ((S.items[m.id] && S.items[m.id].punten) || 0), 0) })
};

/* =============================================================
   REKENMACHINE (staat naast de opdracht)
   ============================================================= */
let calc = "", calcHist = [], laatsteVak = null, calcNaIs = false;
const mooi = s => String(s).replace(/\./g, ",").replace(/\*/g, " × ").replace(/\//g, " : ").replace(/\+/g, " + ").replace(/(\d|\))-/g, "$1 − ");
function calcToon() { $("calcDisp").textContent = (calc || "0").replace(/\./g, ",").replace(/\*/g, "×").replace(/\//g, "÷"); }
function tekenHist() { $("calcHist").innerHTML = calcHist.map((h, i) => `<div data-i="${i}" title="Gebruik ${esc(mooi(h.u))}">${esc(mooi(h.s))} = <b>${esc(mooi(h.u))}</b></div>`).join(""); $("calcHist").scrollTop = 9999; }
$("calcHist").addEventListener("click", e => { const d = e.target.closest("[data-i]"); if (!d) return; const h = calcHist[+d.dataset.i]; if (h) { calc = h.u; calcNaIs = true; calcToon(); } });
function zetRekenmachine(plek) { const p = $(plek), r = $("rm"); if (p && r && r.parentNode !== p) p.appendChild(r); }
document.addEventListener("focusin", e => { const t = e.target; if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA") && !t.readOnly && t.closest("#missiePaneel, #modalTank, #schermToets")) laatsteVak = t; });
function calcZetIn() {
  const v = laatsteVak && document.body.contains(laatsteVak) && laatsteVak.offsetParent !== null ? laatsteVak : null;
  if (!v || !calc || calc === "Fout") { const k = $("calcZet"); k.textContent = !calc || calc === "Fout" ? "Reken eerst iets uit" : "Klik eerst op een vakje"; setTimeout(() => k.textContent = "↵ Zet in vak", 1600); return; }
  v.value = String(calc).replace(/\./g, ",");
  v.dispatchEvent(new Event("input", { bubbles: true })); v.dispatchEvent(new Event("change", { bubbles: true }));
  v.classList.remove("vak-gevuld"); void v.offsetWidth; v.classList.add("vak-gevuld");
}
function calcAdd(t) { if (calc === "Fout" || (calcNaIs && /[0-9.(]/.test(t))) calc = ""; calcNaIs = false; calc += t; calcToon(); }
function calcClear() { calc = ""; calcNaIs = false; calcToon(); }
function calcBack() { calc = calc === "Fout" || calcNaIs ? "" : calc.slice(0, -1); calcNaIs = false; calcToon(); }
function calcEval() {
  if (!/^[0-9+\-*/().]+$/.test(calc)) { calc = calc ? "Fout" : ""; return calcToon(); }
  const som = calc;
  try { const u = Function('"use strict";return (' + calc + ")")(); calc = Number.isFinite(u) ? String(Math.round(u * 1e8) / 1e8) : "Fout"; }
  catch (e) { calc = "Fout"; }
  calcToon(); calcNaIs = true;
  if (calc !== "Fout" && som !== calc) { calcHist.push({ s: som, u: calc }); if (calcHist.length > 6) calcHist.shift(); tekenHist(); }
  if (S && !$("schermSpel").classList.contains("hidden")) { const x = item(missie().id); x.rekenmachine = (x.rekenmachine || 0) + 1; }
}
$("rm").addEventListener("pointerdown", () => setTimeout(() => { const a = document.activeElement; if (!a || !$("rm").contains(a)) $("rm").focus({ preventScroll: true }); }, 0));
addEventListener("keydown", e => {
  const a = document.activeElement; if (!a || !$("rm").contains(a)) return;
  let ok = true;
  if (/^[0-9+\-*/().]$/.test(e.key)) calcAdd(e.key); else if (e.key === ",") calcAdd("."); else if (e.key === "x" || e.key === "X") calcAdd("*"); else if (e.key === ":") calcAdd("/");
  else if (e.key === "Enter" || e.key === "=") calcEval(); else if (e.key === "Backspace") calcBack(); else if (e.key === "Escape" || e.key === "Delete") calcClear(); else ok = false;
  if (ok) { e.preventDefault(); e.stopPropagation(); }
}, true);

/* =============================================================
   MODALS
   ============================================================= */
function openModal(id) { $(id).classList.add("open"); if (window.Stad) Stad.loslaten(); }
function sluitModal(id) { $(id).classList.remove("open"); if (id === "modalTank") zetRekenmachine($("schermToets").classList.contains("hidden") ? "rmPlekMissie" : "rmPlekToets"); const a = document.activeElement; if (a && a.blur && $(id).contains(a)) a.blur(); }
document.querySelectorAll(".modal-bg").forEach(b => b.addEventListener("click", e => { if (e.target === b && b.id !== "modalCode" && b.dataset.vast !== "1") sluitModal(b.id); }));

/* =============================================================
   EINDBAAS-TOETS: 15 vragen, 3 per paragraaf, 1 poging
   ============================================================= */
let toetsStart = 0, TOETSV = null;
function toetsVragen() {
  if (TOETSV && TOETSV.seed === S.seed && TOETSV.niv === N()) return TOETSV.v;
  const rng = maakRng((S.seed || 1) + 777), v = [];
  Object.keys(VRAAGSOORTEN).forEach(sec => VRAAGSOORTEN[sec].forEach(soort => v.push(maakVraag(sec, rng, N() === "k", soort))));
  v.forEach((q, i) => { q.id = "T" + (i + 1); q.nr = i + 1; });
  TOETSV = { seed: S.seed, niv: N(), v }; return v;
}
function openEindtoets() {
  if (!toetsOpen()) return;
  bewaarTijd();
  $("schermSpel").classList.add("hidden"); $("schermToets").classList.remove("hidden");
  toetsStart = Date.now(); zetRekenmachine("rmPlekToets"); tekenToets(); scrollTo(0, 0);
}
function sluitEindtoets() { $("schermToets").classList.add("hidden"); zetRekenmachine("rmPlekMissie"); naarSpel(); }
const cijferVan = (goed, tot) => Math.round((goed / tot * 9 + 1) * 10) / 10;
function tekenToets() {
  const vs = toetsVragen(), el = $("toetsInhoud");
  if (S.toetsKlaar) {
    const goed = vs.filter(v => S.items[v.id] && S.items[v.id].toetsGoed).length, cijfer = cijferVan(goed, vs.length);
    el.innerHTML = `<div class="feedback ${cijfer >= 5.5 ? "goed" : "fout"}" style="display:block; font-size:1.05rem;">🏆 Je cijfer: <strong>${cijfer.toFixed(1).replace(".", ",")}</strong> · ${goed} van ${vs.length} goed</div>
      <p id="toetsOpslag" class="klein" style="margin:8px 0 14px;">${S.proef ? "Proefmodus: niet opgeslagen." : S.toetsOpgeslagen ? "✓ Je uitslag is opgeslagen bij je docent." : ""}</p>` +
      vs.map(v => { const x = S.items[v.id] || {}; const p = (x.pogingen || [])[0] || {};
        return `<div class="toets-vraag ${x.toetsGoed ? "goed" : "fout"}"><strong>Vraag ${v.nr}.</strong> ${esc(v.vraag)}
          <div style="margin-top:6px;">Jouw antwoord: <strong>${esc((p.antw || "[–]").slice(1, -1))}</strong> ${x.toetsGoed ? "✅" : `❌ · goed antwoord: <strong>${esc(v.juist)}</strong>`}</div></div>`; }).join("") +
      `<button class="btn-cyaan" onclick="openExport()">📋 Kopieer resultaten voor Forms</button>`;
    if (!S.toetsOpgeslagen && !S.proef) toetsNaarDocent();
    return;
  }
  el.innerHTML = `<div class="feedback hint" style="display:block; margin-bottom:14px;">⚠️ Je hebt <strong>één poging</strong>. Er zijn geen hints. Bij een punt vul je eerst x en dan y in.</div>` +
    vs.map(v => `<div class="toets-vraag"><span class="eindterm-tag">${esc(ONDERWERP[v.sec])}</span> <strong>Vraag ${v.nr}.</strong>${vraagBlokHtml(v)}${invoerHtml(v, "t" + v.nr)}</div>`).join("") +
    `<button class="btn-primary" onclick="leverToetsIn()">Lever de toets in 🏁</button><div id="toetsMelding" class="feedback"></div>`;
  vs.forEach(v => koppelInvoer("t" + v.nr, () => {}));
}
function leverToetsIn() {
  const vs = toetsVragen();
  const leeg = vs.filter(v => kijkVraag(v, leesInvoer(v, "t" + v.nr)).leeg).length;
  if (leeg && !confirm(`Je hebt ${leeg} ${leeg === 1 ? "vraag" : "vragen"} nog niet ingevuld. Toch inleveren?`)) return;
  if (!leeg && !confirm("Weet je zeker dat je de toets wilt inleveren? Je hebt maar één poging.")) return;
  const ms = Date.now() - toetsStart;
  vs.forEach(v => {
    const a = leesInvoer(v, "t" + v.nr), r = kijkVraag(v, a), goed = !!r.goed;
    S.items[v.id] = { label: "Toets " + v.nr, vraag: v.vraag, tekst: (v.tekst || []).concat([v.vraag]).join("\n"), toets: true, sec: "toets", secTitel: "Eindbaas-toets",
      volg: 100 + v.nr, juist: "[" + v.juist + "]", opgelost: true, toetsGoed: goed, hint: 0, tijd: Math.round(ms / vs.length), berekeningen: [],
      pogingen: [{ goed, antw: "[" + antwTekst(v, a) + "]", cat: goed ? undefined : (r.leeg ? "Niet ingevuld" : r.cat || "Fout antwoord") }] };
  });
  S.toetsKlaar = true; Stad.toetsKlaar();
  if (vs.filter(v => S.items[v.id].toetsGoed).length >= 11) S.game.badges.toets = true;
  bewaar(); wolkNu(); tekenToets(); scrollTo(0, 0);
}
async function toetsNaarDocent() {
  const el = $("toetsOpslag"), vs = toetsVragen();
  if (!db()) { if (el) el.textContent = "Online opslaan staat uit. Gebruik de kopieerknop."; return; }
  const goed = vs.filter(v => S.items[v.id] && S.items[v.id].toetsGoed).length, cijfer = cijferVan(goed, vs.length);
  try {
    const { error } = await db().from(CFG.TABEL || "resultaten").insert({
      leerling: S.naam, klas: S.klas || null, module: MODULE + " · eindtoets", cijfer, score: goed, totaal: vs.length, gokkans: null,
      samenvatting: `Eindbaas-toets (${S.niveau === "k" ? "kader" : "basis"}): ${goed} van ${vs.length} goed. Missies: ${opgelostAantal()} van 20 gehaald.`,
      export_tekst: exportTekst(), sessie_start: S.start, code: S.code || null,
      details: { niveau: S.niveau, vragen: vs.map(v => ({ id: v.id, sec: v.sec, goed: !!S.items[v.id].toetsGoed, antwoord: S.items[v.id].pogingen[0].antw })) }
    });
    if (error) throw error;
    S.toetsOpgeslagen = true; bewaar();
    if (el) { el.style.color = "var(--groen)"; el.textContent = "✓ Je uitslag is opgeslagen bij je docent."; }
  } catch (e) { if (el) { el.style.color = "var(--rood)"; el.textContent = "Opslaan bij je docent lukte niet. Gebruik de kopieerknop."; } }
}

/* =============================================================
   EXPORT VOOR FORMS
   ============================================================= */
function exportTekst() {
  const regels = [`GTW Coördinatenjacht (Grand Theft Wiskunde) – ${MODULE}`, `Leerling: ${S.naam}`, `Klas: ${S.klas || "-"}`, `Niveau: ${S.niveau === "k" ? "1 Kader (1KB)" : "1 Basis (1BB)"}`,
    `Code: ${S.code || "-"}`, `Datum: ${new Date().toLocaleString("nl-NL")}`, "",
    `Vragen gemaakt: ${vragenAantal()} van ${VRAGEN_DOEL} (${(S.vragen && S.vragen.inEens) || 0} in één keer goed)`,
    `Missies gehaald: ${opgelostAantal()} van 20${S.bonus ? ` · bonusmissies: ${MISSIES.filter(m => m.wijk === 5 && S.items[m.id] && S.items[m.id].opgelost).length}` : ""}`,
    `Punten missies: ${hoofdMissies().reduce((t, m) => t + ((S.items[m.id] && S.items[m.id].punten) || 0), 0)} van 40`,
    `Punten gevonden: ${S.gevonden || 0} · Munten: ${S.game.munten} · Straffen in het verkeer: ${S.game.straffen || 0}`, ""];
  WIJKEN.slice(0, 5).forEach(w => {
    regels.push(w.naam + " (" + w.sec + ")");
    MISSIES.filter(m => m.wijk === w.id).forEach(m => {
      const x = S.items[m.id];
      const st = !x || (!x.pogingen.length && !x.overgeslagen) ? "nog niet gemaakt" : x.opgelost ? `goed (${x.punten} pt, ${x.pogingen.filter(p => !p.goed).length} fout${x.hint ? ", hint" : ""})` : x.overgeslagen ? "overgeslagen" : "nog niet af";
      regels.push(`  Missie ${m.nr} ${m.titel}: ${st}`);
    });
  });
  if (S.toetsKlaar) {
    const vs = toetsVragen(), goed = vs.filter(v => S.items[v.id] && S.items[v.id].toetsGoed).length;
    regels.push("", `Eindbaas-toets: ${goed} van ${vs.length} goed · cijfer ${cijferVan(goed, vs.length).toFixed(1).replace(".", ",")}`);
    vs.forEach(v => regels.push(`  Vraag ${v.nr} (${v.sec}): ${S.items[v.id].toetsGoed ? "goed" : "fout"}`));
  } else regels.push("", "Eindbaas-toets: nog niet gemaakt");
  return regels.join("\n") + (typeof tankSamenvatting === "function" ? tankSamenvatting() : "");
}
function openExport() { $("exportTekst").value = exportTekst(); $("exportMelding").textContent = ""; openModal("modalExport"); }
async function kopieerExport() {
  const t = $("exportTekst");
  try { await navigator.clipboard.writeText(t.value); $("exportMelding").textContent = "Gekopieerd! Plak het met Ctrl+V in Forms of Teams."; }
  catch (e) { t.select(); $("exportMelding").textContent = "Kopiëren lukte niet automatisch. De tekst is geselecteerd: druk op Ctrl+C."; }
}
function downloadTxt() {
  try {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([exportTekst()], { type: "text/plain" }));
    a.download = "gta-coordinatenjacht_" + (S.naam || "leerling").replace(/[^A-Za-z0-9_-]+/g, "_") + ".txt";
    document.body.appendChild(a); a.click(); a.remove();
    $("exportMelding").textContent = "Bestand gedownload.";
  } catch (e) { $("exportMelding").textContent = "Downloaden lukt hier niet. Gebruik de kopieerknop."; }
}

/* =============================================================
   OPSTART
   ============================================================= */
$("inCode").addEventListener("keydown", e => { if (e.key === "Enter") laadVoortgang(); });
$("inNaam").addEventListener("input", () => { $("inNaam").style.borderColor = ""; });
(function () {
  let oud = null; try { oud = JSON.parse(localStorage.getItem(OPSLAG)); } catch (e) {}
  if (!oud || !oud.naam || oud.module !== MODULE) return;
  const box = document.createElement("div"); box.style.marginTop = "12px";
  box.innerHTML = `<button class="btn-sec" style="width:100%;">Verder als ${esc(oud.naam)}${oud.code ? " (" + esc(oud.code) + ")" : ""}</button>`;
  box.firstChild.onclick = () => { S = oud; S.game = Object.assign(nieuweStaat("", "", "b").game, S.game || {}); huidig = S.huidig || 0; naarSpel(); };
  $("loginMelding").before(box);
})();

/* =============================================================
   POP-UP: de missie en de vragen verschijnen als pop-up boven de stad.
   Het spel pauzeert zolang de pop-up open is. Klik op de missie linksboven
   in de stad (of op 📋 Missie) om hem weer te openen.
   ============================================================= */
function openMissie() {
  if (!S || $("schermSpel").classList.contains("hidden")) return;
  zetRekenmachine("rmPlekMissie");
  if (!$("modalMissie").classList.contains("open")) openModal("modalMissie");
}
function sluitMissie() { sluitModal("modalMissie"); }

/* =============================================================
   EXTRA MUNTEN VOOR JE BEREKENING: schrijf je berekening op (met een
   getal en een rekenteken, bijv. 3,5 × 1000 = 3500) en je krijgt +2 🪙 extra
   bij een goed antwoord.
   ============================================================= */
const BEREKENING_BONUS = 2;
const berekeningOk = s => { s = String(s || ""); return /\d/.test(s) && /[x×*:\/+\-−=÷]/.test(s) && s.replace(/\s/g, "").length >= 3; };
function berekeningBeloning(ber) {
  if (!S || !berekeningOk(ber)) return "";
  S.game.munten += BEREKENING_BONUS; S.game.verdiend += BEREKENING_BONUS; S.game.berekeningBonus = (S.game.berekeningBonus || 0) + 1;
  updateHud();
  return ` <span class="munt-erbij">+${BEREKENING_BONUS} 🪙 voor je berekening</span>`;
}
const BER_LABEL = `✍️ Je berekening <span class="ber-bonus">+${2} 🪙 extra als je hem opschrijft!</span>`;
