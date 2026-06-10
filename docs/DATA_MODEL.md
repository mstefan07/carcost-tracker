# Data Model

## Vehicle

Eigene Fahrzeugprofile ohne Demo-Daten.

- `id`
- `userId`
- `make`, `model`, `generation`
- `bodyStyle`
- `year`
- `color`
- `fuelType`
- `horsepower`
- `currentOdometerKm`, `initialOdometerKm`
- `licensePlate`
- `lastInspectionDate`
- `purchaseDate`, `purchasePrice`
- `vin`
- `insuranceProvider`
- `notes`
- `imageUrl`, `imageStatus`, `imagePrompt`, `imageNote`
- `createdAt`, `updatedAt`

## Expense

- `id`
- `userId`
- `vehicleId`
- `category`
- `amount`
- `date`
- `odometerKm`
- `vendor`
- `notes`
- `createdAt`, `updatedAt`

## Reminder

- `id`
- `userId`
- `vehicleId`
- `type`
- `title`
- `dueDate`
- `dueOdometerKm`
- `completedAt`
- `notes`
- `createdAt`, `updatedAt`

## VehicleDocument

- `id`
- `userId`
- `vehicleId`
- `type`
- `title`
- `fileName`
- `fileSize`
- `mimeType`
- `uploadedAt`
- `expiresAt`
- `notes`

## TÜV/HU Status

- nächster TÜV/HU = letzter TÜV/HU + 24 Monate
- `overdue`, wenn der nächste Termin in der Vergangenheit liegt
- `dueSoon`, wenn der nächste Termin innerhalb von 60 Tagen liegt
- `valid`, wenn der nächste Termin mehr als 60 Tage entfernt ist
- `unknown`, wenn kein letzter Termin gepflegt ist

