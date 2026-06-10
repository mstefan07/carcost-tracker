# Roadmap

## Aktueller Stand

- Geschützte App mit Supabase Auth (E-Mail/Passwort mit Verifizierung)
- Leere Garage ohne Demo-Daten
- Supabase-Datensync pro Nutzer für Fahrzeuge, Ausgaben, Reminder und Dokument-Metadaten
  (RLS, write-through, automatische Migration lokaler Daten beim ersten Login)
- LocalStorage als Cache/Fallback
- Dashboard und Analyseansichten
- CSV-Export für Ausgaben
- JSON-Backup und Import
- TÜV/HU-Automatik für Deutschland
- Higgsfield-Prompt-Workflow für Fahrzeugbilder
- Tests für Berechnung, Export, Env Handling, Empty State, Bildservice, Mapper und Migration

## Nächste Schritte

- Higgsfield API/Tool direkt anbinden
- IndexedDB statt LocalStorage für größere Dokument-Metadaten und robustere Offline-Nutzung
- Echter Datei-Upload mit Backend-Speicher
- Wiederkehrende Ausgaben und automatische Terminserien
- Mehrere Währungen und Steuerjahre
- Fahrzeugwechsel- und Verkaufshistorie
- Import aus CSV
- PWA-Installation und Offline-Shell
- Optionaler Cloud-Sync mit Authentifizierung
