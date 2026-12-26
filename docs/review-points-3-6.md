# QFSV granskning av punkt 3–6

Granskad den 26 december 2026. Aktiv version: 156, `9bc1567a-c968-42e9-a64c-a8231c167160`. Jämförelse mot Cloudflare bekräftade samma kontrollsummor för 65 publika resurser och 21 servermoduler. Huvudgrenens källkod var synkroniserad med denna version innan rättningen nedan.

## 3. Behörigheter

Kontrollerade både gränssnitt och API med fyra separata testkonton och lokala exempelrapporter. Serverproven kör riktiga Worker-hanteraren mot en isolerad SQLite-databas. Inga produktionskonton ändrades.

| Standardroll | Läsa/exportera rapporter | Kommentera/status | Redigera kommentarer | Konton/behörigheter | Menyordning |
| --- | --- | --- | --- | --- | --- |
| Superadmin | Alla | Alla | Alla | Ja | Ja |
| Admin | Alla | Alla | Alla | Nej | Nej |
| User | Alla | Nej | Nej | Nej | Nej |
| User+ | Alla | Egna rapporter | Egna kommentarer på egna rapporter | Nej | Nej |

Admin och Superadmin har även rättning, radering, inställningar, tilldelning och rapportkalkylark enligt standardrollen. Rapportkalkylark kräver dessutom aktiverad funktion. Individuella behörigheter kan ändra standarden; endast Superadmin får tilldela dem.

Verifierat: nekade API-anrop för andra användares rapporter, dolda åtgärder i gränssnittet, skydd för sista Superadmin, revisionskontroll vid samtidiga behörighetsändringar, historik, indragen läsbehörighet för befintlig session och återställning till rollstandard. Anonym förare kan fortfarande skicka en kontroll utan konto eller kod när formulärets sakkrav är uppfyllda; läsning och administration nekas.

## 4. Mätarställningar

Senaste rättningen fungerar i testerna: ett fel i hämtningen av bevakningen stoppar inte längre en vanlig kontroll. Servern stoppar fortfarande kontroller när en verklig avläsning saknas. Verifierat även vid förfallodatum, efter förfallodatum, färdigrapporterad månad, dolda fordon, fordon tillagda senare, årsskifte, svensk sommartid, duplicerade rapporter, senaste korrigerade månadsavläsning och minskad mätarställning.

### Nytt fynd och förberedd rättning

I isolerad kopia av version 156 kunde API ta emot `reading: false`, `reading: true` och en sträng med enbart blanksteg som numeriska avläsningar. De kunde då tolkas som 0 eller 1. Den gemensamma läsfunktionen accepterade dessutom null och tom lista, även om API:s övriga typkontroll redan stoppade dessa två värden.

Rättningen kräver nu ett numeriskt värde eller en icke blank numerisk sträng. Boolean, null, listor och blanksteg stoppas. Ett uttryckligt nollvärde från formuläret är fortsatt giltigt. Servern använder samma validering som bevakning och statistik. Rapporteringsdatum, obligatoriska avläsningar, behörigheter och förarflöde ändras inte.

En läsande aggregerad produktionsfråga hittade 238 mätarrapporter och **0** värden av de ovanstående felaktiga typerna eller enbart blanksteg. Inga rapportinnehåll eller lösenord exporterades och inga uppgifter ändrades. Kontrollens avgränsning är dessa specifika feltyper, inte en fullständig kvalitetsgranskning av varje historiskt mätarvärde.

## 5. Rapporter

Verifierat filter för datum, fordon, förare och status i gränssnittet samt status/datum/fordon/förare i rapportkalkylarkets API. Öppna och Pågår hålls isär. Tidigare testfall verifierar blandade statusar, flera samtidiga statusval, alla år, återkommande avvikelser och ursprungskort.

Exporterna JSON, Google, text, CSV, Excel och utskrifts-HTML testades med exempeldata. Hämtad JSON från gränssnittet innehåller precis valt urval. Tomt urval kan inte exporteras. Excel-arkivet öppnades med oberoende ZIP- och XML-läsare; båda bladen Rapporter och Kommentarer finns och innehåller förväntade uppgifter. CSV hanterar citattecken och formliknande text; Excel-textceller utför inte sådana värden som formler. Utskrifts-HTML kontrollerades utan att ändra skrivarinställningar eller skapa riktiga produktionsutskrifter.

Verifierat status- och åtgärdshistorik, koppling till åtgärdskommentar, författare/tid, redigeringshistorik med gammal och ny kommentar, rättningshistorik samt skydd mot inaktuella revisionsnummer.

## 6. Supabase och lösenord

Projektet `Kontrollkort-QFSV` (`hbmxmhwxtmqomkjbmmwp`) rapporterar `ACTIVE_HEALTHY`. Supabase säkerhetskontroll slutfördes och rapporterade en varning: **Leaked Password Protection Disabled**, `auth_leaked_password_protection`.

Skyddet kontrollerar lösenord mot kända läckta lösenord. Enligt [Supabase dokumentation](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection) kräver funktionen Pro eller högre. Inget abonnemang eller någon inställning ändrades. Detta bör bedömas separat innan en eventuell aktivering eller kostnadsförändring.

Kodgranskning och isolerade tester verifierar att appen kräver 12–200 tecken vid nya/återställda lösenord, begränsar inloggnings- och återställningsförsök, använder HttpOnly/Secure/SameSite-cookies, kontrollerar Supabase-identiteten på servern, kräver verifierad e-post och nuvarande lösenord vid byte samt hanterar nekade/förnyade/otillgängliga sessioner. Roller kommer från D1, inte användarredigerbara Supabase-uppgifter. Servernyckeln används endast på servern.

Avgränsning: provideranrop i funktionstesterna är simulerade; inga verkliga lösenord användes eller ändrades. Supabase lösenordspolicy i Dashboard utöver den rapporterade säkerhetsanmärkningen lästes inte separat. Resultatet är en avgränsad granskning, inte ett intyg att hela systemet saknar säkerhetsbrister.

## Resultat och publiceringsstatus

- 53 automatiska tester godkända.
- Webbläsartester för fyra roller, eget/annans innehåll, filter, hämtad export, mätarbevakningsfel och obligatorisk åtgärdskommentar godkända.
- Mätarrättningen är efter användarens godkännande publicerad i **aktiv version 157**, `5817c394-fd4a-4d95-aa76-7654076b2511`, verifierad mot basversionen. Bara meter.js-resursen och de två avsedda servermodulerna ändras; andra resurser och bindningar bevaras.
- Version 157 är verifierad aktiv med 100 procent av trafiken. Inga databasmigreringar, produktionsrapportändringar, lösenordsbyten eller Supabase-inställningsändringar utfördes.
- Version 157 publicerades efter godkännande den 26 december 2026 kl. 13:29 UTC. GitHub PR #6 är sammanslagen till huvudgrenen. Återställningsversion är 156, `9bc1567a-c968-42e9-a64c-a8231c167160`.
