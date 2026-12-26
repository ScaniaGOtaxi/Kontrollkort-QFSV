# Kontrollkort QFSV

Produktionsappen körs på https://kon.qfsv.workers.dev/ i Cloudflare Worker `kon`. Denna gren återställer versionshanterad källkod från den aktiva versionen 155 (`e1823862-65ac-4af5-9ec8-2c06641c03e2`). Äldre huvudgren var en fristående prototyp och ska inte användas som publiceringsunderlag.

## Kör och testa

Node.js 24 eller senare krävs. Inga paket behövs för enhetstester eller byggsteget.

```sh
npm test
npm run build:worker
```

Byggsteget skapar `build/worker/` med servermoduler och inbäddade publika resurser. Det laddar inte upp eller aktiverar något. `npm start` kör endast en statisk lokal förhandsvisning på port 3000; den ersätter inte Workers API, D1 eller Supabase och kan inte användas för att verifiera inloggning eller synkroniserad rapportering.

## Struktur och drift

- `public/`: webbläsarkod, gränssnitt och bilder från den aktiva appen.
- `cloudflare-worker.js`, `cloudflare-auth.js`, `supabase-auth.js`, `backend/`: serverkod från samma aktiva version.
- `worker-modules/`: exakt servervariant där den aktiva servermodulen skiljer sig från motsvarande webbläsarfil. Byggsteget placerar varianten på ursprunglig modulsökväg, utan att ändra publik resurs.
- `docs/cloudflare-baseline.json`: kontrollsummor för återställda filer och basversion för jämförelse och återställning.
- `test/`: isolerade tester med exempeldata. Testerna skriver aldrig till produktionsdatabasen.

Rapporter och konfiguration ligger i befintlig D1, inloggning använder befintlig autentisering. Obligatoriska bindningar heter `DB`, `BOOTSTRAP_TOKEN`, `REPORT_SHEET_ENABLED`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` och `SUPABASE_SECRET_KEY`. Hemliga värden och produktionsdata ingår inte i repot. Behåll befintliga bindningar, hemligheter och kompatibilitetsdatum `2026-11-07` vid en framtida versionsuppladdning.

GitHub-synkronisering aktiverar ingen Cloudflare-version. Publicering sker separat efter uttryckligt godkännande. Hämta alltid först aktiv version, jämför med källkoden och bevara alla orelaterade resurser och inställningar. Basversion 155 finns kvar för återställning; ingen databasåterställning eller migrering behövs för källkodssynkroniseringen.
