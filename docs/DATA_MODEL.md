# Data Model

## Vehicle

Fahrzeugprofil mit Stammdaten und Kilometerbasis.

- `id`
- `make`, `model`, `year`
- `engine`, `horsepower`, `fuelType`
- `licensePlate`, `vin`, `color`
- `initialOdometerKm`, `currentOdometerKm`
- `purchaseDate`, `notes`
- `createdAt`, `updatedAt`

## Expense

Kostenbuchung, immer einem Fahrzeug zugeordnet.

- `id`
- `vehicleId`
- `category`
- `amount`
- `date`
- `odometerKm`
- `vendor`
- `notes`
- `createdAt`, `updatedAt`

Kategorien: Tanken, Versicherung, Steuer, TÜV/HU, Reparatur, Service, Reifen, Pflege, Parken, Finanzierung, Sonstiges.

## Reminder

Termin oder Wartungshinweis.

- `id`
- `vehicleId`
- `type`
- `title`
- `dueDate`
- `dueOdometerKm`
- `completedAt`
- `notes`
- `createdAt`, `updatedAt`

Typen: TÜV/HU, Service, Ölwechsel, Reifenwechsel, Versicherung, Steuer.

Status wird berechnet:

- erledigt, wenn `completedAt` gesetzt ist
- überfällig, wenn `dueDate` vor heute liegt
- bald fällig, wenn `dueDate` innerhalb von 30 Tagen liegt
- offen, wenn keiner der obigen Fälle zutrifft

## VehicleDocument

Dokument-Metadaten für spätere Upload-Anbindung.

- `id`
- `vehicleId`
- `type`
- `title`
- `fileName`
- `fileSize`
- `mimeType`
- `uploadedAt`
- `expiresAt`
- `notes`

## BackupData

JSON-Sicherung aller lokalen Daten.

- `version`
- `exportedAt`
- `vehicles`
- `expenses`
- `reminders`
- `documents`

