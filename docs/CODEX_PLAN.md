# Codex Plan

## Ziel

CarCost Tracker als stabiles MVP für Fahrzeugkosten, Termine, Dokumente und Analysen bauen. Der Fokus liegt auf lokaler Nutzbarkeit, sauberem Datenmodell und guter mobiler Bedienung.

## Umsetzung

1. Next.js App Router, TypeScript, Tailwind CSS und Tooling initialisieren.
2. Gemeinsames Datenmodell für Fahrzeuge, Ausgaben, Reminder und Dokumente definieren.
3. Zod-Schemas und Zustand-Store mit LocalStorage-Persistenz ergänzen.
4. Mobile-first UI mit Desktop-Sidebar, Mobile-Bottom-Navigation und Floating Action Button bauen.
5. CRUD-Flows für Fahrzeuge, Ausgaben, Reminder und Dokument-Metadaten umsetzen.
6. Dashboard und Analysen mit Recharts auf reinen Berechnungsfunktionen aufbauen.
7. CSV-Export, JSON-Backup und Backup-Import bereitstellen.
8. Tests für Kostenlogik, Reminderstatus und Exportfunktionen schreiben.
9. Lint, Tests und Build ausführen, Fehler beheben, committen und pushen.

## Entscheidungen

- LocalStorage reicht für das MVP und hält den Scope stabil.
- Dokumente speichern bewusst nur Metadaten; echter Upload bleibt Roadmap.
- Interne Kategorien verwenden stabile Keys, die UI zeigt deutsche Labels.
- Berechnungen liegen in `src/lib`, damit sie unabhängig von React testbar sind.

