export const expenseCategories = [
  "fuel",
  "insurance",
  "tax",
  "inspection",
  "repair",
  "service",
  "tires",
  "care",
  "parking",
  "financing",
  "other"
] as const;

export type ExpenseCategory = (typeof expenseCategories)[number];

export const expenseCategoryLabels: Record<ExpenseCategory, string> = {
  fuel: "Tanken",
  insurance: "Versicherung",
  tax: "Steuer",
  inspection: "TÜV/HU",
  repair: "Reparatur",
  service: "Service",
  tires: "Reifen",
  care: "Pflege",
  parking: "Parken",
  financing: "Finanzierung",
  other: "Sonstiges"
};

export const reminderTypes = [
  "inspection",
  "service",
  "oilChange",
  "tireChange",
  "insurance",
  "tax"
] as const;

export type ReminderType = (typeof reminderTypes)[number];

export const reminderTypeLabels: Record<ReminderType, string> = {
  inspection: "TÜV/HU",
  service: "Service",
  oilChange: "Ölwechsel",
  tireChange: "Reifenwechsel",
  insurance: "Versicherung",
  tax: "Steuer"
};

export type ReminderStatus = "open" | "dueSoon" | "overdue" | "done";

export type InspectionStatus = "valid" | "dueSoon" | "overdue" | "unknown";

export const inspectionStatusLabels: Record<InspectionStatus, string> = {
  valid: "Gültig",
  dueSoon: "Bald fällig",
  overdue: "Überfällig",
  unknown: "Nicht gepflegt"
};

export const reminderStatusLabels: Record<ReminderStatus, string> = {
  open: "Offen",
  dueSoon: "Bald fällig",
  overdue: "Überfällig",
  done: "Erledigt"
};

export const documentTypes = [
  "registration",
  "insurance",
  "invoice",
  "inspection",
  "service",
  "other"
] as const;

export type DocumentType = (typeof documentTypes)[number];

export const documentTypeLabels: Record<DocumentType, string> = {
  registration: "Zulassung",
  insurance: "Versicherung",
  invoice: "Rechnung",
  inspection: "TÜV/HU",
  service: "Service",
  other: "Sonstiges"
};

export interface Vehicle {
  id: string;
  userId?: string;
  make: string;
  model: string;
  generation?: string;
  bodyStyle?: string;
  year: number;
  color: string;
  horsepower: number;
  fuelType: string;
  licensePlate: string;
  currentOdometerKm: number;
  initialOdometerKm: number;
  lastInspectionDate: string;
  purchaseDate?: string;
  purchasePrice?: number;
  vin?: string;
  insuranceProvider?: string;
  notes?: string;
  imageUrl?: string;
  imageStatus?: "found" | "generated" | "fallback";
  imagePrompt?: string;
  imageNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Expense {
  id: string;
  userId?: string;
  vehicleId: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  odometerKm?: number;
  vendor?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Reminder {
  id: string;
  userId?: string;
  vehicleId: string;
  type: ReminderType;
  title: string;
  dueDate: string;
  dueOdometerKm?: number;
  completedAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface VehicleDocument {
  id: string;
  userId?: string;
  vehicleId: string;
  type: DocumentType;
  title: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  uploadedAt: string;
  expiresAt?: string;
  notes?: string;
}

export interface CarCostData {
  vehicles: Vehicle[];
  expenses: Expense[];
  reminders: Reminder[];
  documents: VehicleDocument[];
}

export interface BackupData extends CarCostData {
  version: 1;
  exportedAt: string;
}
