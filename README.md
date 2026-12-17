# 1BB/1KB · H4 Grafieken

- `index.html` – oefenapp H4 Grafieken (§4.1–4.5)
- `gta.html` – **GTA Coördinatenjacht**: de stad Gemini City is een assenstelsel
- `docent.html` – resultaten en voortgang van beide apps

## GTA Coördinatenjacht

Leerlingenlink: https://miekevankemenade.github.io/1BB-1KB-H4-grafieken/gta.html

- **De stad is een assenstelsel.** De straten hebben nummers 0 t/m 8. De rode x-as loopt onderaan, de rode y-as links; de oorsprong (0, 0) is linksonder. Langs de assen staan de getallen.
- **5 levels × 4 missies** (§4.1 t/m §4.5), basis (1BB) en kader (1KB, ook kommagetallen zoals (2,5; 4) en lastige stapgroottes). Per leerling andere getallen.
  - Rijd naar een punt en druk op **📍 HIER IS HET** (Enter). x en y omgedraaid? Dat ziet het spel.
  - Lees coördinaten af, rijd figuren, lees grafieken af (stijgend/dalend/constant), teken een grafiek bij een tabel (je auto tekent een lichtlijn in de lucht), assen met stapgrootte, zaagtand en verbanden.
- **Bonusmissies:** na de 20 missies komt er steeds een nieuwe bij, dus er zijn altijd missies.
- **Eindbaas-toets:** 15 vragen (3 per paragraaf), 1 poging; open na 15 missies. Uitslag gaat naar de tabel `resultaten` (module "1BB/1KB H4 GTA Coördinatenjacht · eindtoets").
- **Energie:** opladen met een vraag (⚡ of E). Blauwe ⚡-ringen op de weg: verplichte vraag.
- **Pijltje boven de auto:** aan/uit met 🧭 of P (wijst naar het doel).
- **Politie:** patrouilles rijden altijd rond. Fout antwoord, keihard langs de politie (flitser), een politieauto rammen of over de stoep racen = Wanted-ster.
- **5 seconden straf (stilstaan):** botsen, iemand aanrijden of door rood rijden.
- **Garage & Winkel:** munten uitgeven aan andere auto's (sportwagen is sneller), lak, velgen, monsterbanden, spoiler, stickers, neon, zwaailicht, race-uitlaat, nitro (Shift), toeters en radiozenders.
- Samen rijden per klas, voortgangscode, rekenmachine naast de opdracht en kopieerknop voor Forms werken zoals in GTA Prijsjacht.

Bestanden: `gta.js` (missies, opslaan, toets), `gta-graf.js` (grafieken en vragen, oplaadstation), `gta-garage.js` (winkel), `gta3d.js` (3D-stad), `config.js` (Supabase).

## 60 vragen per leerling
- Elke leerling moet **60 vragen** maken in de missies. De teller staat bovenin (📝 23/60); op docent.html staat hij in de kolom "Opdrachten af".
- Wat meetelt: klas 1 alle opdrachten in de missies (rijden naar een punt en vragen beantwoorden; de 20 missies samen hebben er minstens 64). Klas 2: de verplichte som bij elke winkel en de hoofdvraag van elke missie (4 per missie).
- Energie- en checkpointvragen tellen niet mee voor de 60.
- **De eindtoets gaat pas open na 60 vragen.**
- **Munten per goed antwoord:** missievraag in één keer goed +5 🪙, anders +2 🪙; energie- of checkpointvraag +3 / +1 🪙. Daarbovenop blijft de missiebeloning.

## Update 15 december
- Groot spelscherm; missie en vragen verschijnen als **pop-up** (spel pauzeert). Klik op de missie linksboven of op 📋 Missie om hem te openen.
- **Geen stoplichten** meer; tegen auto's aanrijden geeft geen straf; de **politie rijdt nooit tegen je aan**; je raakt **nooit munten kwijt** als straf (Busted = alleen terug naar het bureau).
- Auto's rijden harder, **driften** (hard insturen of spatie) met **slipsporen** die blijven liggen.
- **💰 Buit jatten**: breng de buit naar de werkplaats voor +15 🪙; klasgenoten kunnen de buit jatten (niet je munten).
- **🔥 Schansen**: spring door de vuurring, maak de opdracht en krijg +50 🪙.
- **🔧 Werkplaats**-knop in de stad (auto aanpassen met verdiende munten).
- **✍️ Berekening opschrijven = +2 🪙 extra** bij een goed antwoord.

## Update 16 december
- **🙂 Makkelijk rijden** (standaard): rustiger, rijstrookhulp en zelf afremmen voor auto's en mensen. 🏁 PRO-stand voor gamers.
- Grotere minikaart. Ronde, mooiere auto's. Motorgeluid kiezen in de werkplaats.
- **🚶 Uitstappen** (U): rondlopen, winkels binnengaan (👕 kleding, 💈 kapper, 🍔 snackbar, 🕹️ arcade). Kleding en kapsels kopen = eerst een rekenvraag goed. **💦 Waterpistool** (spatie): voetgangers worden nat en vallen om; de politie natspuiten = Wanted-ster.

## Update: nieuwe plekken, tuning en de naam GTW
- De game heet nu **GTW – Grand Theft Wiskunde**.
- 🏟️ **Stadion**: mini-voetbal met keepers. Loop of ren tegen de bal, scoor = +3 🪙.
- 🏖️ **Strand** (west, naast de stad): zwemmen in zee, liggen op een handdoek (L) laadt langzaam energie op.
- ⛽ **Tankstation**: rijd onder het dak → vraag → tank vol. Met een shop.
- 🛒 **Supermarkt**: boodschappen kopen voor energie.
- 🐒 **Apenjungle**: parcours (horden, palen, balk, trampoline, toren) met tijd en record, +8 🪙.
- Te voet: spatie = springen, X = waterpistool, V = 🩴 slipper, L = liggen. Knoppen voor tablets.
- 🚀 **Tuning** in de werkplaats: turbo, booster (supernitro) en een compleet tuningpakket.
- 🗺️ **Grote kaart**: alle plekken met naam en icoon, plus een lijst; klik en je auto rijdt erheen.

## Update: eigen huis, auto's jatten, de cel en nieuwe voertuigen
- 🏠 **Mijn huis** (blok linksonder het midden): kopen voor 100 🪙 na een rekenvraag, inrichten met meubels en muurkleur (gta-huis.js). Bed = +50% energie (1× per 3 min), koelkast = +20% (1× per 2 min).
- 🚗 **Auto jatten**: te voet naast een auto op straat staan en U drukken. Inleveren bij Spuit & Wis = +10 🪙. De politie in de buurt = Wanted-ster.
- 🔒 **Busted = de cel**: 15 seconden in de cel bij het politiebureau, of meteen vrij met een goede "borg"-rekenvraag (B).
- 🚌 **Nieuwe voertuigen** in de werkplaats: motor, go-kart, limousine, pick-up, ijscowagen en stadsbus.

## Update: auto terugvinden
- Te voet wijst een groene pijl boven je hoofd naar je auto, de navigatie zegt hoe ver hij is en de minikaart volgt jou (met 🚗 erop).
- J (of de 🚗-knop) = je auto komt op de weg naast je staan.
- 4BB: de paarse GPS-route naar de missieplek staat altijd aan. De navigatiepijl is een duidelijke platte pijl geworden.

## Update: waar is mijn opdracht?
- Gele 🎯-knop (toets O): GPS naar je opdracht. Zwevende bordjes "🎯 OPDRACHT" in de stad, gouden ring op de minikaart en grote kaart, en bovenaan de kaartlijst "Jouw opdracht".
- Klas 1: het punt wordt niet verklapt (de leerling zoekt het zelf met de assen).

## Update: groene looproute naar je auto
- Te voet tekent de minikaart (en de grote kaart) een groene route van jou naar je auto, die steeds opnieuw wordt berekend terwijl je loopt. De paarse missieroute verschijnt weer zodra je instapt.
- Op de grote kaart staat het pijltje JIJ bij jezelf en draait het mee; je auto staat er als 🚗 JOUW AUTO.

## Update: uitgaan, meerijden, wegblazer en beter sturen
- 🪩 Disco (dansbattle), 🎬 Bios (3 eigen korte films + popcorn), 🎳 Bowling en 🎤 Karaoke (eigen liedjes) in gta-uitgaan.js. Entree = een rekenvraag (10 min geldig).
- ⌨️ Alle toetsen in het spel: T of de ⌨️-knop. Uitstappen kan nu ook tijdens het rijden.
- 👥 Meerijden: te voet naast de auto van een klasgenoot staan en U drukken.
- 💨 Wegblazer (G): blaast klasgenoten, politie en voetgangers bij je weg (elke 8 s).
- Sturen reageert sneller, ook bij lage snelheid; de rijstrookhulp trekt niet meer terug als je een bocht maakt.
- Verkeer springt bij afslaan niet meer naar een andere rijbaan.
- Fix (4BB): vlak bij de missieplek liep de stad vast.

## Update: school, burger, zwembad, fiets en meer voertuigen
- 🏫 School (huiswerkclub en kantine), 🍔 Burger Baas met drive-thru, 🏊 binnenzwembad met glijbaan.
- Nieuwe voertuigen: fiets, taxi, cabrio, ambulance, brandweerauto, vrachtwagen.

## Update: huisdieren
- 🐾 Dierenwinkel met hondenpark. Huisdier kopen (rekenvraag), vachtkleur kiezen, naam geven. Het dier volgt je te voet; de papegaai en mini-draak vliegen mee. Klasgenoten zien je huisdier (zonder de naam).
