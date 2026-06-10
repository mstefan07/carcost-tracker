import type { Expense, ExpenseCategory, Reminder, ReminderStatus, Vehicle } from "@/types";

function parseDate(value: string) {
  return new Date(`${value}T00:00:00`);
}

function isSameMonth(value: string, year: number, month: number) {
  const date = parseDate(value);
  return date.getFullYear() === year && date.getMonth() + 1 === month;
}

function isSameYear(value: string, year: number) {
  return parseDate(value).getFullYear() === year;
}

export function sumExpenses(expenses: Expense[]) {
  return roundMoney(expenses.reduce((total, expense) => total + expense.amount, 0));
}

export function getMonthlyCosts(
  expenses: Expense[],
  year: number,
  month: number,
  vehicleId?: string
) {
  return sumExpenses(
    expenses.filter(
      (expense) =>
        isSameMonth(expense.date, year, month) && (!vehicleId || expense.vehicleId === vehicleId)
    )
  );
}

export const getMonthlyCost = getMonthlyCosts;

export function getYearlyCosts(expenses: Expense[], year: number, vehicleId?: string) {
  return sumExpenses(
    expenses.filter(
      (expense) => isSameYear(expense.date, year) && (!vehicleId || expense.vehicleId === vehicleId)
    )
  );
}

export const getYearlyCost = getYearlyCosts;

export function getCostsByVehicle(expenses: Expense[], vehicles: Vehicle[]) {
  return vehicles
    .map((vehicle) => ({
      vehicle,
      total: sumExpenses(expenses.filter((expense) => expense.vehicleId === vehicle.id))
    }))
    .sort((a, b) => b.total - a.total);
}

export function getCostsByCategory(expenses: Expense[]) {
  const result = new Map<ExpenseCategory, number>();

  for (const expense of expenses) {
    result.set(expense.category, roundMoney((result.get(expense.category) ?? 0) + expense.amount));
  }

  return Array.from(result.entries())
    .map(([category, total]) => ({ category, total: roundMoney(total) }))
    .sort((a, b) => b.total - a.total);
}

export function getCostPerKilometer(expenses: Expense[], vehicles: Vehicle[], vehicleId?: string) {
  const scopedVehicles = vehicleId
    ? vehicles.filter((vehicle) => vehicle.id === vehicleId)
    : vehicles;
  const scopedVehicleIds = new Set(scopedVehicles.map((vehicle) => vehicle.id));
  const scopedExpenses = expenses.filter((expense) => scopedVehicleIds.has(expense.vehicleId));
  const drivenKilometers = scopedVehicles.reduce((total, vehicle) => {
    return total + Math.max(0, vehicle.currentOdometerKm - vehicle.initialOdometerKm);
  }, 0);

  if (drivenKilometers === 0) {
    return 0;
  }

  return roundMoney(sumExpenses(scopedExpenses) / drivenKilometers);
}

export function getVehicleCostPerKilometer(expenses: Expense[], vehicle: Vehicle) {
  const drivenKilometers = Math.max(0, vehicle.currentOdometerKm - vehicle.initialOdometerKm);

  if (drivenKilometers === 0) {
    return 0;
  }

  return roundMoney(
    sumExpenses(expenses.filter((expense) => expense.vehicleId === vehicle.id)) / drivenKilometers
  );
}

export function getReminderStatus(
  reminder: Pick<Reminder, "dueDate" | "completedAt">,
  today: Date = new Date(),
  dueSoonDays = 30
): ReminderStatus {
  if (reminder.completedAt) {
    return "done";
  }

  const startOfToday = new Date(today);
  startOfToday.setHours(0, 0, 0, 0);

  const dueDate = parseDate(reminder.dueDate);
  const differenceMs = dueDate.getTime() - startOfToday.getTime();
  const differenceDays = Math.ceil(differenceMs / 86_400_000);

  if (differenceDays < 0) {
    return "overdue";
  }

  if (differenceDays <= dueSoonDays) {
    return "dueSoon";
  }

  return "open";
}

export function getUpcomingReminders(reminders: Reminder[], today: Date = new Date()) {
  return reminders
    .filter((reminder) => getReminderStatus(reminder, today) !== "done")
    .sort((a, b) => parseDate(a.dueDate).getTime() - parseDate(b.dueDate).getTime());
}

export function getNextReminders(reminders: Reminder[], limit = 5, today: Date = new Date()) {
  return getUpcomingReminders(reminders, today).slice(0, limit);
}

export function getRecentExpenses(expenses: Expense[], limit = 5) {
  return [...expenses]
    .sort((a, b) => parseDate(b.date).getTime() - parseDate(a.date).getTime())
    .slice(0, limit);
}

export const getLatestExpenses = getRecentExpenses;

export function getMonthlySeries(expenses: Expense[], year: number) {
  return Array.from({ length: 12 }, (_, index) => ({
    month: index + 1,
    total: getMonthlyCosts(expenses, year, index + 1)
  }));
}

export function filterExpensesByCategory(expenses: Expense[], category: ExpenseCategory | "Alle") {
  if (category === "Alle") {
    return expenses;
  }

  return expenses.filter((expense) => expense.category === category);
}

function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
