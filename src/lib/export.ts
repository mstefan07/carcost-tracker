import {
  documentTypeLabels,
  expenseCategoryLabels,
  reminderTypeLabels,
  type BackupData,
  type CarCostData,
  type Expense,
  type Vehicle
} from "@/types";

export function createExpensesCsv(expenses: Expense[], vehicles: Vehicle[]) {
  const vehicleById = new Map(vehicles.map((vehicle) => [vehicle.id, vehicle]));
  const rows = [
    [
      "ID",
      "Fahrzeug",
      "Datum",
      "Kategorie",
      "Betrag",
      "Kilometerstand",
      "Anbieter",
      "Notiz"
    ],
    ...expenses.map((expense) => {
      const vehicle = vehicleById.get(expense.vehicleId);

      return [
        expense.id,
        vehicle ? `${vehicle.make} ${vehicle.model}` : "Unbekanntes Fahrzeug",
        expense.date,
        expenseCategoryLabels[expense.category],
        expense.amount.toFixed(2),
        expense.odometerKm?.toString() ?? "",
        expense.vendor ?? "",
        expense.notes ?? ""
      ];
    })
  ];

  return rows.map((row) => row.map(escapeCsvValue).join(",")).join("\n");
}

export function createJsonBackup(data: CarCostData, exportedAt: Date = new Date()) {
  const backup: BackupData = {
    version: 1,
    exportedAt: exportedAt.toISOString(),
    vehicles: data.vehicles,
    expenses: data.expenses,
    reminders: data.reminders,
    documents: data.documents
  };

  return JSON.stringify(backup, null, 2);
}

export function parseJsonBackup(value: string): BackupData {
  const parsed = JSON.parse(value) as BackupData;

  if (
    parsed.version !== 1 ||
    !Array.isArray(parsed.vehicles) ||
    !Array.isArray(parsed.expenses) ||
    !Array.isArray(parsed.reminders) ||
    !Array.isArray(parsed.documents)
  ) {
    throw new Error("Ungültiges Backup-Format.");
  }

  return parsed;
}

export function createDocumentsCsvPreview(data: CarCostData) {
  const vehicleById = new Map(data.vehicles.map((vehicle) => [vehicle.id, vehicle]));

  return data.documents.map((document) => ({
    title: document.title,
    type: documentTypeLabels[document.type],
    vehicle: vehicleById.get(document.vehicleId)?.model ?? "Unbekannt",
    fileName: document.fileName ?? "Keine Datei"
  }));
}

export function createReminderExportPreview(data: CarCostData) {
  return data.reminders.map((reminder) => ({
    title: reminder.title,
    type: reminderTypeLabels[reminder.type],
    dueDate: reminder.dueDate
  }));
}

function escapeCsvValue(value: string) {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replaceAll('"', '""')}"`;
  }

  return value;
}

