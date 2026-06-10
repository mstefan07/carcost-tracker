# CarCost Tracker

Premium Web-App für eigene Fahrzeuge, Ausgaben, TÜV/HU-Status, Dokumente und Kostenanalysen.

## Aktueller Stand

- Keine Demo-Daten beim Start
- Supabase Auth: E-Mail/Passwort mit Verifizierung
- App ist ohne gültige `NEXT_PUBLIC_SUPABASE_*`-Variablen nicht nutzbar
- Geschützter App-Bereich nach Login
- Supabase-Datensync: Fahrzeuge, Ausgaben, Termine und Dokument-Metadaten werden pro Nutzer
  in Supabase gespeichert und nach dem Login geladen (RLS, nur eigene Daten)
- Vorhandene lokale Daten werden beim ersten Login automatisch nach Supabase migriert
- LocalStorage bleibt als Cache/Fallback erhalten
- „Meine Garage“ als Hauptbereich
- Fahrzeuge frei eintragbar, keine festen Auto-Vorgaben
- Automatische TÜV/HU-Berechnung für Deutschland: letzter HU-Termin + 24 Monate
- Higgsfield-kompatibler Fahrzeugbild-Service mit Prompt, Output-Pfad und Fallback
- CSV-Export für Ausgaben und JSON-Backup

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

`.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

Keine echten Keys committen. Es wird ausschließlich der Anon-Key im Frontend verwendet;
ein Service-Role-Key wird nicht benötigt.

Vor dem ersten Login müssen die Tabellen und RLS-Policies aus `docs/SUPABASE_SCHEMA.md`
im Supabase-Projekt angelegt werden (SQL-Editor).

## Qualität

```bash
npm run lint
npm run test
npm run build
```

## Wichtige Dateien

- `src/lib/supabase.ts`: Env-Prüfung und Supabase Browser Client
- `src/lib/data/garage-repository.ts`: Data-Access-Schicht für alle Supabase-CRUD-Zugriffe
- `src/lib/data/garage-mappers.ts`: Mapping zwischen Domain-Typen und DB-Zeilen
- `src/lib/data/garage-migration.ts`: Migration lokaler Daten (Legacy-IDs → UUIDs)
- `src/store/use-car-store.ts`: Zustand-Store mit Supabase-Write-Through und lokalem Cache
- `src/components/auth`: Login, Registrierung, Verifizierungshinweis, Auth Gate
- `src/lib/inspection.ts`: TÜV/HU-Berechnung und Status
- `src/lib/vehicle-image-service.ts`: Higgsfield-Prompts, Fallback und Output-Pfade
- `docs/SUPABASE_SCHEMA.md`: user-bezogenes Datenbankschema (von der App genutzt)
- `docs/HIGGSFIELD_IMAGE_SKILL.md`: Bildworkflow und Prompt-Struktur
- `docs/DESIGN_SYSTEM.md`: Premium UI-Richtung

