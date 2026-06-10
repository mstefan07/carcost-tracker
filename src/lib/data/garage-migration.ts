import type { CarCostData } from "@/types";
import { createUuid } from "@/lib/utils";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: string) {
  return UUID_PATTERN.test(value);
}

export function hasGarageData(data: CarCostData) {
  return (
    data.vehicles.length > 0 ||
    data.expenses.length > 0 ||
    data.reminders.length > 0 ||
    data.documents.length > 0
  );
}

/**
 * Bereitet lokal gespeicherte Daten für Supabase vor: alte Prefix-IDs
 * (z. B. "vehicle_<uuid>") werden durch echte UUIDs ersetzt, Fahrzeug-Referenzen
 * werden umgehängt und verwaiste Einträge ohne Fahrzeug verworfen.
 */
export function remapDataIds(data: CarCostData): CarCostData {
  const vehicleIdMap = new Map<string, string>();

  const vehicles = data.vehicles.map((vehicle) => {
    const id = isUuid(vehicle.id) ? vehicle.id : createUuid();
    vehicleIdMap.set(vehicle.id, id);
    return { ...vehicle, id };
  });

  const expenses = data.expenses
    .filter((expense) => vehicleIdMap.has(expense.vehicleId))
    .map((expense) => ({
      ...expense,
      id: isUuid(expense.id) ? expense.id : createUuid(),
      vehicleId: vehicleIdMap.get(expense.vehicleId) as string
    }));

  const reminders = data.reminders
    .filter((reminder) => vehicleIdMap.has(reminder.vehicleId))
    .map((reminder) => ({
      ...reminder,
      id: isUuid(reminder.id) ? reminder.id : createUuid(),
      vehicleId: vehicleIdMap.get(reminder.vehicleId) as string
    }));

  const documents = data.documents
    .filter((document) => vehicleIdMap.has(document.vehicleId))
    .map((document) => ({
      ...document,
      id: isUuid(document.id) ? document.id : createUuid(),
      vehicleId: vehicleIdMap.get(document.vehicleId) as string
    }));

  return { vehicles, expenses, reminders, documents };
}
