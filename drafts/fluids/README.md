> Detta är det ursprungliga fristående granskningsutkastet. Den nya, integrerade funktionen i befintlig app beskrivs i [docs/fluids-integration.md](../../docs/fluids-integration.md). Den integrerade funktionen är efter användarens godkännande publicerad i version 158; filerna i denna katalog är fortfarande det ursprungliga fristående utkastet.

# Utkast: Oljor, vätskor & smörjning

Första interaktiva förslaget till en flik under Fordonsinställningar. Fristående från produktion: inga ändringar i befintliga menyer, rapporter, databas, konton eller Cloudflare-versioner. Läget Admin/Förare i prototypen är en visningsväxel, inte en implementerad behörighetsgräns.

## Innehåll

- 13 fordon och 43 utrustningar med befintliga identiteter och fordonskopplingar, lästa från appens inställningar.
- 32 poster: JCB 427 (10), New Holland T6.175 AC (11), Valtra N155 Direct (8) och en tom smörjpost vardera för TRP 003, 007 och 009.
- Underlagsförslag och faktiskt använd/bekräftad produkt är separata fält. Ingen produkt är förifylld som bekräftad.
- Specifikation, påfyllningsplats, referensvolym, kontroll-/bytesintervall, kommentar och källfil/sida per post.
- Manuell smörjning och centralsmörjning hålls isär. Ingen produkt ärvs från fordon till extrautrustning.
- Befintliga appbilder återanvänds. Wasa 300+ och bygelvagnarnas bilder är illustrationerna som skapades på användarens begäran i samma samtal.
- Lokal redigering, tillägg, bildval, återställning, JSON-export och en förarvy av utkastet. Bekräftelse kräver produkt, granskare och datum. Lokal lagring använder endast nyckeln `qfsv-fluids-draft-v1`.

## Bygg ett fristående granskningsunderlag

```sh
node drafts/fluids/build-standalone.mjs
```

Skapar `build/fluids-draft.html` med bilder, stilar, data och gränssnitt i samma fil. Original-PDF:erna ingår inte. HTML-filen innehåller högupplösta bilder för granskning och är inte en optimerad produktionsleverans.

## Tester

```sh
npm test
```

Webbläsartester: `scripts/qa/fluids-draft.mjs`. Ange `QFSV_PLAYWRIGHT_MODULE` och `QFSV_CHROMIUM` vid behov. För test av länkar till uppladdade PDF:er kan `QFSV_FLUIDS_UPLOADS` peka på en lokal JSON-lista med `{key,path}`. Inga originaldokument eller absoluta användarsökvägar ska committas. Testservern läser bara lokala filer och saknar produktions-API.

Testat i Chromium vid 320, 390, 768 och 1500 px: fordons-/utrustningsval, mobilväljare, dokumenthänvisningar och PDF-läsning, redigering/bekräftelse, lokal återläsning, tillägg, bildval, återställning, separat förarvy, JSON-export, HTML-escaping och fristående HTML via localhost. Miljön blockerade `file://` i testwebbläsaren; den kontrollen genomfördes inte. Den fristående versionen kontrollerades utan externa skript, stilmallar eller bildresurser.

## Innan införande i appen

1. Granska frågetecknen i UNDERLAG.md och bekräfta faktiskt använda produkter och maskinvarianter. Inga tomma eller tvetydiga uppgifter ska automatiskt godkännas.
2. Koppla adminredigering till befintlig inställningsbehörighet, servervalidering och beständig gemensam lagring. Förarvyn ska vara läsbar utan extra konto/kod i det befintliga kontrollflödet, men bara visa rätt kvalitetssäkrad information som påfyllningsguide.
3. Integrera en ny menyflik utan att återställa användarens befintliga menyordning. Koppla utrustningsuppgifter med katalogens befintliga ID:n.
4. Återanvänd produktionens fordonsbilder. Välj godkänd lösning för utrustningsbilder och eventuella dokument innan riktig uppladdning införs. Lokal bildlagring i utkastet är ingen färdig serverlösning.
5. Publicera separat efter användarens godkännande. Detta utkast aktiverar inget i produktion.
