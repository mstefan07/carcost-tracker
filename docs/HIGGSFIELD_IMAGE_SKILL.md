# Higgsfield Image Skill

Der persönliche Skill liegt unter:

`C:\Users\mstef\.codex\skills\higgsfield`

## App-Integration

Die App nutzt keinen direkten Higgsfield-Renderer, solange kein callable Tool/API verfügbar ist. Stattdessen erzeugt `src/lib/vehicle-image-service.ts` reproduzierbare Prompts, Output-Pfade und Fallback-Status.

## Funktionen

- `generateVehicleImagePrompt(vehicle)`
- `getVehicleImage(vehicle)`
- `getFallbackVehicleVisual()`
- `getHeroVisualPrompt(context)`

## Fahrzeugprompt

Der Prompt berücksichtigt:

- Marke
- Modell
- Baujahr
- Farbe
- Karosserieform
- Baureihe/Generation

Stil:

- dynamische Straßenoptik
- sportlich-luxuriös
- realistische 3/4 Frontansicht
- hochwertige Beleuchtung
- transparenter PNG/WebP-ready Output
- keine Fantasieautos
- keine falschen oder verzerrten Logos

## Output-Pfad

Vorbereiteter Zielpfad:

`public/generated/vehicles/<year-make-model-color>.webp`

Bis ein echtes Bild generiert wurde, zeigt die UI einen neutralen Premium-Placeholder mit:

`Bild konnte nicht eindeutig gefunden werden`

## Hero Prompts

Prompts sind vorbereitet für:

- Login-Seite
- Meine Garage Empty State
- Dashboard Header
- Fahrzeugdetail Header

