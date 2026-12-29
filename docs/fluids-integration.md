# Oljor, vätskor och smörjning i befintliga QFSV-appen

## Omfattning

En ny flik, **Oljor & vätskor**, läggs till under Fordonsinställningar i befintlig administration. Den använder hela tillgängliga bredden på PC och samma uppgifter i mobilens administration. Föraren får en ny informationsknapp vid valt fordon, både i fordonsvalet och bland kontrollpunkterna. Informationen öppnas i en skärmfyllande vy med en tydlig tillbaka-knapp; det pågående kontrollkortet behåller sina uppgifter. Vald extrautrustning visas som separata ärenden utan att ärva dragfordonets produkter.

Befintliga funktioner behålls: kontrollflöde, anonym rapportinlämning, rapporter, filter, historik, export, mätarregler, behörigheter, bilder för befintliga fordon och övriga inställningar. De enda anslutningarna i befintlig kod är menyregistrering, laddning/städning av nya vyn, den nya informationsknappen och registrering av nya API-sökvägar/resurser. Befintliga API-sökvägar för kontroller och fordonsbilder har samma hantering. Större bildbegäran tillåts endast för den nya bildsökvägen, inte generellt.

## Data och behörigheter

- 32 underlagsbaserade poster från användarens dokument. Ingen är initialt bekräftad för påfyllning. Fordon och utrustningar hämtas dynamiskt från befintlig fordons-/utrustningskonfiguration och behåller sina identiteter.
- Alla med befintlig inställningsbehörighet kan administrera. Inga roller eller rollstandarder ändras.
- En bekräftad produkt kräver produktnamn, granskare, giltigt datum och kontrollanteckning. Källornas oklarheter, till exempel JCB OAT/Si-OAT och separata smörjfetter, kvarstår som tydliga kontrollpunkter.
- Anonym förarvisning kräver inget konto eller kod. Bekräftade produkter visas som kontrollerade uppgifter. För obekräftade originalposter finns en tydligt märkt dokumentreferens under en stängd rad, inte en bekräftad påfyllningsprodukt. Privata osparade/obekräftade adminändringar och granskaridentiteter skickas inte i den publika vyn.
- Revisioner skyddar mot samtidiga överskrivningar. Osparade ändringar behålls i adminvyn under normal flikväxling och vid serverfel; sparade uppgifter lagras gemensamt på servern, inte bara i lokal webbläsarlagring.
- Fordonsbilder läses via den befintliga bildfunktionen. Nya bilder för extrautrustning får egen lagring och ny API-sökväg. De befintliga fordonsbilderna ändras inte av denna nya uppladdning.

## Separat, additiv lagring

`migrations/001_fluid_profiles.sql` skapar endast två nya tabeller: `qfsv_fluid_profiles` och `qfsv_fluid_images`. Den innehåller ingen ALTER, UPDATE, DELETE eller DROP på befintliga tabeller. Inget i körande Worker skapar/migrerar lagring automatiskt.

Den publika konfigurationsfunktionen och befintliga inställningsskrivningar är oförändrade; därför används inga nya fält i den gamla inställningstabellen. Bilder/metadata för den nya funktionen skriver bara till de nya tabellerna. Efter användarens publiceringsgodkännande skapades två tomma tabeller för den nya funktionen. Före/efterkontroll bekräftade att befintliga tabellscheman är oförändrade. Inga gamla tabeller eller rapporter skrevs om.

## Meny och layout

Äldre sparad menyordning accepteras och kopieras utan att ändras. Den nya menyposten läggs till i Fordonsinställningar; befintlig gruppordning, flikordning och dolda flikar bevaras för både PC och mobil. Inga befintliga poster döps om eller tas bort.

Den nya sidans CSS är avgränsad till nya klasser. Full bredd gäller nya fliken; andra sidors breddinställningar ändras inte. Förarvyn använder hela tillgängliga webbytan på PC, mobil och installerad webbapp, utan att starta om kontrollformuläret.

## Verifiering

- 66 automatiska tester godkända, inklusive befintliga tester och nya tester för serverlagring, bekräftelsekrav, åtkomst, samtidiga uppdateringar, utrustningsisolering, bildisolering och bevarad menyordning.
- Tester med riktig Worker-hanterare och isolerad SQLite visar att nya profilsparningar och utrustningsbilder lämnar innehållet i samtliga testade gamla tabeller identiskt: admins, sessions, account_access, attempts, settings, cards och images.
- Webbläsartester vid 320, 390, 768 och 1920 px: riktig adminflik, full PC-bredd, ny bild, sparning/återläsning, behörigheter och skärmfyllande förarvy. Efter stängning behålls datum, förare, fordon och valda utrustningssvar. En anonym kontroll skickas framgångsrikt via befintligt flöde.
- Befintliga webbläsartester för mätarbevakningsfel, saknad avläsning, statusfilter, fyra roller, rapportlänkar och export passerar fortfarande.
- Skärmbilder i granskningsunderlaget kommer från lokal testmiljö med exempeldata. En grön bekräftad produkt på en sådan bild är inte en produktionsbekräftelse.

## Publicering och återställning

Bas/återställningsversion är 157, `5817c394-fd4a-4d95-aa76-7654076b2511`. Efter användarens godkännande skapades den separata lagringen och version 158 (`14eda01d-160e-4dbf-8c42-9f527e6471d7`) aktiverades med 100 procent trafik den 29 december 2026 kl. 07:49 UTC. Distribution: `c09109ff-65e6-4d59-8e18-68cbb35407f5`. GitHub PR #7 är sammanslagen. Befintliga tabellscheman verifierades oförändrade. De två nya tabellerna kan lämnas kvar vid eventuell återgång; basversionen använder dem inte. Ingen radering av nya eller gamla data krävs för återställning.
