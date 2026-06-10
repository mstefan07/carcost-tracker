import type { InspectionStatus } from "@/types";

export const INSPECTION_INTERVAL_MONTHS = 24;
export const INSPECTION_WARNING_DAYS = 60;

export function calculateNextInspectionDate(
  lastInspectionDate?: string,
  intervalMonths = INSPECTION_INTERVAL_MONTHS
) {
  if (!lastInspectionDate) {
    return undefined;
  }

  const date = parseLocalDate(lastInspectionDate);
  const day = date.getDate();
  date.setMonth(date.getMonth() + intervalMonths);

  if (date.getDate() !== day) {
    date.setDate(0);
  }

  return toIsoDate(date);
}

export function getInspectionStatus(
  lastInspectionDate?: string,
  today = new Date(),
  warningDays = INSPECTION_WARNING_DAYS
): InspectionStatus {
  const nextInspectionDate = calculateNextInspectionDate(lastInspectionDate);

  if (!nextInspectionDate) {
    return "unknown";
  }

  const startOfToday = new Date(today);
  startOfToday.setHours(0, 0, 0, 0);

  const next = parseLocalDate(nextInspectionDate);
  next.setHours(0, 0, 0, 0);

  const daysUntilDue = Math.ceil((next.getTime() - startOfToday.getTime()) / 86_400_000);

  if (daysUntilDue < 0) {
    return "overdue";
  }

  if (daysUntilDue <= warningDays) {
    return "dueSoon";
  }

  return "valid";
}

export function getInspectionInfo(lastInspectionDate?: string, today = new Date()) {
  const nextInspectionDate = calculateNextInspectionDate(lastInspectionDate);

  return {
    lastInspectionDate,
    nextInspectionDate,
    status: getInspectionStatus(lastInspectionDate, today)
  };
}

function parseLocalDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function toIsoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

