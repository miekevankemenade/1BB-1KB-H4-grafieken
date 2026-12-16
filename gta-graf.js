/* =============================================================
   GRAFIEKEN-VRAGEN — klas 1 · H4 Grafieken
   - svgAssen(): tekent een assenstelsel met punten, letters en een grafiek
   - maakVraag(): maakt een vraag bij §4.1 t/m §4.5 (basis of kader)
   - invoerHtml() / leesInvoer() / kijkVraag(): invullen en nakijken
   - het oplaadstation (⚡ energie) en de checkpoints gebruiken deze vragen
   Gebruikt globals uit gta.js: S, N, $, esc, spreek, openModal,
   sluitModal, bewaar, updateHud, zetRekenmachine.
   ============================================================= */
"use strict";

/* ---------------- toeval dat je kunt herhalen (per leerling hetzelfde) ---------------- */
function maakRng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const rInt = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
const rKies = (rng, arr) => arr[Math.floor(rng() * arr.length)];
function schud(rng, arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------------- getallen en punten netjes schrijven ---------------- */
const gt = x => String(Math.round(x * 100) / 100).replace(".", ",");
const heel = x => Math.abs(x - Math.round(x)) < 1e-9;
/* (3, 5) — met kommagetallen gebruik je een puntkomma: (2,5; 3) */
const ptTekst = (x, y) => heel(x) && heel(y) ? `(${gt(x)}, ${gt(y)})` : `(${gt(x)}; ${gt(y)})`;

const ONDERWERP = {
  "4.1": "§4.1 Assenstelsel en coördinaten",
  "4.2": "§4.2 Werken met coördinaten",
  "4.3": "§4.3 Grafieken aflezen",
  "4.4": "§4.4 Grafieken tekenen bij een tabel",
  "4.5": "§4.5 Langs de assen · wiskunde is overal"
};

/* =============================================================
   SVG: een assenstelsel van 0 t/m n hokjes (standaard 8)
   o = { punten:[[x,y]], lijn:true, letters:[{x,y,l,kleur}], sx, sy, ex, ey, n, breed, zaag }
   x en y zijn in hokjes; sx/sy = hoeveel één hokje waard is.
   ============================================================= */
function svgAssen(o) {
  o = Object.assign({ punten: [], lijn: true, letters: [], sx: 1, sy: 1, ex: "", ey: "", n: 8, ny: null, breed: 300 }, o || {});
  const nx = o.n, ny = o.ny || o.n, W = o.breed, H = Math.round(W * 0.86), L = 42, R = 16, T = 14, B = 34;
  const cw = (W - L - R) / nx, ch = (H - T - B) / ny, X = v => L + v * cw, Y = v => H - B - v * ch;
  let s = `<svg class="assen" viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px" role="img" aria-label="assenstelsel">`;
  s += `<rect x="0" y="0" width="${W}" height="${H}" fill="#101014" rx="4"/>`;
  for (let i = 0; i <= nx; i++) s += `<line x1="${X(i)}" y1="${Y(0)}" x2="${X(i)}" y2="${Y(ny)}" stroke="#2e2e36" stroke-width="1"/>`;
  for (let j = 0; j <= ny; j++) s += `<line x1="${X(0)}" y1="${Y(j)}" x2="${X(nx)}" y2="${Y(j)}" stroke="#2e2e36" stroke-width="1"/>`;
  s += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(nx) + 10}" y2="${Y(0)}" stroke="#e2342a" stroke-width="2.2"/><path d="M${X(nx) + 12},${Y(0)} l-8,-4 v8 z" fill="#e2342a"/>`;
  s += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(ny) - 8}" stroke="#e2342a" stroke-width="2.2"/><path d="M${X(0)},${Y(ny) - 10} l-4,8 h8 z" fill="#e2342a"/>`;
  for (let i = 0; i <= nx; i++) s += `<text x="${X(i)}" y="${Y(0) + 15}" fill="#ddd" font-size="11" text-anchor="middle" font-family="Oswald,Arial">${gt(i * o.sx)}</text>`;
  for (let j = 1; j <= ny; j++) s += `<text x="${X(0) - 6}" y="${Y(j) + 4}" fill="#ddd" font-size="11" text-anchor="end" font-family="Oswald,Arial">${gt(j * o.sy)}</text>`;
  s += `<text x="${X(nx)}" y="${H - 4}" fill="#ff8a80" font-size="11" text-anchor="end" font-family="Oswald,Arial">${esc(o.ex || "x")}</text>`;
  s += `<text x="${X(0) + 6}" y="${T - 2}" fill="#ff8a80" font-size="11" font-family="Oswald,Arial">${esc(o.ey || "y")}</text>`;
  if (o.punten.length > 1 && o.lijn) s += `<polyline points="${o.punten.map(([a, b]) => X(a) + "," + Y(b)).join(" ")}" fill="none" stroke="#2bf0ff" stroke-width="2.6" stroke-linejoin="round"/>`;
  o.punten.forEach(([a, b]) => { s += `<circle cx="${X(a)}" cy="${Y(b)}" r="3.4" fill="#2bf0ff"/>`; });
  o.letters.forEach(p => { s += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="5" fill="${p.kleur || "#F0C000"}" stroke="#000"/><text x="${X(p.x) + 7}" y="${Y(p.y) - 6}" fill="${p.kleur || "#F0C000"}" font-size="13" font-weight="700" font-family="Oswald,Arial">${esc(p.l)}</text>`; });
  return s + "</svg>";
}
function tabelHtml(kopX, kopY, xs, ys, leeg) {
  const cel = (v, i, rij) => (leeg && leeg.includes(i) && rij === 1) ? `<td class="tb-leeg">?</td>` : `<td>${v === null ? "" : gt(v)}</td>`;
  return `<table class="gtabel"><tr><th>${esc(kopX)}</th>${xs.map((v, i) => cel(v, i, 0)).join("")}</tr><tr><th>${esc(kopY)}</th>${ys.map((v, i) => cel(v, i, 1)).join("")}</tr></table>`;
}

/* =============================================================
   GRAFIEKEN MAKEN
   ============================================================= */
const CONTEXTEN = [
  { naam: "temperatuur", titel: "Temperatuur op een winterdag", ex: "tijd (uur)", ey: "temperatuur (°C)", xw: "uur", yw: "°C", vraagY: a => `Hoeveel graden was het na ${a} uur?`, vraagMax: "Na hoeveel uur was het het warmst?", vraagMin: "Na hoeveel uur was het het koudst?" },
  { naam: "wachtkamer", titel: "Mensen in de wachtkamer", ex: "tijd (uur)", ey: "aantal mensen", xw: "uur", yw: "mensen", vraagY: a => `Hoeveel mensen zaten er na ${a} uur in de wachtkamer?`, vraagMax: "Na hoeveel uur zaten er de meeste mensen?", vraagMin: "Na hoeveel uur zaten er de minste mensen?" },
  { naam: "water", titel: "Waterhoogte in de sloot", ex: "tijd (dagen)", ey: "waterhoogte (dm)", xw: "dagen", yw: "dm", vraagY: a => `Hoe hoog stond het water na ${a} dagen (in dm)?`, vraagMax: "Na hoeveel dagen stond het water het hoogst?", vraagMin: "Na hoeveel dagen stond het water het laagst?" },
  { naam: "vlieger", titel: "Hoogte van een vlieger", ex: "tijd (minuten)", ey: "hoogte (m)", xw: "minuten", yw: "m", vraagY: a => `Hoe hoog was de vlieger na ${a} minuten?`, vraagMax: "Na hoeveel minuten was de vlieger het hoogst?", vraagMin: "Na hoeveel minuten was de vlieger het laagst?" }
];
/* Een grafiek met 9 punten (x = 0..8) en één duidelijke hoogste en laagste waarde */
function maakGrafiek(rng) {
  for (let poging = 0; poging < 200; poging++) {
    const ys = [rInt(rng, 1, 5)];
    for (let i = 1; i <= 8; i++) ys.push(Math.max(0, Math.min(8, ys[i - 1] + rKies(rng, [-2, -1, 0, 1, 1, 2]))));
    const mx = Math.max(...ys), mn = Math.min(...ys);
    if (ys.filter(v => v === mx).length === 1 && ys.filter(v => v === mn).length === 1 && mx - mn >= 4) return ys.map((y, x) => [x, y]);
  }
  return [[0, 2], [1, 3], [2, 5], [3, 7], [4, 6], [5, 4], [6, 4], [7, 2], [8, 1]];
}
const trendVan = (pts, a, b) => { const d = pts[b][1] - pts[a][1]; let mono = true; for (let i = a; i < b; i++) { const s = Math.sign(pts[i + 1][1] - pts[i][1]); if (s !== Math.sign(d)) mono = false; } return mono ? (d > 0 ? "stijgend" : d < 0 ? "dalend" : "constant") : null; };
/* Grafiek uit drie stukken (voor 'welk verhaal past?') */
const STUK = { s: "stijgt", d: "daalt", c: "blijft gelijk" };
function maakStukkenGrafiek(rng, patroon) {
  let y = patroon[0] === "d" ? rInt(rng, 5, 7) : patroon[0] === "c" ? rInt(rng, 3, 5) : rInt(rng, 0, 2);
  const pts = [[0, y]];
  patroon.forEach((p, i) => {
    const lengte = i === 1 ? 2 : 3;
    for (let k = 0; k < lengte; k++) { if (p === "s") y = Math.min(8, y + 1); if (p === "d") y = Math.max(0, y - 1); pts.push([pts.length, y]); }
  });
  return pts;
}

/* =============================================================
   VRAGEN MAKEN — maakVraag(sec, rng, kader, variant)
   type: "punt" (x en y invullen), "getal" of "mk" (meerkeuze)
   ============================================================= */
const ptOk = (x, y) => x >= 0 && y >= 0 && x <= 8 && y <= 8;
function randPunt(rng, k, opts) {
  opts = opts || {};
  for (let n = 0; n < 100; n++) {
    let x = rInt(rng, opts.min || 0, opts.max || 8), y = rInt(rng, opts.min || 0, opts.max || 8);
    if (k && rng() < 0.5) { if (rng() < 0.5 && x < 8) x += 0.5; else if (y < 8) y += 0.5; }
    if (opts.nietAs && (x === 0 || y === 0)) continue;
    if (opts.anders && Math.abs(x - y) < 1) continue;
    return [x, y];
  }
  return [3, 5];
}
function vraagPunt(sec, tekst, vraag, x, y, extra) {
  return Object.assign({ sec, type: "punt", tekst, vraag, antwoord: [x, y], juist: ptTekst(x, y),
    hint: "Begin bij de oorsprong (0, 0). Eerst x: hoeveel stappen naar rechts? Dan y: hoeveel stappen omhoog?",
    uitleg: `Het punt is ${ptTekst(x, y)}: ${gt(x)} naar rechts en ${gt(y)} omhoog.` }, extra || {});
}
function vraagGetal(sec, tekst, vraag, antw, extra) {
  return Object.assign({ sec, type: "getal", tekst, vraag, antwoord: antw, juist: gt(antw), fouten: [] }, extra || {});
}
function vraagMk(sec, tekst, vraag, opties, goed, extra) {
  return Object.assign({ sec, type: "mk", tekst, vraag, opties, antwoord: goed, juist: opties[goed] }, extra || {});
}
function mkSchud(rng, goedTekst, fout) {
  const opties = schud(rng, [goedTekst].concat(fout)); return [opties, opties.indexOf(goedTekst)];
}

const VRAAGSOORTEN = {
  "4.1": ["aflezen", "as", "welkPunt"],
  "4.2": ["verschuif", "hoekpunt", "midden"],
  "4.3": ["grafY", "grafMax", "trend"],
  "4.4": ["tabelLeeg", "tabelPunt", "tabelTrend"],
  "4.5": ["stapLees", "stapKies", "verband"]
};
function maakVraag(sec, rng, k, soort) {
  rng = rng || Math.random;
  soort = soort || rKies(rng, VRAAGSOORTEN[sec]);
  switch (soort) {
    /* ---------- §4.1 ---------- */
    case "aflezen": {
      const [x, y] = randPunt(rng, k, { nietAs: true, anders: true });
      return vraagPunt("4.1", [`In het assenstelsel zie je punt A.`], "Wat zijn de coördinaten van punt A?", x, y, { svg: svgAssen({ letters: [{ x, y, l: "A" }] }) });
    }
    case "as": {
      const a = rInt(rng, 1, 8), wat = rKies(rng, ["x", "y", "o", "geen"]);
      const p = wat === "x" ? [a, 0] : wat === "y" ? [0, a] : wat === "o" ? [0, 0] : [a, rInt(rng, 1, 8)];
      const goed = { x: "op de x-as", y: "op de y-as", o: "in de oorsprong", geen: "op geen van beide assen" }[wat];
      return vraagMk("4.1", [`Kijk naar het punt ${ptTekst(p[0], p[1])}.`], "Waar ligt dit punt?", ["op de x-as", "op de y-as", "in de oorsprong", "op geen van beide assen"], ["op de x-as", "op de y-as", "in de oorsprong", "op geen van beide assen"].indexOf(goed),
        { hint: "Is x gelijk aan 0? Dan ligt het punt op de y-as. Is y gelijk aan 0? Dan op de x-as. Allebei 0? Dan is het de oorsprong.", uitleg: `${ptTekst(p[0], p[1])} ligt ${goed}.` });
    }
    case "welkPunt": {
      let [x, y] = randPunt(rng, false, { nietAs: true, anders: true, min: 1 });
      const pts = schud(rng, [[x, y], [y, x], [x, Math.max(0, y - 1) === y ? y + 1 : y - 1], [Math.min(8, x + 1) === x ? x - 1 : x + 1, y]]);
      const letters = ["A", "B", "C", "D"], goed = pts.findIndex(p => p[0] === x && p[1] === y);
      return vraagMk("4.1", ["In het assenstelsel staan de punten A, B, C en D."], `Welk punt heeft de coördinaten ${ptTekst(x, y)}?`, letters.map(l => "punt " + l), goed,
        { svg: svgAssen({ letters: pts.map((p, i) => ({ x: p[0], y: p[1], l: letters[i] })) }), hint: "Eerst x (naar rechts), dan y (omhoog).", uitleg: `Punt ${letters[goed]}: ${x} naar rechts en ${y} omhoog.`, cats: { [pts.findIndex(p => p[0] === y && p[1] === x)]: "x en y omgedraaid" } });
    }
    /* ---------- §4.2 ---------- */
    case "verschuif": {
      let x, y, dx, dy;
      do { [x, y] = randPunt(rng, k, { min: 2, max: 6 }); dx = rKies(rng, [-2, -1, 1, 2, 3]); dy = rKies(rng, [-2, -1, 1, 2, 3]); } while (!ptOk(x + dx, y + dy));
      const z = (d, plus, min) => `${Math.abs(d)} naar ${d > 0 ? plus : min}`;
      return vraagPunt("4.2", [`Punt A ligt op ${ptTekst(x, y)}.`, `Punt B ligt ${z(dx, "rechts", "links")} en ${z(dy, "boven", "beneden")} van A.`], "Wat zijn de coördinaten van punt B?", x + dx, y + dy,
        { hint: "Naar rechts of links verandert de x. Naar boven of beneden verandert de y.", uitleg: `x: ${gt(x)} ${dx > 0 ? "+" : "−"} ${Math.abs(dx)} = ${gt(x + dx)}, y: ${gt(y)} ${dy > 0 ? "+" : "−"} ${Math.abs(dy)} = ${gt(y + dy)}. B = ${ptTekst(x + dx, y + dy)}.` });
    }
    case "hoekpunt": {
      const x = rInt(rng, 1, 3), y = rInt(rng, 1, 3), w = rInt(rng, 2, 4), h = k ? rInt(rng, 2, 4) : w;
      const hoeken = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], mis = rInt(rng, 0, 3), lt = ["A", "B", "C", "D"];
      const gegeven = hoeken.map((p, i) => ({ x: p[0], y: p[1], l: lt[i] })).filter((p, i) => i !== mis);
      return vraagPunt("4.2", [`ABCD is een ${w === h ? "vierkant" : "rechthoek"}.`, `Je ziet de hoekpunten ${gegeven.map(p => p.l + " " + ptTekst(p.x, p.y)).join(", ")}.`], `Wat zijn de coördinaten van hoekpunt ${lt[mis]}?`, hoeken[mis][0], hoeken[mis][1],
        { svg: svgAssen({ letters: gegeven }), hint: "Een hoekpunt heeft dezelfde x als het punt erboven of eronder, en dezelfde y als het punt ernaast.", uitleg: `${lt[mis]} = ${ptTekst(hoeken[mis][0], hoeken[mis][1])}.` });
    }
    case "midden": {
      const y = rInt(rng, 1, 7), a = rInt(rng, 0, 3), d = k ? rInt(rng, 3, 5) : rKies(rng, [2, 4]), b = a + d, m = (a + b) / 2, hor = rng() < 0.6;
      const A = hor ? [a, y] : [y, a], Bp = hor ? [b, y] : [y, b], M = hor ? [m, y] : [y, m];
      return vraagPunt("4.2", [`Punt A is ${ptTekst(A[0], A[1])} en punt B is ${ptTekst(Bp[0], Bp[1])}.`], "Welk punt ligt precies in het midden tussen A en B?", M[0], M[1],
        { svg: svgAssen({ letters: [{ x: A[0], y: A[1], l: "A" }, { x: Bp[0], y: Bp[1], l: "B" }] }), hint: `A en B liggen ${d} hokjes uit elkaar. Het midden ligt de helft daarvan verder dan A.`, uitleg: `De helft van ${d} is ${gt(d / 2)}. Het midden is ${ptTekst(M[0], M[1])}.` });
    }
    /* ---------- §4.3 ---------- */
    case "grafY": {
      const c = rKies(rng, CONTEXTEN), pts = maakGrafiek(rng);
      let a = rInt(rng, 1, 7), ya = pts[a][1];
      if (k && rng() < 0.5) { const i = rInt(rng, 0, 7); a = i + 0.5; ya = (pts[i][1] + pts[i + 1][1]) / 2; }
      return vraagGetal("4.3", [`De grafiek hoort bij: ${c.titel.toLowerCase()}.`], c.vraagY(gt(a)), ya,
        { svg: svgAssen({ punten: pts, ex: c.ex, ey: c.ey }), eenheid: c.yw, hint: `Zoek ${gt(a)} op de horizontale as. Ga recht omhoog tot de grafiek en kijk dan opzij naar de verticale as.`, uitleg: `Bij ${gt(a)} ${c.xw} hoort ${gt(ya)} ${c.yw}.` });
    }
    case "grafMax": {
      const c = rKies(rng, CONTEXTEN), pts = maakGrafiek(rng), max = rng() < 0.6, ys = pts.map(p => p[1]);
      const x = ys.indexOf(max ? Math.max(...ys) : Math.min(...ys));
      return vraagGetal("4.3", [`De grafiek hoort bij: ${c.titel.toLowerCase()}.`], max ? c.vraagMax : c.vraagMin, x,
        { svg: svgAssen({ punten: pts, ex: c.ex, ey: c.ey }), eenheid: c.xw, hint: `Zoek het ${max ? "hoogste" : "laagste"} punt van de grafiek. Kijk dan recht naar beneden naar de horizontale as.`, uitleg: `Het ${max ? "hoogste" : "laagste"} punt is ${ptTekst(x, ys[x])}. Dus na ${x} ${c.xw}.`,
          fouten: [{ w: ys[x], bericht: "Dat is de waarde op de verticale as. Gevraagd is het tijdstip: kijk naar de horizontale as.", cat: "Verkeerde as afgelezen" }] });
    }
    case "trend": {
      const c = rKies(rng, CONTEXTEN);
      for (let n = 0; n < 60; n++) {
        const pts = maakGrafiek(rng), a = rInt(rng, 0, 6), b = a + rInt(rng, 1, 2), t = b <= 8 ? trendVan(pts, a, b) : null;
        if (!t) continue;
        const opties = ["stijgend", "dalend", "constant"];
        return vraagMk("4.3", [`De grafiek hoort bij: ${c.titel.toLowerCase()}.`], `Is de grafiek tussen ${a} en ${b} ${c.xw} stijgend, dalend of constant?`, opties, opties.indexOf(t),
          { svg: svgAssen({ punten: pts, ex: c.ex, ey: c.ey }), hint: "Lees van links naar rechts. Gaat de lijn omhoog? Dan is hij stijgend. Omlaag? Dalend. Recht vooruit? Constant.", uitleg: `Van ${ptTekst(a, pts[a][1])} naar ${ptTekst(b, pts[b][1])}: de grafiek is ${t}.` });
      }
      return maakVraag("4.3", rng, k, "grafY");
    }
    /* ---------- §4.4 ---------- */
    case "tabelLeeg": {
      const ctx = rKies(rng, [["aantal uren", "lengte kaars (cm)", -1], ["aantal weken", "spaargeld (euro)", 1], ["aantal minuten", "water in het bad (liter)", 1]]);
      const stap = k ? rKies(rng, [3, 4, 6, 15]) : rKies(rng, [2, 5, 10]), start = ctx[2] < 0 ? stap * rInt(rng, 6, 8) : k ? rInt(rng, 2, 20) : rKies(rng, [0, 5, 10]);
      const xs = [0, 1, 2, 3, 4, 5], ys = xs.map(x => start + ctx[2] * stap * x), leeg = rInt(rng, 2, 4);
      return vraagGetal("4.4", ["De tabel hoort bij een rechte grafiek: elke stap gaat het evenveel " + (ctx[2] < 0 ? "omlaag" : "omhoog") + "."], `Welk getal hoort op de plek van het vraagteken?`, ys[leeg],
        { tabel: tabelHtml(ctx[0], ctx[1], xs, ys, [leeg]), hint: `Kijk hoeveel er elke stap ${ctx[2] < 0 ? "af" : "bij"} gaat: van ${gt(ys[0])} naar ${gt(ys[1])}.`, uitleg: `Elke stap gaat er ${stap} ${ctx[2] < 0 ? "af" : "bij"}. Dus ${gt(ys[leeg])}.` });
    }
    case "tabelPunt": {
      const xs = [0, 1, 2, 3, 4], ys = xs.map(() => rInt(rng, 0, 8)), i = rInt(rng, 1, 4);
      return vraagPunt("4.4", ["Je tekent de grafiek bij deze tabel."], `Welk punt teken je bij de ${["eerste", "tweede", "derde", "vierde", "vijfde"][i]} kolom?`, xs[i], ys[i],
        { tabel: tabelHtml("x", "y", xs, ys), hint: "De bovenste rij is x (naar rechts), de onderste rij is y (omhoog).", uitleg: `In die kolom staat x = ${xs[i]} en y = ${ys[i]}. Het punt is ${ptTekst(xs[i], ys[i])}.` });
    }
    case "tabelTrend": {
      const t = rKies(rng, ["stijgend", "dalend", "constant"]), xs = [0, 1, 2, 3, 4];
      const s = rInt(rng, 1, 3), b = t === "dalend" ? rInt(rng, 13, 20) : rInt(rng, 2, 6);
      const ys = xs.map(x => t === "stijgend" ? b + s * x : t === "dalend" ? b - s * x : b);
      const opties = ["stijgend", "dalend", "constant"];
      return vraagMk("4.4", ["Je tekent de grafiek bij deze tabel."], "Wat voor grafiek krijg je?", opties, opties.indexOf(t),
        { tabel: tabelHtml("tijd (uur)", "hoeveelheid", xs, ys), hint: "Kijk naar de onderste rij: worden de getallen groter, kleiner of blijven ze gelijk?", uitleg: `De getallen ${t === "stijgend" ? "worden groter" : t === "dalend" ? "worden kleiner" : "blijven gelijk"}. De grafiek is ${t}.` });
    }
    /* ---------- §4.5 ---------- */
    case "stapLees": {
      const sy = k ? rKies(rng, [25, 50, 0.5]) : rKies(rng, [2, 5, 10]), sx = k ? rKies(rng, [1, 2]) : 1;
      let x = rInt(rng, 1, 7), y = rInt(rng, 1, 7); if (k && rng() < 0.4) y += 0.5;
      return vraagGetal("4.5", ["Kijk goed naar de getallen langs de verticale as."], "Welk getal hoort bij punt A op de verticale as?", y * sy,
        { svg: svgAssen({ letters: [{ x, y, l: "A" }], sx, sy, ex: "x", ey: "y" }), hint: `Eén hokje omhoog is ${gt(sy)}. Tel de hokjes tot punt A en reken: aantal hokjes × ${gt(sy)}.`, uitleg: `A ligt ${gt(y)} hokjes hoog. ${gt(y)} × ${gt(sy)} = ${gt(y * sy)}.`,
          fouten: [{ w: y, bericht: `Je telde de hokjes. Maar één hokje is ${gt(sy)}, niet 1.`, cat: "Stapgrootte vergeten" }] });
    }
    case "stapKies": {
      const stappen = [1, 2, 5, 10, 20, 50, 100], i = rInt(rng, 2, 6), stap = stappen[i], max = rInt(rng, stappen[i - 1] * 8 + 1, stap * 8);
      const fout = stappen.filter(s => s !== stap); const [opties, goed] = mkSchud(rng, String(stap), schud(rng, fout).slice(0, 3).map(String));
      return vraagMk("4.5", [`Je tekent een grafiek. Het grootste getal in je tabel is ${max}.`, "Je verticale as heeft 8 hokjes."], "Welke stapgrootte per hokje is het handigst? (De kleinste stap waarbij alles past.)", opties, goed,
        { hint: `8 hokjes × de stap moet minstens ${max} zijn. Probeer de stappen: 8 × 10 = 80, 8 × 20 = 160 …`, uitleg: `8 × ${stap} = ${8 * stap}: daar past ${max} in. Met een kleinere stap past het niet.` });
    }
    case "verband": {
      const v = rKies(rng, [
        ["Hoe langer je belt, hoe hoger de rekening.", "stijgende grafiek"],
        ["Een kaars brandt op: hoe langer hij brandt, hoe korter hij wordt.", "dalende grafiek"],
        ["Je betaalt elke maand hetzelfde bedrag voor je abonnement.", "constante grafiek"],
        ["Je telefoon loopt overdag leeg en laad je elke nacht weer helemaal op.", "zaagtandgrafiek"],
        ["Een regenton loopt vol en wordt dan in één keer leeggegooid. Dat gebeurt steeds opnieuw.", "zaagtandgrafiek"],
        ["Hoe meer kilometers je fietst, hoe meer tijd het kost.", "stijgende grafiek"]]);
      const opties = ["stijgende grafiek", "dalende grafiek", "constante grafiek", "zaagtandgrafiek"];
      return vraagMk("4.5", [v[0]], "Welke soort grafiek past hierbij?", opties, opties.indexOf(v[1]),
        { hint: "Stijgend: wordt meer. Dalend: wordt minder. Constant: blijft gelijk. Zaagtand: steeds omhoog en dan in één keer omlaag (of andersom).", uitleg: `Dit is een ${v[1]}.` });
    }
  }
  return maakVraag("4.1", rng, k, "aflezen");
}

/* =============================================================
   INVULLEN EN NAKIJKEN
   ============================================================= */
function leesGetal(t) {
  let s = String(t == null ? "" : t).trim().replace(/\s|°c|°|cm|km|uur|euro|€/gi, "");
  s = s.replace(",", ".");
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  return parseFloat(s);
}
function invoerHtml(q, pre) {
  if (q.type === "punt") return `<div class="pt-in">( <input id="${pre}X" inputmode="decimal" autocomplete="off" placeholder="x" aria-label="x-coördinaat"> <b>;</b> <input id="${pre}Y" inputmode="decimal" autocomplete="off" placeholder="y" aria-label="y-coördinaat"> )<span class="klein"> eerst x, dan y</span></div>`;
  if (q.type === "mk") return `<div class="mk-rij" id="${pre}M">${q.opties.map((o, i) => `<button type="button" class="mk-knop" data-i="${i}">${esc(o)}</button>`).join("")}</div>`;
  return `<div class="pt-in"><input id="${pre}G" inputmode="decimal" autocomplete="off" placeholder="?" aria-label="antwoord" style="width:110px">${q.eenheid ? ` <span>${esc(q.eenheid)}</span>` : ""}</div>`;
}
function koppelInvoer(pre, opEnter) {
  const m = $(pre + "M");
  if (m) m.addEventListener("click", e => { const b = e.target.closest(".mk-knop"); if (!b) return; m.querySelectorAll(".mk-knop").forEach(x => x.classList.toggle("gekozen", x === b)); m.dataset.keuze = b.dataset.i; });
  [pre + "X", pre + "Y", pre + "G"].forEach(id => { const i = $(id); if (i) i.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); opEnter(); } }); });
}
function leesInvoer(q, pre) {
  if (q.type === "punt") return [leesGetal(($(pre + "X") || {}).value), leesGetal(($(pre + "Y") || {}).value)];
  if (q.type === "mk") { const m = $(pre + "M"); return m && m.dataset.keuze != null && m.dataset.keuze !== "" ? +m.dataset.keuze : null; }
  return leesGetal(($(pre + "G") || {}).value);
}
const zelfdeG = (a, b) => a != null && Math.abs(a - b) < 0.011;
function antwTekst(q, v) {
  if (q.type === "punt") return v && v[0] != null && v[1] != null ? ptTekst(v[0], v[1]) : "…";
  if (q.type === "mk") return v == null ? "…" : q.opties[v];
  return v == null ? "…" : gt(v);
}
/* geeft { goed, leeg, bericht, cat } */
function kijkVraag(q, v) {
  if (q.type === "punt") {
    if (!v || v[0] == null || v[1] == null) return { leeg: true, bericht: "Vul de x én de y in (alleen getallen)." };
    const [x, y] = q.antwoord;
    if (zelfdeG(v[0], x) && zelfdeG(v[1], y)) return { goed: true };
    if (zelfdeG(v[0], y) && zelfdeG(v[1], x)) return { bericht: "Je hebt x en y omgedraaid. Eerst x (naar rechts), dan y (omhoog).", cat: "x en y omgedraaid" };
    if (zelfdeG(v[0], x) || zelfdeG(v[1], y)) return { bericht: `Bijna! De ${zelfdeG(v[0], x) ? "x" : "y"} klopt, maar de ${zelfdeG(v[0], x) ? "y" : "x"} niet.`, cat: zelfdeG(v[0], x) ? "y-coördinaat fout" : "x-coördinaat fout" };
    return { bericht: "Dat punt klopt niet. Begin bij de oorsprong: eerst naar rechts (x), dan omhoog (y).", cat: "Ander punt" };
  }
  if (q.type === "mk") {
    if (v == null) return { leeg: true, bericht: "Klik eerst op een antwoord." };
    if (v === q.antwoord) return { goed: true };
    return { bericht: "Dat is niet het goede antwoord.", cat: (q.cats && q.cats[v]) || "Verkeerde keuze: " + q.opties[v] };
  }
  if (v == null) return { leeg: true, bericht: "Typ alleen een getal, bijvoorbeeld 4 of 2,5." };
  if (zelfdeG(v, q.antwoord)) return { goed: true };
  for (const f of q.fouten || []) if (zelfdeG(v, f.w)) return { bericht: f.bericht, cat: f.cat };
  return { bericht: "Dat getal klopt niet.", cat: Math.abs(v - q.antwoord) <= 1 ? "Bijna: één hokje verkeerd" : "Fout afgelezen" };
}
function vraagBlokHtml(q) {
  return `${q.tekst && q.tekst.length ? `<div class="vraag-tekst">${q.tekst.map(z => `<p>${esc(z)}</p>`).join("")}</div>` : ""}${q.svg ? `<div class="svg-plek">${q.svg}</div>` : ""}${q.tabel ? `<div class="tabel-plek">${q.tabel}</div>` : ""}<p class="opdracht-lijn">${esc(q.vraag)}</p>`;
}

/* =============================================================
   OPLAADSTATION + CHECKPOINTS
   Energie loopt leeg tijdens het rijden. Een vraag goed = opladen.
   Checkpoint (blauwe ring): verplicht, het scherm gaat pas dicht als hij goed is.
   ============================================================= */
const ENERGIE_GOED = 45, ENERGIE_LATER = 30;
let TQ = null, tankPogingen = 0, tankHint = false, tankStart = 0, tankModus = "zelf", tankOpties = {};
const TANK_VERPLICHT = m => m === "checkpoint" || m === "stunt";
function tankStaat() {
  if (S.energie == null) S.energie = 100;
  if (!S.tank) S.tank = { gemaakt: 0, goed: 0, inEens: 0, fout: 0, soort: {}, log: [] };
  return S.tank;
}
/* Vragen over de paragrafen die je al hebt gehad (open wijken) */
function tankSec() { const open = typeof openSecs === "function" ? openSecs() : ["4.1"]; return rKies(Math.random, open); }
function openTank(modus, opties) {
  if (!S) return;
  if (modus === true) modus = "leeg"; else if (modus === false) modus = "zelf";
  if (modus) { tankModus = modus; tankOpties = opties || {}; }
  tankStaat();
  TQ = maakVraag(tankSec(), Math.random, N() === "k"); tankPogingen = 0; tankHint = false; tankStart = Date.now();
  $("tankTitel").textContent = { leeg: "⚡ Energie op! Laad je auto op", zelf: "⚡ Oplaadstation", checkpoint: "🏁 Checkpoint! Los de vraag op", stunt: "🔥 STUNT! Los de vraag op voor +50 🪙", borg: "🚔 Borg betalen: reken dit uit en je bent vrij", aankoop: "🛍️ Reken deze vraag uit om te betalen" }[tankModus] || "⚡ Oplaadstation";
  const vast = TANK_VERPLICHT(tankModus);
  $("tankSluit").style.display = vast ? "none" : ""; $("modalTank").dataset.vast = vast ? "1" : "";
  tekenTank(); zetRekenmachine("rmPlekTank"); openModal("modalTank");
  setTimeout(() => { const i = document.querySelector("#tankInhoud input"); if (i) i.focus(); }, 80);
}
function tekenTank() {
  const q = TQ, t = tankStaat();
  $("tankInhoud").innerHTML = `
    <div class="tank-meter"><span>Energie</span><div class="tank-balk"><i style="width:${Math.round(S.energie)}%"></i></div><b>${Math.round(S.energie)}%</b></div>
    <span class="eindterm-tag">${esc(ONDERWERP[q.sec])}</span>
    ${vraagBlokHtml(q)}
    ${invoerHtml(q, "tq")}
    <label class="ber-lab" for="tqBer">${BER_LABEL}</label><textarea id="tqBer" class="ber-in" placeholder="bijv. 6 − 2 = 4"></textarea>
    <div class="hulp-balk" style="margin-top:12px">
      <button type="button" class="btn-primary" style="width:auto" onclick="controleerTank()">⚡ Opladen!</button>
      <button type="button" class="btn-sec" onclick="tankHintGeven()">💡 Hint</button>
      <button type="button" class="btn-sec" onclick="spreek((TQ.tekst||[]).concat([TQ.vraag]).join('. '))">🔊 Lees voor</button>
    </div>
    <div id="tankFeedback" class="feedback"></div>
    <p class="klein" id="tankTeller" style="margin-top:8px">Goed antwoord = accu helemaal vol ⚡ (+3 🪙 als hij in één keer goed is) · vandaag ${t.goed} van ${t.gemaakt} goed</p>`;
  koppelInvoer("tq", controleerTank);
}
function tankVerder() {
  $("modalTank").dataset.vast = ""; sluitModal("modalTank");
  const klaar = tankOpties.klaar; tankOpties = {}; tankModus = "zelf";
  if (typeof klaar === "function") klaar();
}
function tankHintGeven() { tankHint = true; const fb = $("tankFeedback"); fb.className = "feedback hint"; fb.innerHTML = "💡 " + esc(TQ.hint || "Lees de vraag nog eens rustig."); }
function controleerTank() {
  const q = TQ, t = tankStaat(), fb = $("tankFeedback"), v = leesInvoer(q, "tq"), r = kijkVraag(q, v);
  if (r.leeg) { fb.className = "feedback hint"; fb.textContent = r.bericht; return; }
  tankPogingen++;
  const s = t.soort[q.sec] = t.soort[q.sec] || { gemaakt: 0, goed: 0, inEens: 0 };
  if (r.goed) {
    const eersteKeer = tankPogingen === 1 && !tankHint, erbij = Math.max(0, Math.round(100 - (S.energie || 0)));   // goed antwoord = accu helemaal vol
    S.energie = Math.min(100, (S.energie || 0) + erbij);
    t.gemaakt++; t.goed++; s.gemaakt++; s.goed++; if (eersteKeer) { t.inEens++; s.inEens++; }
    logTank(q, v, true);
    const munt = vraagGemaakt(q.sec, eersteKeer, false);
    fb.className = "feedback goed"; fb.innerHTML = `✅ <strong>Goed! Je accu is weer helemaal vol ⚡100%.</strong>${muntTekst(munt, false)}${berekeningBeloning((($("tqBer") || {}).value || "").trim())} ${esc(q.uitleg || "")}`;
    if (window.Stad) Stad.energieBijgewerkt(erbij);
    updateHud(); bewaar();
    const vol = S.energie >= 100;
    $("tankInhoud").querySelector(".hulp-balk").innerHTML = `<button type="button" class="btn-primary" style="width:auto" onclick="tankVerder()">🚗 Verder rijden</button>` +
      (vol || TANK_VERPLICHT(tankModus) ? "" : `<button type="button" class="btn-sec" onclick="openTank('zelf')">⚡ Nog een vraag (+energie)</button>`);
    $("tankInhoud").querySelector(".tank-meter").innerHTML = `<span>Energie</span><div class="tank-balk"><i style="width:${Math.round(S.energie)}%"></i></div><b>${Math.round(S.energie)}%</b>`;
    return;
  }
  logTank(q, v, false, r.cat);
  if (tankPogingen >= 2) {
    t.gemaakt++; t.fout++; s.gemaakt++;
    fb.className = "feedback fout";
    fb.innerHTML = `❌ ${esc(r.bericht)}<br><strong>Goed antwoord:</strong> ${esc(q.juist)}. ${esc(q.uitleg || "")}<br>Probeer nu een nieuwe vraag.`;
    $("tankInhoud").querySelector(".hulp-balk").innerHTML = `<button type="button" class="btn-primary" style="width:auto" onclick="openTank()">⚡ Nieuwe vraag</button>`;
    bewaar();
  } else { fb.className = "feedback fout"; fb.innerHTML = `❌ ${esc(r.bericht)} Probeer het nog een keer.`; }
}
function logTank(q, v, goed, cat) {
  const t = tankStaat();
  t.log.push({ soort: q.sec, vraag: (q.tekst || []).join(" ") + " " + q.vraag, antw: antwTekst(q, v), juist: q.juist, goed, cat: cat || null, tijd: Math.round((Date.now() - tankStart) / 1000), niveau: N() });
  if (t.log.length > 60) t.log.splice(0, t.log.length - 60);
}
function tankSamenvatting() {
  const t = S && S.tank; if (!t || !t.gemaakt) return "";
  const regels = ["", `Oplaadvragen (energie): ${t.goed} van ${t.gemaakt} goed, ${t.inEens} in één keer goed`];
  Object.keys(ONDERWERP).forEach(k => { const s = t.soort[k]; if (s) regels.push(`  ${ONDERWERP[k]}: ${s.goed} van ${s.gemaakt} goed (${s.inEens} in één keer)`); });
  return regels.join("\n");
}
