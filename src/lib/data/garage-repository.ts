import type { PostgrestError, SupabaseClient } from "@supabase/supabase-js";
import type { CarCostData, Expense, Reminder, Vehicle, VehicleDocument } from "@/types";
import {
  documentToRow,
  expenseToRow,
  reminderToRow,
  rowToDocument,
  rowToExpense,
  rowToReminder,
  rowToVehicle,
  vehicleToRow,
  type DocumentRow,
  type ExpenseRow,
  type ReminderRow,
  type VehicleRow
} from "@/lib/data/garage-mappers";

/**
 * Kontext für alle user-bezogenen Supabase-Zugriffe. Es wird ausschließlich
 * der Browser-Client mit dem Anon-Key verwendet; Row Level Security stellt
 * serverseitig sicher, dass nur eigene Zeilen sichtbar sind.
 */
export interface RemoteGarageContext {
  client: SupabaseClient;
  userId: string;
}

function fail(action: string, error: PostgrestError): never {
  throw new Error(`${action}: ${error.message}`);
}

export async function fetchGarageData(ctx: RemoteGarageContext): Promise<CarCostData> {
  const [vehiclesRes, expensesRes, remindersRes, documentsRes] = await Promise.all([
    ctx.client
      .from("vehicles")
      .select("*")
      .eq("user_id", ctx.userId)
      .order("created_at", { ascending: true }),
    ctx.client
      .from("expenses")
      .select("*")
      .eq("user_id", ctx.userId)
      .order("date", { ascending: false }),
    ctx.client
      .from("reminders")
      .select("*")
      .eq("user_id", ctx.userId)
      .order("due_date", { ascending: true }),
    ctx.client
      .from("documents")
      .select("*")
      .eq("user_id", ctx.userId)
      .order("uploaded_at", { ascending: false })
  ]);

  if (vehiclesRes.error) fail("Fahrzeuge konnten nicht geladen werden", vehiclesRes.error);
  if (expensesRes.error) fail("Ausgaben konnten nicht geladen werden", expensesRes.error);
  if (remindersRes.error) fail("Termine konnten nicht geladen werden", remindersRes.error);
  if (documentsRes.error) fail("Dokumente konnten nicht geladen werden", documentsRes.error);

  return {
    vehicles: ((vehiclesRes.data ?? []) as VehicleRow[]).map(rowToVehicle),
    expenses: ((expensesRes.data ?? []) as ExpenseRow[]).map(rowToExpense),
    reminders: ((remindersRes.data ?? []) as ReminderRow[]).map(rowToReminder),
    documents: ((documentsRes.data ?? []) as DocumentRow[]).map(rowToDocument)
  };
}

export async function insertVehicleRow(ctx: RemoteGarageContext, vehicle: Vehicle) {
  const { error } = await ctx.client.from("vehicles").insert(vehicleToRow(vehicle, ctx.userId));
  if (error) fail("Fahrzeug konnte nicht gespeichert werden", error);
}

export async function updateVehicleRow(ctx: RemoteGarageContext, vehicle: Vehicle) {
  const { error } = await ctx.client
    .from("vehicles")
    .update(vehicleToRow(vehicle, ctx.userId))
    .eq("id", vehicle.id)
    .eq("user_id", ctx.userId);
  if (error) fail("Fahrzeug konnte nicht aktualisiert werden", error);
}

export async function deleteVehicleRow(ctx: RemoteGarageContext, id: string) {
  const { error } = await ctx.client
    .from("vehicles")
    .delete()
    .eq("id", id)
    .eq("user_id", ctx.userId);
  if (error) fail("Fahrzeug konnte nicht gelöscht werden", error);
}

export async function insertExpenseRow(ctx: RemoteGarageContext, expense: Expense) {
  const { error } = await ctx.client.from("expenses").insert(expenseToRow(expense, ctx.userId));
  if (error) fail("Ausgabe konnte nicht gespeichert werden", error);
}

export async function updateExpenseRow(ctx: RemoteGarageContext, expense: Expense) {
  const { error } = await ctx.client
    .from("expenses")
    .update(expenseToRow(expense, ctx.userId))
    .eq("id", expense.id)
    .eq("user_id", ctx.userId);
  if (error) fail("Ausgabe konnte nicht aktualisiert werden", error);
}

export async function deleteExpenseRow(ctx: RemoteGarageContext, id: string) {
  const { error } = await ctx.client
    .from("expenses")
    .delete()
    .eq("id", id)
    .eq("user_id", ctx.userId);
  if (error) fail("Ausgabe konnte nicht gelöscht werden", error);
}

export async function insertReminderRow(ctx: RemoteGarageContext, reminder: Reminder) {
  const { error } = await ctx.client.from("reminders").insert(reminderToRow(reminder, ctx.userId));
  if (error) fail("Termin konnte nicht gespeichert werden", error);
}

export async function updateReminderRow(ctx: RemoteGarageContext, reminder: Reminder) {
  const { error } = await ctx.client
    .from("reminders")
    .update(reminderToRow(reminder, ctx.userId))
    .eq("id", reminder.id)
    .eq("user_id", ctx.userId);
  if (error) fail("Termin konnte nicht aktualisiert werden", error);
}

export async function deleteReminderRow(ctx: RemoteGarageContext, id: string) {
  const { error } = await ctx.client
    .from("reminders")
    .delete()
    .eq("id", id)
    .eq("user_id", ctx.userId);
  if (error) fail("Termin konnte nicht gelöscht werden", error);
}

export async function insertDocumentRow(ctx: RemoteGarageContext, document: VehicleDocument) {
  const { error } = await ctx.client.from("documents").insert(documentToRow(document, ctx.userId));
  if (error) fail("Dokument konnte nicht gespeichert werden", error);
}

export async function updateDocumentRow(ctx: RemoteGarageContext, document: VehicleDocument) {
  const { error } = await ctx.client
    .from("documents")
    .update(documentToRow(document, ctx.userId))
    .eq("id", document.id)
    .eq("user_id", ctx.userId);
  if (error) fail("Dokument konnte nicht aktualisiert werden", error);
}

export async function deleteDocumentRow(ctx: RemoteGarageContext, id: string) {
  const { error } = await ctx.client
    .from("documents")
    .delete()
    .eq("id", id)
    .eq("user_id", ctx.userId);
  if (error) fail("Dokument konnte nicht gelöscht werden", error);
}

/** Lädt einen kompletten Datensatz hoch (Migration lokaler Daten, Backup-Import). */
export async function pushGarageData(ctx: RemoteGarageContext, data: CarCostData) {
  if (data.vehicles.length > 0) {
    const { error } = await ctx.client
      .from("vehicles")
      .insert(data.vehicles.map((vehicle) => vehicleToRow(vehicle, ctx.userId)));
    if (error) fail("Fahrzeuge konnten nicht übertragen werden", error);
  }

  if (data.expenses.length > 0) {
    const { error } = await ctx.client
      .from("expenses")
      .insert(data.expenses.map((expense) => expenseToRow(expense, ctx.userId)));
    if (error) fail("Ausgaben konnten nicht übertragen werden", error);
  }

  if (data.reminders.length > 0) {
    const { error } = await ctx.client
      .from("reminders")
      .insert(data.reminders.map((reminder) => reminderToRow(reminder, ctx.userId)));
    if (error) fail("Termine konnten nicht übertragen werden", error);
  }

  if (data.documents.length > 0) {
    const { error } = await ctx.client
      .from("documents")
      .insert(data.documents.map((document) => documentToRow(document, ctx.userId)));
    if (error) fail("Dokumente konnten nicht übertragen werden", error);
  }
}

/** Entfernt alle Daten des angemeldeten Users (Kind-Tabellen zuerst). */
export async function clearGarageData(ctx: RemoteGarageContext) {
  for (const table of ["documents", "reminders", "expenses", "vehicles"] as const) {
    const { error } = await ctx.client.from(table).delete().eq("user_id", ctx.userId);
    if (error) fail("Daten konnten nicht gelöscht werden", error);
  }
}

/** Ersetzt den kompletten Datenbestand des Users (Backup-Import). */
export async function replaceGarageData(ctx: RemoteGarageContext, data: CarCostData) {
  await clearGarageData(ctx);
  await pushGarageData(ctx, data);
}
