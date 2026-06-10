# CarCost Tracker

Mobile-first Web-App zur Verwaltung von Fahrzeugprofilen, Auto-Ausgaben, TÜV/HU- und Service-Terminen, Dokument-Metadaten und Kostenanalysen.

## Stack

- Next.js App Router
- React + TypeScript
- Tailwind CSS
- shadcn/ui-inspirierte Komponenten
- Motion aus `motion/react`
- Zustand mit LocalStorage-Persistenz
- React Hook Form + Zod
- Recharts
- Vitest
- ESLint + Prettier

## MVP

- Fahrzeuge anlegen, bearbeiten und löschen
- Fahrzeugdetailseite mit Kosten, Terminen und Dokumenten
- Ausgaben anlegen, bearbeiten, löschen und als CSV exportieren
- Kategorien: Tanken, Versicherung, Steuer, TÜV/HU, Reparatur, Service, Reifen, Pflege, Parken, Finanzierung, Sonstiges
- Termine/Reminder für TÜV/HU, Service, Ölwechsel, Reifenwechsel, Versicherung und Steuer
- Reminderstatus: offen, bald fällig, überfällig, erledigt
- Dashboard und Analysen mit Monatskosten, Jahreskosten, Kosten pro Fahrzeug, Kategorie und Kilometer
- Dokumentenverwaltung mit vorbereiteter Upload-Struktur
- JSON-Backup und Import
- Demo-Daten für einen Audi A5 Sportback 2021 2.0 TDI mit 163 PS

## Entwicklung

```bash
npm install
npm run dev
```

Die App läuft anschließend standardmäßig unter `http://localhost:3000`.

## Validierung

```bash
npm run lint
npm run test
npm run build
```

## Datenspeicherung

Das MVP speichert alle Daten lokal im Browser per LocalStorage. Dateien selbst werden nicht hochgeladen; die Dokumentenverwaltung speichert nur Metadaten wie Dateiname, Typ, Größe und Fahrzeugzuordnung.

