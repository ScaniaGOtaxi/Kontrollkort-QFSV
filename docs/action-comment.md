# Obligatorisk åtgärdskommentar

När en avvikelse ändras från Öppen eller Pågår till Åtgärdad visas ett obligatoriskt kommentarsfält. Skriv vad som har åtgärdats. Kommentaren, författaren, tidpunkten och kopplingen till avvikelsen sparas tillsammans med statusändringen i en atomisk uppdatering. En gammal felbeskrivning räcker inte som åtgärdskommentar.

Öppen och Pågår kräver ingen åtgärdskommentar. Om en avvikelse återöppnas behövs en ny kommentar när den avslutas igen. För återkommande fel hanteras status och kommentarer på ursprungskortet. Befintliga behörigheter gäller; dokumentation av en statusåtgärd ger ingen ny rätt att skriva andra kommentarer.

Servern kontrollerar kravet även vid direkta API-anrop och i den äldre vägen för att avsluta hela rapporter. Högst 5 000 tecken tillåts. Om rapporten ändras samtidigt sparas varken den nya statusen eller kommentaren. Formuläret behåller texten vid fel. Gamla rapporter ändras inte i efterhand och inga databasmigreringar behövs.

`npm test` kör enhets- och åtkomsttester och verifierar synkroniserad källkod samt byggda resurser. Valfria webbläsartester finns i `scripts/qa/`. De använder endast exempeldata på localhost, kräver Playwright och kan köras med `QFSV_PLAYWRIGHT_MODULE` som modulsökväg och `QFSV_CHROMIUM` som körbar webbläsare. Exempel: `node scripts/qa/browser-check.mjs`. De andra skripten kontrollerar statusfilter och mätarverifiering.

Publicerad efter användarens godkännande den 26 december 2026. Cloudflare-version 156, `9bc1567a-c968-42e9-a64c-a8231c167160`, är verifierad aktiv med 100 procent av trafiken. Distribution: `ac33c237-a98a-4c7a-9a9c-eb72c8229e73`. GitHub PR #5 är sammanslagen till huvudgrenen. Återställningsversion är 155, `e1823862-65ac-4af5-9ec8-2c06641c03e2`. Ingen databasmigrering utfördes.
