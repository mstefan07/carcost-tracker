import type {
  DocumentType,
  Expense,
  ExpenseCategory,
  Reminder,
  ReminderType,
  Vehicle,
  VehicleDocument
} from "@/types";

export interface VehicleRow {
  id: string;
  user_id: string;
  make: string;
  model: string;
  generation: string | null;
  body_style: string | null;
  year: number;
  color: string;
  fuel_type: string;
  horsepower: number;
  current_odometer_km: number;
  initial_odometer_km: number;
  license_plate: string;
  last_inspection_date: string;
  purchase_date: string | null;
  purchase_price: number | string | null;
  vin: string | null;
  insurance_provider: string | null;
  notes: string | null;
  image_url: string | null;
  image_status: Vehicle["imageStatus"] | null;
  image_prompt: string | null;
  image_note: string | null;
  created_at: string;
  updated_at: string;
}

export interface ExpenseRow {
  id: string;
  user_id: string;
  vehicle_id: string;
  category: string;
  amount: number | string;
  date: string;
  odometer_km: number | null;
  vendor: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReminderRow {
  id: string;
  user_id: string;
  vehicle_id: string;
  type: string;
  title: string;
  due_date: string;
  due_odometer_km: number | null;
  completed_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface DocumentRow {
  id: string;
  user_id: string;
  vehicle_id: string;
  type: string;
  title: string;
  file_name: string | null;
  file_size: number | null;
  mime_type: string | null;
  uploaded_at: string;
  expires_at: string | null;
  notes: string | null;
}

function emptyToNull(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function nullToUndefined<T>(value: T | null): T | undefined {
  return value === null ? undefined : value;
}

function toOptionalNumber(value: number | string | null): number | undefined {
  return value === null ? undefined : Number(value);
}

export function vehicleToRow(vehicle: Vehicle, userId: string): VehicleRow {
  return {
    id: vehicle.id,
    user_id: userId,
    make: vehicle.make,
    model: vehicle.model,
    generation: emptyToNull(vehicle.generation),
    body_style: emptyToNull(vehicle.bodyStyle),
    year: vehicle.year,
    color: vehicle.color,
    fuel_type: vehicle.fuelType,
    horsepower: vehicle.horsepower,
    current_odometer_km: vehicle.currentOdometerKm,
    initial_odometer_km: vehicle.initialOdometerKm,
    license_plate: vehicle.licensePlate,
    last_inspection_date: vehicle.lastInspectionDate,
    purchase_date: emptyToNull(vehicle.purchaseDate),
    purchase_price: vehicle.purchasePrice ?? null,
    vin: emptyToNull(vehicle.vin),
    insurance_provider: emptyToNull(vehicle.insuranceProvider),
    notes: emptyToNull(vehicle.notes),
    image_url: emptyToNull(vehicle.imageUrl),
    image_status: vehicle.imageStatus ?? null,
    image_prompt: emptyToNull(vehicle.imagePrompt),
    image_note: emptyToNull(vehicle.imageNote),
    created_at: vehicle.createdAt,
    updated_at: vehicle.updatedAt
  };
}

export function rowToVehicle(row: VehicleRow): Vehicle {
  return {
    id: row.id,
    userId: row.user_id,
    make: row.make,
    model: row.model,
    generation: nullToUndefined(row.generation),
    bodyStyle: nullToUndefined(row.body_style),
    year: row.year,
    color: row.color,
    fuelType: row.fuel_type,
    horsepower: row.horsepower,
    currentOdometerKm: row.current_odometer_km,
    initialOdometerKm: row.initial_odometer_km,
    licensePlate: row.license_plate,
    lastInspectionDate: row.last_inspection_date,
    purchaseDate: nullToUndefined(row.purchase_date),
    purchasePrice: toOptionalNumber(row.purchase_price),
    vin: nullToUndefined(row.vin),
    insuranceProvider: nullToUndefined(row.insurance_provider),
    notes: nullToUndefined(row.notes),
    imageUrl: nullToUndefined(row.image_url),
    imageStatus: nullToUndefined(row.image_status),
    imagePrompt: nullToUndefined(row.image_prompt),
    imageNote: nullToUndefined(row.image_note),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function expenseToRow(expense: Expense, userId: string): ExpenseRow {
  return {
    id: expense.id,
    user_id: userId,
    vehicle_id: expense.vehicleId,
    category: expense.category,
    amount: expense.amount,
    date: expense.date,
    odometer_km: expense.odometerKm ?? null,
    vendor: emptyToNull(expense.vendor),
    notes: emptyToNull(expense.notes),
    created_at: expense.createdAt,
    updated_at: expense.updatedAt
  };
}

export function rowToExpense(row: ExpenseRow): Expense {
  return {
    id: row.id,
    userId: row.user_id,
    vehicleId: row.vehicle_id,
    category: row.category as ExpenseCategory,
    amount: Number(row.amount),
    date: row.date,
    odometerKm: nullToUndefined(row.odometer_km),
    vendor: nullToUndefined(row.vendor),
    notes: nullToUndefined(row.notes),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function reminderToRow(reminder: Reminder, userId: string): ReminderRow {
  return {
    id: reminder.id,
    user_id: userId,
    vehicle_id: reminder.vehicleId,
    type: reminder.type,
    title: reminder.title,
    due_date: reminder.dueDate,
    due_odometer_km: reminder.dueOdometerKm ?? null,
    completed_at: emptyToNull(reminder.completedAt),
    notes: emptyToNull(reminder.notes),
    created_at: reminder.createdAt,
    updated_at: reminder.updatedAt
  };
}

export function rowToReminder(row: ReminderRow): Reminder {
  return {
    id: row.id,
    userId: row.user_id,
    vehicleId: row.vehicle_id,
    type: row.type as ReminderType,
    title: row.title,
    dueDate: row.due_date,
    dueOdometerKm: nullToUndefined(row.due_odometer_km),
    completedAt: nullToUndefined(row.completed_at),
    notes: nullToUndefined(row.notes),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function documentToRow(document: VehicleDocument, userId: string): DocumentRow {
  return {
    id: document.id,
    user_id: userId,
    vehicle_id: document.vehicleId,
    type: document.type,
    title: document.title,
    file_name: emptyToNull(document.fileName),
    file_size: document.fileSize ?? null,
    mime_type: emptyToNull(document.mimeType),
    uploaded_at: document.uploadedAt,
    expires_at: emptyToNull(document.expiresAt),
    notes: emptyToNull(document.notes)
  };
}

export function rowToDocument(row: DocumentRow): VehicleDocument {
  return {
    id: row.id,
    userId: row.user_id,
    vehicleId: row.vehicle_id,
    type: row.type as DocumentType,
    title: row.title,
    fileName: nullToUndefined(row.file_name),
    fileSize: nullToUndefined(row.file_size),
    mimeType: nullToUndefined(row.mime_type),
    uploadedAt: row.uploaded_at,
    expiresAt: nullToUndefined(row.expires_at),
    notes: nullToUndefined(row.notes)
  };
}
