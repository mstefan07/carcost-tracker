# CarCost Tracker

Premium Web-App für eigene Fahrzeuge, Ausgaben, TÜV/HU-Status, Dokumente und Kostenanalysen.

## Aktueller Stand

- Keine Demo-Daten beim Start
- Supabase Auth vorbereitet: E-Mail/Passwort mit Verifizierung
- App ist ohne gültige `NEXT_PUBLIC_SUPABASE_*`-Variablen nicht nutzbar
- Geschützter App-Bereich nach Login
- „Meine Garage“ als Hauptbereich
- Fahrzeuge frei eintragbar, keine festen Auto-Vorgaben
- Automatische TÜV/HU-Berechnung für Deutschland: letzter HU-Termin + 24 Monate
- Higgsfield-kompatibler Fahrzeugbild-Service mit Prompt, Output-Pfad und Fallback
- CSV-Export für Ausgaben und JSON-Backup
- LocalStorage-Persistenz als Zwischenstand bis zur Supabase-Datenpersistenz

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

Keine echten Keys committen.

## Qualität

```bash
npm run lint
npm run test
npm run build
```

## Wichtige Dateien

- `src/lib/supabase.ts`: Env-Prüfung und Supabase Browser Client
- `src/components/auth`: Login, Registrierung, Verifizierungshinweis, Auth Gate
- `src/lib/inspection.ts`: TÜV/HU-Berechnung und Status
- `src/lib/vehicle-image-service.ts`: Higgsfield-Prompts, Fallback und Output-Pfade
- `docs/SUPABASE_SCHEMA.md`: geplantes user-bezogenes Datenbankschema
- `docs/HIGGSFIELD_IMAGE_SKILL.md`: Bildworkflow und Prompt-Struktur
- `docs/DESIGN_SYSTEM.md`: Premium UI-Richtung

