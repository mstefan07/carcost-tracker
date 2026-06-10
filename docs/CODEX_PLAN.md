# Codex Plan

## Ziel

CarCost Tracker von einer Demo-App zu einer geschützten, nutzerbezogenen Garage-App umbauen.

## Umgesetzt

1. Demo-Daten entfernt und Store auf leere Anfangsdaten umgestellt.
2. Supabase Auth für E-Mail/Passwort mit Verifizierungs-Mail vorbereitet.
3. App ohne gültige Supabase-Env-Variablen gesperrt.
4. „Meine Garage“ als Hauptbereich aufgebaut.
5. Fahrzeugformular um Marke, Modell, Generation, Baujahr, Farbe, Kraftstoffart, PS, Kilometerstand, Kennzeichen, letzten TÜV/HU, Kaufdaten, FIN, Versicherung und Notizen erweitert.
6. Deutsche TÜV/HU-Regel als reine Logik ergänzt: letzter HU-Termin + 24 Monate.
7. Higgsfield-kompatiblen `vehicleImageService` mit Prompt-, Hero- und Fallback-Funktionen ergänzt.
8. Premium-Dark-Design mit sportlich-luxuriösen Fahrzeugkarten und Empty States umgesetzt.
9. Tests für HU, Supabase Env, Empty State und Bildservice ergänzt.

## Noch offen für spätere Iteration

- Supabase CRUD direkt an `vehicles`, `expenses`, `reminders`, `documents` anbinden.
- Higgsfield API/Tool-Aufruf real verbinden, sobald ein callable Tool verfügbar ist.
- Generierte Fahrzeugbilder unter `public/generated/vehicles` oder externem Storage speichern.
- Optional Google Login ergänzen, falls gewünscht.

