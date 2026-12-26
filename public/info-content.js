export const guideUpdated='2026-11-26';
export const guideSections=[
  {
    "id": "overview",
    "title": "Om QFSV",
    "paragraphs": [
      "QFSV är ett digitalt kontrollkort för fordon och maskiner. Appen samlar fordonskontroller, avvikelser, mätarställningar och arbetsledningens uppföljning. Föraren får ett formulär som anpassas efter valt fordon och dess fordonsgrupp. Arbetsledningen får en gemensam översikt och statistik över körda kilometer och maskintimmar.",
      "Service- och reparationshistoriken visar registrerade uppgifter. En anteckning om ett arbete är inte i sig ett intyg på att arbetet är utfört."
    ],
    "bullets": [
      "Föraren väljer sitt namn utan konto eller lösenord. Namnvalet är ingen identitetskontroll.",
      "Administration kräver konto och behörighet.",
      "Inskickade rapporter lagras i en gemensam databas. Utkast och förarens historik på enheten lagras också lokalt."
    ]
  },
  {
    "id": "quick-start",
    "title": "Kom igång som förare",
    "steps": [
      "Öppna Ny kontroll och kontrollera datumet. Välj ditt namn. Om du väljer Övrigt anger du ditt namn i det extra namnfältet.",
      "Välj det fordon eller den maskin du ska använda. Fordonsnamn, bild, registrering eller maskinnummer och grupp hjälper dig att välja rätt.",
      "Tryck Fortsätt och gå igenom kontrollpunkterna som visas. Besvara alla obligatoriska frågor. Aktivera valfria delar om de är aktuella.",
      "Beskriv avvikelser i kommentarsfälten och ange mätarställning när den ska rapporteras.",
      "I steg 3 visas en kompakt granskningssida med tydlig markering att kortet inte är skickat. Hela rapporten finns i en egen rullbar yta; Skicka kontrollkort och Tillbaka är synliga längst ned utan att du behöver rulla till rapportens slut. Gå tillbaka om något behöver rättas och tryck sedan Skicka kontrollkort.",
      "Invänta Kontrollkortet är skickat efter serverns bekräftelse. Att vara på steg 3 är inte en inskickning. Om ett fel visas är rapporten inte bekräftad som inskickad; kontrollera uppgifterna och försök igen. Utan serveranslutning gäller endast lokal lagring."
    ],
    "paragraphs": [
      "Ett utkast sparas automatiskt i den aktuella webbläsaren. Byter du fordon behålls datum och förarnamn, medan fordonets kontrollsvar börjar om så att svar inte följer med till fel fordon."
    ]
  },
  {
    "id": "checks",
    "title": "Daglig tillsyn, veckokontroll och egna frågor",
    "paragraphs": [
      "Daglig tillsyn innehåller de kontrollpunkter som arbetsledningen har aktiverat för fordonsgruppen, till exempel olja, läckage, hydraulik, däck, signalhorn, bromsar och säkerhetssignal. Vilka frågor som visas beror på gruppens inställningar.",
      "Veckokontroll aktiveras i kontrollformuläret när den ska göras. Då visas veckans frågor och ska besvaras. Arbetsledningen kan även lägga till egna sektioner och frågor.",
      "Varje kontrollpunkt har två svar: Utan anmärkning eller Avvikelse. Vid Avvikelse måste du beskriva felet i kommentarsfältet. Reparation eller byte beskrivs i texten. En redan skriven kommentar kan finnas kvar om du ändrar svaret; kontrollera innehållet innan inskickning."
    ],
    "bullets": [
      "Utan anmärkning: kontrollpunkten har inget rapporterat fel.",
      "Avvikelse: ett fel som behöver följas upp. Markeras rött och får ett eget ärende på rapporten. Äldre rapporter behåller svar som Skall repareras eller Skall bytas.",
      "När du markerar en avvikelse och ett tidigare öppet ärende finns på samma kontrollpunkt visas en dialog. Samma fel kvarstår kopplar dagens kontroll till ärendet. Rapportera ett annat fel skapar en ny avvikelse som behöver beskrivas. För att dialogen ska kunna matcha en tidigare rapport måste rätt fordon och kontrolldatum vara valda.",
      "Arbetsledningen sätter status per avvikelse: Öppen, Pågår eller Åtgärdad. Föraren avslutar inte ärendet i kontrollformuläret.",
      "Rapporten är helt åtgärdad först när samtliga avvikelser är åtgärdade. Ett fel kan avslutas medan övriga fortsätter vara öppna.",
      "Kontakta arbetsledningen enligt era rutiner vid fel. Appen skickar ingen automatisk avisering."
    ]
  },
  {
    "id": "equipment",
    "title": "Extrautrustning och TRP-poster",
    "paragraphs": [
      "Extrautrustning kan vara valfri eller kräva minst en kontrollerad post, beroende på fordonsgruppens inställning. Tillgänglig utrustning för ditt valda fordon visas automatiskt. Besvara de poster som används vid kontrollen.",
      "Varje vald post kan anges som Utan anmärkning eller Avvikelse. Avmarkera tar bort svaret för den posten. Varje avvikande post behöver en egen beskrivning, så att uppföljning och kommentarer hamnar vid rätt utrustning. Övriga poster är fortsatt valfria.",
      "Arbetsledningen registrerar utrustningsposter under Extrautrustning. Välj grupp och markera de fordon som får använda posten; samma utrustning kan kopplas till flera grupper. Poster kan ordnas, redigeras och döljas. Tidigare rapporter behåller sina sparade uppgifter."
    ]
  },
  {
    "id": "other-sections",
    "title": "Alkolås, fordonsstatus och underhåll i kontrollen",
    "paragraphs": [
      "Alkolås visas endast för grupper där funktionen är aktiverad. Status väljs direkt med synliga valknappar: OK, Service, Ej monterad eller Annat. Inget svar är förvalt. Service och Annat kräver en kommentar.",
      "Fordonsstatus väljs direkt med synliga valknappar: OK eller Fel. Inget svar är förvalt. Vid Fel räcker en felbeskrivning för att rapportera ett fordonsfel. Belysningspunkterna för exempelvis lampor och blinkers är valfria och behöver inte alla besvaras. Om du väljer Avvikelse på en sådan punkt behöver just den avvikelsen en beskrivning. Ett befintligt ärende kan återanvändas med Samma fel kvarstår.",
      "Service, reparation eller inspektion aktiveras när du vill rapportera ett sådant arbete. Välj typ och beskriv arbetet i kommentaren. Dessa uppgifter visas tillsammans med rapporterade fel i Fel & åtgärder.",
      "Övrig kommentar kan användas för information som inte hör till en enskild kontrollpunkt."
    ]
  },
  {
    "id": "meter",
    "title": "Mätarställning: kilometer eller maskintimmar",
    "paragraphs": [
      "Varje fordon har en mätarenhet: Kilometer (km) eller Maskintimmar (h). Arbetsledningen väljer enheten under Fordon & bilder när ett fordon skapas eller redigeras. Fordonsgruppen ger ett förvalt värde som kan ändras.",
      "Föraren får rätt enhet automatiskt och behöver inte välja mellan kilometer och timmar. Ange hela den aktuella mätarställningen från fordonets mätare, inte hur långt eller hur många timmar du arbetat just den dagen.",
      "Exempel: om timmätaren visar 6 545 skriver du 6545. Månadens användning räknas senare ut från skillnaden mellan månadsavläsningar. Tidigare rapporterade enheter och värden ändras inte automatiskt om fordonets enhetsinställning ändras."
    ]
  },
  {
    "id": "deadlines",
    "title": "Sista arbetsdagen, bevakning och popupfönster",
    "paragraphs": [
      "Under Mätarrapportering anger arbetsledningen sista arbetsdagen för varje rapporteringsmånad och kan skriva en kommentar till datumet. Datumen väljs manuellt; appen räknar inte själv ut helgdagar eller företagets arbetskalender. Endast ett datum per månad kan sparas.",
      "Bevakningen omfattar aktiva fordon där mätarställning är aktiverad. Dolda och överlämnade fordon omfattas inte. Ett fordon som lagts till efter ett bevakningsdatum ska inte få ett krav för tiden innan det lades till.",
      "När ett fordon väljs visas om en förfallen mätarställning saknas eller om den redan är inskickad. Appen visar inte en stor gemensam fordonslista vid start. Den kontrollerar den gemensamma databasen före sändning, så rapportering från en annan dator räknas också.",
      "På sista arbetsdagen och därefter visas ett popupfönster om du försöker skicka kontrollkortet utan en mätarställning som fortfarande saknas. Knappen Lägg till kilometer eller Lägg till maskintimmar tar dig tillbaka till rätt fält. Tillbaka till rapporten stänger dialogen utan att skicka rapporten.",
      "Välj rätt rapporteringsmånad när flera månader saknas. En rapport avser en vald period; andra saknade perioder kan därför behöva rapporteras separat. Påminnelsen kvarstår för perioder som ännu inte har ett giltigt inskickat värde."
    ],
    "bullets": [
      "Avläsningsdatumet ska vara på eller efter den sparade sista arbetsdagen och får inte ligga i framtiden.",
      "En sen avläsning kan kopplas till den saknade rapporteringsmånaden.",
      "Ett kontrollkort utan mätarställning räknas inte som en inskickad månadsavläsning.",
      "Bevakningen visas i appen. Pushnotiser, sms och e-post är inte aktiverade."
    ]
  },
  {
    "id": "history",
    "title": "Förarens historik och export",
    "paragraphs": [
      "Historik visar kontrollkort som sparats i den aktuella webbläsaren. Detta är inte en lista över alla förares gemensamma rapporter. För arbetsledningens gemensamma översikt använder du Administration → Kontrollkort.",
      "Öppna ett kort för att läsa rapporten. Där finns export till text och Skriv ut / PDF. Under Exportera historik kan du välja CSV / Excel, PDF / Skriv ut, Text eller JSON. JSON finns även som separat säkerhetskopia.",
      "CSV-filer kan öppnas i Excel. PDF / Skriv ut använder webbläsarens utskriftsdialog, där du kan välja Spara som PDF. Det skiljer sig från statistikens Exportera PDF, som skapar en PDF-fil direkt.",
      "Lokal historik och utkast följer inte automatiskt med när du byter dator eller webbläsare. Rensad webbplatslagring kan ta bort dem. Rapporter som redan skickats till den gemensamma databasen finns däremot kvar där tills en behörig administratör raderar dem."
    ]
  },
  {
    "id": "admin-overview",
    "title": "Administration: Kontrollkort och uppföljning",
    "paragraphs": [
      "Kontrollkort samlar inskickade fordonskontroller. Separata rena mätarrapporter visas genom statistikens rapportlänkar och räknas inte som vanliga kontrollkort i denna lista.",
      "Filtrera på datumintervall, fordon, förare och Status. Alla visar samtliga kontrollkort i urvalet, inklusive felfria. Öppna fel visar rapporter där minst en avvikelse är Öppen eller Pågår. Pågår visar rapporter där minst en avvikelse har den statusen. Åtgärdade visar rapporter där samtliga avvikelser är åtgärdade. Exportera urval följer samma filter. Välj Google Kalkylark (.json), Excel (.xlsx), CSV / Excel, PDF / Skriv ut, Text eller JSON. Excel-filen har separata blad för Rapporter och Kommentarer. Varje kommentar får en egen rad med kontrollpunkt, status, skribent och skrivtid. Rapport-ID och ärende-ID gör att uppgifterna kan kopplas ihop. PDF-alternativet öppnar utskriftsvyn där du kan spara som PDF. JSON innehåller hela de valda rapporterna med sparade uppgifter och eventuell rättningshistorik. Text och CSV tar även med kontrollpunktskommentarer och arbetsledningens åtgärdsanteckning.",
      "De fyra räknarna gäller det aktuella filterurvalet: antal inskickade kontrollkort, kort med öppna eller pågående fel, olika kontrollerade fordon och olika förarnamn. Två rapporter för samma fordon ger två kort men ett fordon. Samma Från- och Till-datum väljer en dag. Tomma datumfält innebär hela historiken; övriga filter gäller fortfarande. På PC ligger filterfälten på en kompakt rad, på mindre skärmar bryts de till flera rader.",
      "Varje felkort har kommentarer som gäller just den avvikelsen. Allmänna rapportkommentarer finns i en separat sektion. Antalet kommentarer och antalet öppna, pågående och åtgärdade avvikelser syns i rapportlistan. Admin och Superadmin kan lägga till flera kommentarer utan att tidigare kommentarer skrivs över. Varje ny kommentar får avsändare och datum/klockslag när den sparas, visat i svensk tid. Äldre kommentarer där exakt skrivtid saknas märks som äldre uppgifter; appen hittar inte på ett datum. Åtgärdsanteckningar och rättningar av kommentarsfält sparas också i historiken. Att kommentera markerar inte rapporten som åtgärdad.",
      "Visa öppnar rapporten med avvikelser och kommentarer. Varje avvikelse har status Öppen, Pågår eller Åtgärdad och en egen Spara status-knapp. Förklaringar finns under Visa hjälp på inställningssidorna. Färg och statustext visar avvikelser; en kommentarsmarkering betyder att text finns, inte att felet är åtgärdat."
    ]
  },
  {
    "id": "daily-overview",
    "title": "Dagsöversikt: en gemensam vy för klara och återstående fordon",
    "paragraphs": [
      "Kontroller per dag visar en gemensam dagsöversikt. Den tidigare separata listan Fordon utan kontroll idag har ersatts så att dagens fordon inte visas två gånger. Rutor visar fordonsnamn, registrering eller maskinnummer och status, utan förarnamn.",
      "Över dagens rutor visas hur många av de valda fordonen som har registrerad kontroll och hur många som återstår. Alla visar både klara och återstående. Endast återstående visar bara fordon utan kontroll på datumet. När inga återstår visas ett klart-meddelande. En separat mätarrapport räknas inte som fordonskontroll.",
      "Grön ruta betyder att en kontroll matchar rapporturvalet, inte att fordonet är felfritt. Markeringen visar aktuella kvarstående fel, inklusive pågående åtgärder och äldre rapporter oavsett urval. Den är röd med antal öppna fel om något fortfarande är öppet. När alla kvarstående fel är under arbete blir samma markering blå med antal och Pågår. Samma återkommande fel räknas en gång. På äldre dagar står Nu: för att markera att antalet gäller aktuell status. Tryck på markeringen för att visa maskinens kvarstående fel från alla år i Fel & åtgärder. Visa vanliga filter återgår till det vanliga urvalet. Markeringen försvinner när alla fel är åtgärdade och uppgifterna uppdaterats. Gul ruta betyder att dagens kontroll saknas. Grå ruta betyder att äldre rapportunderlag saknas eller att en registrerad kontroll finns utanför förar- eller statusfiltret. Dagsräknaren och Endast återstående utgår från faktiska kontroller för datumet och valda fordon, så ett filter gör inte ett kontrollerat fordon falskt saknat.",
      "Datumfiltret styr dagarna. Idag visas bara om datumet ingår. Äldre datum med matchande rapporter visas under Tidigare dagar, hopfällt från början när dagens översikt visas. Om datumfiltret utesluter idag öppnas de äldre dagarna direkt. Ett enskilt valt äldre datum kan visas även utan rapporter. Tomma datumfält kan omfatta hela historiken. Fordonsfiltret begränsar både rutor och räknare.",
      "Alla nu aktiva fordon visas, samt fordon med rapport på datumet även om de nu är dolda eller överlämnade. Historiska perioder för fordonsstatus och arbetsschema är inte fullständigt kända. Saknat äldre underlag är därför inte bevis på en missad obligatorisk kontroll.",
      "Uppdatera hämtar nya rapporter; ingen kontinuerlig automatisk uppdatering sker. Tryck på rutan för en enstaka rapport. Flera kontroller samma dag och fordon får separata rapportknappar. På bred PC-skärm ryms upp till 13 fordon per rad."
    ]
  },
  {
    "id": "report-sheet",
    "title": "Rapportkalkylark: sök, filter och sidstorlek",
    "paragraphs": [
      "Rapportkalkylark finns under Rapporter när funktionen är aktiverad och kontot har behörigheten Rapportkalkylark. Admin och Superadmin har den som standard. Superadmin kan ge andra konton åtkomst. Att rätta rapporter eller återställa fältvärden kräver dessutom Rätta rapporter. Servern kontrollerar varje åtgärd.",
      "Tabellen omfattar kontrollkort och separata mätarrapporter. Den öppnas sorterad på Kontrolldatum, Fallande: senaste kontroll- eller avläsningsdatum först. Inskickat är ett annat sorteringsval och avser när rapporten skickades till systemet.",
      "Filtrera på söktext, datum, fordon, förare, kontrolltyp och resultat och välj Visa urval. Förarfältet ger sökbara namnförslag från förarlistan och redan hämtade rapportsidor. Äldre namn kan skrivas manuellt; matchningen gäller exakt förarnamn. Töm fältet för alla förare.",
      "Standard är 50 rapporter per sida. På PC kan du välja 50, 100, 500 eller 1 000. Större sidor hämtas stegvis och kan avbrytas med Visa 50 istället. Byte av antal återgår till sida 1 och behåller filter och sortering. Mobilen använder 50. Föregående och Nästa byter sida; på PC visas även intervall och totalantal.",
      "Uppdatera hämtar rapporterna på nytt. Nya rapporter och kommentarer dyker inte upp genom någon ständig bakgrundsbevakning. Större sidstorlekar sparas inte som standard mellan öppningar.",
      "Dölj meny och filter ger mer utrymme åt raderna; Visa meny och filter återställer verktygen. Valet sparas i den aktuella webbläsaren. Kolumner kan visas, döljas och få egen bredd. Tom bredd betyder automatisk anpassning. På PC fyller automatiska kolumner ytan; egna bredder har företräde. På små skärmar kan tabellen rullas i sidled."
    ]
  },
  {
    "id": "sheet-comments-exports",
    "title": "Rapportkalkylark: kommentarer, rättningar och export",
    "paragraphs": [
      "Kommentarer visar en pratbubbla med antal. Klicka eller tryck för att öppna historiken med kontrollpunkt, statustext, skribent och skrivtid. Senaste kommentarer visas först; Visa äldre kommentarer hämtar nästa del. På PC ger hover eller tangentbordsfokus en kort förhandsvisning. Stängning behåller ditt urval och din rapportsida.",
      "Visa öppnar hela rapporten. Rätta rapport kräver en orsak och valideras av servern. Ändringshistoriken visar tidigare och nytt värde, vem som ändrade och när. Återställning av ett tidigare fältvärde skapar en ny loggad rättning. Samtidiga ändringar eller hänvisningar från senare kontroller kan hindra en rättning.",
      "Excel och CSV exporterar hela det aktuella urvalet, inte bara den synliga sidan. Excel använder separata blad för rapporter och kommentarer. PDF / Skriv ut öppnar utskriftsvyn. Exportverktygen visas när meny och filter är framme.",
      "Exporten kan avbrytas och är begränsad till högst 10 000 rapporter för Excel/CSV och 200 för PDF. Begränsa urvalet vid större mängder. Gruppera och Sammanställ urval visar en sammanställning för hela urvalet; högst 500 grupper visas.",
      "Rapportkalkylark har ingen raderingsknapp. Vanliga kontrollkort kan raderas i den vanliga rapportvyn av Admin eller Superadmin. Radering tar även bort eventuell mätarställning i rapporten."
    ]
  },
  {
    "id": "google-export",
    "title": "Samla exporter i Google Kalkylark",
    "paragraphs": [
      "Välj Google Kalkylark (.json) under Kontrollkort och exportera ditt urval. Formatet innehåller rapport-ID, kommentar-ID och exporttid så att flera exporter kan slås ihop utan dubbletter.",
      "Första gången behöver ett kalkylark kopplas till en Drive-mapp med det tillhörande QFSV-scriptet. Lägg sedan varje ny exportfil i mappen och välj QFSV → Uppdatera QFSV i kalkylarket. Rapporter och kommentarer visas tillsammans i ett huvudblad. Google-behörighet måste godkännas första gången.",
      "Senaste rapportrevisionen används och tidigare rapporter behålls när en ny export bara gäller ett mindre urval. Behåll de äldre exportfilerna i mappen. Google-bladet uppdateras först när du exporterar igen och kör uppdateringen; det är ingen direkt anslutning till appens databas. Radering i appen raderar inte automatiskt exportarkivet."
    ]
  },
  {
    "id": "corrections",
    "title": "Rätta och radera rapporter",
    "paragraphs": [
      "Admin och Superadmin kan öppna en rapport och välja Redigera rapport. Befintliga rapportfält kan rättas, till exempel datum, fordon, förarnamn, mätarvärde, enhet, kontrollsvar och kommentarer. Ange alltid en orsak till rättningen.",
      "Rättningar sparar vem som ändrade, när ändringen gjordes, orsaken samt tidigare och nytt värde. Ursprunglig inskickningstid behålls. Om någon annan har hunnit ändra samma rapport behöver den laddas om innan en ny rättning kan sparas.",
      "Radera rapport öppnar appens egen bekräftelseruta med rapportuppgifter. Avbryt, stängknappen eller Esc avbryter. Radering är permanent och tar bort rapporten från statistik och bevakning. Om en giltig månadsavläsning raderas kan fordonet åter visas som saknat för perioden.",
      "Ändrade mätarvärden kan påverka månadsförbrukningen. Kontrollera därför statistik och rapporteringsstatus efter en rättning eller radering. User har ingen rätt att ändra, åtgärdsmarkera eller radera rapporter."
    ]
  },
  {
    "id": "statistics",
    "title": "Statistik: Km & maskintimmar",
    "paragraphs": [
      "Välj år, fordonsgrupp och eventuellt ett fordon. För ett individuellt urval öppnar du Välj flera enskilda fordon, markerar Använd mitt fordonsurval och väljer de fordon du vill ta med. Markera alla och Avmarkera alla underlättar urvalet. Klicka Visa statistik för att använda valet.",
      "Kilometer och timmar visas separat och summeras aldrig som samma enhet. Om det valda underlaget bara har maskintimmar visas inget kilometerdiagram. Historiska rapporter med en annan enhet behåller sin enhet och kan därför ge separata kolumner.",
      "Varje fordonskort visar total användning och medel per månad när underlag finns. Öppna Månadsuppgifter för startvärde, avläst mätarställning, avläsningsdatum och månadens körda kilometer eller drifttimmar. Visa alla månadsrader öppnar korten tillsammans.",
      "Månadsdiagram visar januari till december med svenska månadsnamn. Layouten använder skärmens bredd på PC och anpassas till mobil. Fordonskort används för att undvika en bred tabell som kräver sidscrollning."
    ]
  },
  {
    "id": "calculations",
    "title": "Så beräknas månadsvärdena",
    "paragraphs": [
      "Månadsanvändningen är skillnaden mellan två på varandra följande månadsavläsningar för samma fordon och enhet. För januari behövs därför ett startvärde från december föregående år. Om flera giltiga avläsningar finns i samma period används den senaste enligt avläsningsdatum och, vid samma datum, inskickningstid.",
      "Exempel: december visar 1 000 timmar och januari visar 1 027 timmar. Januari blir då 27 timmar. Totalen summerar beräkningsbara månadsdifferenser. Medelvärdet räknas bara på de månader där en differens kan beräknas, inte automatiskt på årets alla tolv månader.",
      "Om föregående eller aktuell månads avläsning saknas visas ett saknat värde med förklaring. Appen fördelar inte en större skillnad över flera saknade månader. Ett minskande mätarvärde markeras som ett underlagsproblem och räknas inte som negativ körning.",
      "En angiven rapporteringsmånad styr vilken period en sen avläsning hör till. Det faktiska avläsningsdatumet finns kvar. Saknade värden visas som streck eller saknat underlag, inte som bevis på att fordonet stått stilla."
    ]
  },
  {
    "id": "statistics-export",
    "title": "Exportera statistik till PDF och CSV / Excel",
    "paragraphs": [
      "Exportera PDF under Km & maskintimmar skapar en PDF direkt i webbläsaren. Rapporten följer valt år och fordonsurval. Den har liggande A3-format med fordonsnamn, registrering eller maskinnummer, enhet, mätarställningar, månadsanvändning, total och medel.",
      "Föregående december är startvärde. Januari till december redovisas för rapportåret. Om urvalet är stort delas fordonskolumnerna upp över fler sidor så att fordon inte faller bort. Avläsningsdatum och saknat underlag framgår.",
      "CSV / Excel exporterar statistikunderlaget för samma urval. Kilometer- och timexporten hålls separat från service- och reparationshistoriken. En export är en ögonblicksbild; exportera igen om rapporterna har rättats efteråt.",
      "Visa PDF visar samma statistikrapport inne i appen utan obligatorisk nedladdning, även i installerad mobilapp. Anpassa bredden eller välj zoom. Stäng förhandsvisning återgår till statistiken. Exportera PDF laddar fortfarande ned PDF-filen."
    ]
  },
  {
    "id": "maintenance",
    "title": "Fel & åtgärder: gemensam uppföljning",
    "paragraphs": [
      "Fel & åtgärder ersätter menyvalet Service & reparation. Här visas rapporter med avvikelser tillsammans med registrerad service, reparation och inspektion. En rapport med både avvikelse och arbete visas en gång i listan, med båda delarna synliga. Rapporten finns också kvar i Kontrollkort som originalkontroll; ingen kopia skapas.",
      "Välj år, fordonsgrupp, fordon eller eget fordonsurval. Typ kan vara Alla, Fel, Service, Reparation eller Inspektion. Felstatus visas direkt med kryssval: Öppna fel, Pågår och Åtgärdade. Du kan markera flera samtidigt; rapporter som matchar något av valen visas direkt när ett kryss ändras. Alla rensar statusvalen och uppdaterar listan direkt, och inga kryss betyder alla statusar. Öppna fel omfattar även pågående fel; Åtgärdade avser rapporter där samtliga avvikelser är åtgärdade. Felstatus gäller avvikelser, inte om en service är utförd. En ren servicepost utan avvikelser visas därför när felstatus är Alla. Sök fel eller arbete söker i rapporttexten. Visa urval används för övriga filter; ändring av Felstatus använder också formulärets aktuella övriga val.",
      "Varje rad visar fordon, datum och förare, avvikelser med aktuell status och beskrivning samt eventuellt registrerat arbete. Öppna rapport leder till samma originalrapport som Kontrollkort, med kommentarer och statusuppföljning. Admin och Superadmin kan arbeta med avvikelserna; User kan läsa.",
      "En registrerad service eller reparation avslutar inte ett rapporterat fel automatiskt och innebär inte i sig ett intyg på utfört arbete. Ändra varje avvikelses status uttryckligen när den är åtgärdad. Befintliga hänvisningar till tidigare ärenden och kommentarshistorik fungerar som tidigare. Appen bokar inte verkstad och beräknar inte nästa serviceintervall."
    ]
  },
  {
    "id": "vehicles",
    "title": "Fordon & bilder",
    "paragraphs": [
      "Lägg till nytt fordon med namn, registrering eller maskinnummer, fordonsgrupp och mätarenhet. Ett fordon som ersätts ska behållas i registret och markeras som Överlämnat, så att dess tidigare rapporter kan läsas.",
      "Varje fordon har ett samlat kort med bild och fordonsuppgifter. Ändra uppgifterna och använd Spara fordonsuppgifter längst ned till höger. Bildåtgärder har egna sparknappar.",
      "Aktivt visas grönt och kan väljas för nya kontroller. Dolt visas ljusgrått och används när fordonet tillfälligt inte ska kunna väljas. Överlämnat visas svart med vit text och används för ett fordon som lämnats över eller ersatts. Båda inaktiva statusarna tar bort fordonet från nya kontroller och mätarbevakning, men historiken finns kvar.",
      "Välj ny bild och granska förhandsvisningen innan Spara bild. PNG, JPEG och WebP stöds. Standardbild för återställning bestämmer vilken modellbild som ska användas vid Återställ standardbild. Spara standardval byter inte ut en egen uppladdad bild direkt; den egna bilden behålls tills den återställs.",
      "Ändringar av namn, grupp och bild gäller kommande användning. Gamla kontrollkort har sparade uppgifter om fordon och frågor från inskickningstillfället.",
      "Under Namn på standardbilder kan Admin och Superadmin ändra visningsnamnen i listan Standardbild för återställning. Spara bildnamn uppdaterar bildlistorna för alla fordon. Tomt fält återställer ursprungsnamnet. Namnändringen byter inte bild, standardval, fordonsnamn eller historiska rapporter."
    ]
  },
  {
    "id": "groups",
    "title": "Fordonsgrupper och menyregler",
    "paragraphs": [
      "Fordonsgrupper samlar exempelvis sopmaskiner, traktorer, hjullastare, truckar, bilar och lastbilar. Hjullastare och truckar är separata grupper. Gruppnamnen kan redigeras.",
      "För varje grupp kan arbetsledningen aktivera eller avaktivera Daglig tillsyn, Veckokontroll, Extrautrustning, Alkolås, Fordonsstatus / belysning, Service/reparation/inspektion och Mätarställning. Exempelvis kan bilar ha alkolås medan traktorer saknar den sektionen.",
      "Kräv minst en kontrollerad extrautrustning kan aktiveras separat för varje fordonsgrupp. Inställningen är avstängd från början. När den är aktiv måste föraren besvara minst en tillgänglig utrustningspost innan kontrollkortet kan skickas. Extrautrustning måste visas och fordonet behöver ha utrustning kopplad till sig. Separata mätarrapporter undantas. Spara gruppregler för att använda ändringen.",
      "Välj grupp på respektive fordon under Fordon & bilder. En sektion måste vara aktiverad både i gruppens regler och i Kontrollfrågor för att visas. Spara gruppregler när du är klar. Reglerna ändrar inte tidigare rapporter."
    ]
  },
  {
    "id": "question-admin",
    "title": "Redigera kontrollfrågor och extrautrustning",
    "paragraphs": [
      "I Kontrollfrågor väljer du fordonsgrupp, ändrar sektionsrubriker och frågetexter, lägger till frågor eller egna sektioner och flyttar dem upp eller ned med pilarna. Du kan också visa eller dölja innehåll. Spara sektioner och frågor för att använda ändringarna i nya kontroller.",
      "I Extrautrustning väljer du ett fordon åt gången och flyttar dess utrustningsposter med Upp och Ner. Spara ordning gäller bara det valda fordonet, även när en post delas med andra fordon. Ångra återställer osparad ordning. Osparade ordningar finns kvar när du växlar fordon på sidan, men försvinner när sidan laddas om. Öppna Hantera utrustning och fordonskopplingar för att lägga till poster, rätta namn och TRP-nummer, visa eller dölja utrustning och välja tillgängliga fordon. Välj grupp och markera fordon; tidigare val behålls vid gruppbyte. Välj Spara utrustning när du är klar. Tidigare rapporter behåller sina ursprungliga uppgifter.",
      "Dessa inställningar styr kommande formulär. Gamla rapporter behåller sina ursprungliga frågor, utrustningsnamn, svar och kommentarer."
    ]
  },
  {
    "id": "drivers",
    "title": "Hantera förarlistan",
    "paragraphs": [
      "I Förare skriver du ett namn i Nytt förarnamn och använder Enter eller Lägg till förare. Onödiga mellanslag tas bort. Tomma namn och dubbletter stoppas, även om stora och små bokstäver skiljer sig.",
      "Listan sorteras alfabetiskt. Sök förare begränsar vilka namn som visas. Redigera öppnar namnet direkt på raden; Spara bekräftar ändringen och Avbryt lämnar namnet oförändrat.",
      "Dölj tar bort namnet från förarnas val i nya kontroller, men behåller det i admin med en grå Dold-etikett. Visa gör namnet valbart igen. Det går att söka även bland dolda namn.",
      "Ta bort kräver en bekräftelse på raden. Använd i första hand Dölj om personen kan behöva finnas kvar i registret. Ändring, döljning eller borttagning av namn skriver inte om gamla rapporter. Övrigt är ett fast alternativ som inte kan döljas eller tas bort.",
      "Ändringarna sparas direkt när respektive åtgärd bekräftas. Förarlistan är ett namnregister för formuläret och skapar inte inloggningskonton."
    ]
  },
  {
    "id": "page-admin",
    "title": "Sidtexter, förhandsgranskning och QR-kod",
    "paragraphs": [
      "I Sidtexter kan arbetsledningen ändra förarsidans titel, logotypnamn (alternativtext), menytexter, rubriker, introduktion, stegtexter, instruktioner och sidfotstexter. Förhandsgranska visar ett utkast utan att spara det. Spara sidtexter publicerar texterna; förarsidan behöver öppnas eller laddas om för att läsa dem.",
      "Logotypbild finns högst upp i Sidtexter. Där kan du förhandsgranska och spara en egen PNG-, JPEG- eller WebP-bild eller återställa standardlogotypen. Logotypnamnet används som bildens alternativtext. Sidhuvudets logotyp är separat från den installerade appens L70H-ikon.",
      "Förhandsgranskningen är låst för rapportinmatning och visar ingen startanimation. En märkning anger om de förhandsgranskade texterna är sparade eller osparade.",
      "I Info-fliken finns Dela och installera appen med QR-kod till appens startsida. QR-koden kan laddas ned och delas eller skrivas ut. Visa installationshjälp öppnar guiden och gör en tidigare dold installationsknapp synlig igen."
    ]
  },
  {
    "id": "accounts",
    "title": "Konton och behörigheter",
    "paragraphs": [
      "Förarkontroller kräver inget förarkonto. Administrationskonton är separata och loggar in med e-post och lösenord. De fyra rollerna ger standardrättigheter. Endast Superadmin kan ändra roll och personliga behörigheter.",
      "Superadmin har full administration och kan även skapa konton och ändra deras roller under Administratörer. Den sista Superadmin kan inte nedgraderas så att appen blir utan en sådan behörighet. Superadmin har alltid full behörighet. Under Administratörer finns kryssrutor och valen Ingen, Egna och Alla. Spara behörigheter verkställer personliga val, Ångra återställer osparade ändringar och Rollens standard förbereder en återställning som måste sparas. Historiken visar vem som ändrade, när och vad som ändrades. Andra konton får aldrig ändra egna eller andras rättigheter.",
      "Admin kan som standard hantera rapporter, uppföljning, fordon, förare, regler, frågor, extrautrustning, bevakningsdatum och sidtexter, men kan inte administrera konton.",
      "User kan som standard läsa Kontrollkort, Km & maskintimmar, Fel & åtgärder och Info samt använda tillgängliga exportfunktioner. Rollen kan inte ändra inställningar, rätta eller radera rapporter eller spara uppföljning.",
      "User+ loggar in med e-post och lösenord och har samma läsvyer som User. När rapporten skickas inloggad kopplar servern den till kontots unika ID. User+ kan som standard kommentera och ändra felstatus på egna rapporter samt redigera egna kommentarer. Tidigare text bevaras i ändringshistoriken och kommentaren märks Redigerad med datum och tid. Superadmin kan ge eller ta bort enskilda rättigheter för User, User+ och Admin. Kontohantering är alltid förbehållen Superadmin. Ett valt förarnamn ger aldrig ägarskap. Konton med Tilldela rapporter kan uttryckligen tilldela äldre rapporter till ett konto med orsak och historik; befintliga kommentarer får inte ny författare. Hänvisningar till någon annans ursprungsärende ger ingen rätt att ändra det ärendet.",
      "Inloggning och lösenord använder Supabase Auth, medan appens behörigheter styr åtkomsten. Byt lösenord finns i sidhuvudet för aktiverade Supabase-konton. Glömt lösenord? på inloggningssidan begär ett återställningsmejl. Standardmejlet från Supabase används. Följ länken för att välja nytt lösenord; kontrollera skräppost om mejlet saknas. Efter lösenordsbyte eller återställning avslutas kontots QFSV-sessioner. Även User kan byta sitt eget lösenord.",
      "Inloggningen gäller i åtta timmar. Välj Kom ihåg mig i 30 dagar på den här enheten för längre inloggning på din egen mobil eller dator. Tiden räknas från inloggningen. Tillfälliga anslutningsfel visar Försök igen utan att radera sessionen. Nya konton får ett lösenord på minst tolv tecken. Använd Logga ut när du är klar på en delad dator. Behörigheterna kontrolleras även av servern och begränsas inte bara genom att knappar döljs."
    ]
  },
  {
    "id": "installation",
    "title": "Installation på Android, Windows och iPhone / iPad",
    "paragraphs": [
      "QFSV är en installerbar webbapp. Den öppnas från en ikon och använder samma gemensamma databas som webbsidan. L70H används som appikon. Installation är inte nödvändig för att använda appens webblänk.",
      "Android: öppna länken i Chrome och välj Installera eller använd webbläsarens meny för Installera appen / Lägg till på startskärmen.",
      "Windows: öppna länken i Edge eller Chrome och välj Installera eller installationsikonen i adressfältet. Appen kan sedan öppnas i ett eget fönster.",
      "iPhone / iPad: öppna länken i Safari, välj Dela och Lägg till på hemskärmen och bekräfta. Vilka installationsval som visas beror på enhet och webbläsare.",
      "Krysset bredvid Installera döljer installationsknappen i den aktuella webbläsaren. Info → Visa installationshjälp gör den synlig igen. När appen redan körs installerad visas normalt ingen installationsknapp."
    ]
  },
  {
    "id": "screen",
    "title": "Mobil, PC, helskärm och startanimation",
    "paragraphs": [
      "Superadmin och konton med behörigheten Menyordning kan via det fasta valet Menyordning under Administration ändra gruppordning, ordningen på flikar inom varje grupp och visa eller dölja flikar separat för dator och mobil/Android. Inställningen gäller alla användare men ändrar inga behörigheter. Dolda flikar kan öppnas via länk om användaren har behörighet. Menyordning under Administration kan alltid nås av Superadmin för att återställa standardordning och visa alla flikar. Ändringar sparas med Spara. Info öppnas via länken i sidhuvudet och visas inte en gång till i administrationsmenyn. Förarsidans huvudflikar påverkas inte. På PC visas som standard fyra menygrupper: Rapporter, Uppföljning, Fordonsinställningar och Administration. Endast tillåtna val visas. På mobil används en grupperad sidväljare. Överdelen är kompakt och inställningsförklaringar kan öppnas med Visa hjälp.",
      "Den runda knappen med uppdateringspilar i sidhuvudet laddar om sidan. Den finns till vänster om Helskärm när helskärm stöds. Vald administrationsflik behålls via adressen; filter och osparade inställningsfält kan återställas vid omladdning. Helskärm växlar till och från webbläsarens helskärmsläge när funktionen stöds. Esc eller webbläsarens kontroller kan avsluta helskärm. Stöd och beteende kan skilja sig mellan enheter.",
      "Vid en ny appöppning i en ny webbläsarflik visas en fem sekunder lång startanimation med en rund L70H-bild och en cirkel som går till 100 procent. Animationen visas inte vid omladdning eller byte av intern meny i samma flik.",
      "I administrationen finns vald menyflik i adressens del efter #. Omladdning, bakåt och framåt återställer därför fliken. En okänd flik eller en flik som kontot saknar behörighet till leder till en tillåten flik."
    ]
  },
  {
    "id": "data",
    "title": "Gemensam databas, lokal lagring och internet",
    "paragraphs": [
      "Appens serverdel körs på Cloudflare Workers. Rapporter, inställningar och appens behörighetsuppgifter finns i Cloudflare D1. Supabase Auth hanterar inloggning och lösenord. Inskickade rapporter kan läsas från olika datorer och telefoner med rätt behörighet.",
      "Utkast och förarens lokala historik sparas i den aktuella webbläsaren och ersätter inte serverns inskickningsbekräftelse. Kontrollera bekräftelsen efter sändning. Lokal historik kan visa ett äldre sparat kort även om den gemensamma rapporten senare har rättats eller raderats.",
      "Internet behövs för att läsa aktuell gemensam status, logga in i administrationen och skicka till databasen. Den installerbara appens offlinefunktion visar en informationssida och sparar inte en kopia av administrativa rapporter eller inloggningssessioner för offlinebruk.",
      "Appen har ingen automatisk kö som garanterar senare inskickning av offlinekontroller. Om anslutningen saknas ska du ansluta igen och kontrollera att rapporten verkligen skickats. Befintliga lokala utkast kan finnas kvar i webbläsaren.",
      "Export av rapporter eller lokal historik är inte en fullständig återställningspunkt för appen. Den omfattar inte alla inställningar, bilder, konton och inloggningsuppgifter. Info-flikens nedladdning är endast användarguiden. Appen har ingen knapp som återställer hela systemet från dessa filer."
    ]
  },
  {
    "id": "saving",
    "title": "Spara ändringar och förstå vad som påverkas",
    "paragraphs": [
      "Förarlistans åtgärder sparas direkt när du bekräftar Lägg till, Spara, Dölj, Visa eller borttagning. Fordonsuppgifter, gruppregler, frågor, utrustningslistor, bevakningsdatum och sidtexter har egna sparknappar. En förhandsvisning av en bild eller sidtext är inte samma sak som en sparad ändring.",
      "Inställningar som sparas i administrationen börjar gälla för kommande användning av appen. Förarsidan kan behöva laddas om för att hämta ändringar. Det finns inte en separat global knapp för att godkänna alla administrativa inställningar i ett gemensamt publiceringsutkast.",
      "För att ändra en redan inskickad rapport används Redigera rapport. Ändringar i dagens fordonsregister eller frågemallar ska inte användas för att skriva om historiska rapporter. Gamla rapporters sparade uppgifter bevarar sammanhanget vid inskickningen."
    ]
  },
  {
    "id": "troubleshooting",
    "title": "Vanliga frågor och felsökning",
    "bullets": [
      "Varför syns inte ett fordon? Kontrollera om det är Dolt eller Överlämnat under Fordon & bilder.",
      "Varför saknas ett förarnamn? Kontrollera sökningen och om namnet är dolt. Förarsidan behöver laddas om efter ändringar.",
      "Varför syns inte en kontrollsektion? Kontrollera både Fordonsgrupper och Kontrollfrågor för rätt grupp.",
      "Varför kommer en mätarpopup trots att jag gjort en kontroll? En kontroll räknas bara som månadsavläsning om ett giltigt mätarvärde och rätt period ingår.",
      "Varför godkänns inte avläsningsdatumet? Kontrollera att det ligger på eller efter den sparade sista arbetsdagen och inte i framtiden. Ett äldre datum kan ha följt med ett utkast.",
      "Varför är månadens användning ett streck? Det kan saknas en av två på varandra följande avläsningar, eller så har mätaren minskat. Öppna månadens uppgifter för förklaringen.",
      "Varför visar ett timfordon också kilometer? Kontrollera fordonets enhetsinställning och om historiska rapporter har registrerats med en annan enhet. Enhetsinställningen skriver inte om historik.",
      "Varför syns inte en nyligen ändrad text eller funktion? Ladda om sidan. Om problemet kvarstår, kontrollera att rätt appadress och meny används.",
      "Kan appen skicka schemalagda pushnotiser? Funktionen har diskuterats men är inte införd. Inga pushnotiser, sms eller e-postpåminnelser om kontroller skickas. Lösenordsåterställning kan däremot skicka e-post.",
      "Finns alla rapporter i förarens Historik? Nej. Där visas den aktuella webbläsarens sparade kort. Administration → Kontrollkort visar den gemensamma översikten.",
      "Varför blir en fordonsruta grå? Det saknas äldre rapportunderlag eller kontrollen ligger utanför ditt förar-/statusfilter. Kontrollera texten i rutan.",
      "Varför syns inte min nya rapport i Rapportkalkylark eller dagsöversikten? Kontrollera rätt datum, fordon och filter och välj Uppdatera. Kontrollera också att rapporten bekräftades som inskickad.",
      "Varför står det Inskickat? Välj Kontrolldatum och Fallande för kontrollens datum. Det är standard vid en ny öppning av Rapportkalkylark."
    ]
  },
  {
    "id": "about",
    "title": "Om guiden och appen",
    "paragraphs": [
      "Denna guide beskriver funktionerna i den aktuella versionen. Vilka kontrollfrågor och menyer som faktiskt visas styrs av inställningarna för respektive fordonsgrupp och användarens behörighet.",
      "Skapad av Piotr Zdeb © 2026."
    ]
  }
];
