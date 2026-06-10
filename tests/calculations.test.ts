import { describe, expect, it } from "vitest";
import {
  getCostPerKilometer,
  getMonthlyCosts,
  getReminderStatus,
  getYearlyCosts
} from "@/lib/calculations";
import type { Expense, Reminder, Vehicle } from "@/types";

const vehicle: Vehicle = {
  id: "vehicle-1",
  make: "Audi",
  model: "A5 Sportback",
  year: 2021,
  engine: "2.0 TDI",
  horsepower: 163,
  fuelType: "Diesel",
  initialOdometerKm: 40_000,
  currentOdometerKm: 42_000,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z"
};

const expenses: Expense[] = [
  {
    id: "expense-1",
    vehicleId: vehicle.id,
    category: "fuel",
    amount: 80.25,
    date: "2026-06-02",
    createdAt: "2026-06-02T00:00:00.000Z",
    updatedAt: "2026-06-02T00:00:00.000Z"
  },
  {
    id: "expense-2",
    vehicleId: vehicle.id,
    category: "service",
    amount: 319.75,
    date: "2026-06-18",
    createdAt: "2026-06-18T00:00:00.000Z",
    updatedAt: "2026-06-18T00:00:00.000Z"
  },
  {
    id: "expense-3",
    vehicleId: vehicle.id,
    category: "tax",
    amount: 286,
    date: "2026-02-04",
    createdAt: "2026-02-04T00:00:00.000Z",
    updatedAt: "2026-02-04T00:00:00.000Z"
  },
  {
    id: "expense-4",
    vehicleId: vehicle.id,
    category: "repair",
    amount: 120,
    date: "2025-12-28",
    createdAt: "2025-12-28T00:00:00.000Z",
    updatedAt: "2025-12-28T00:00:00.000Z"
  }
];

function reminder(overrides: Partial<Reminder>): Reminder {
  return {
    id: "reminder-1",
    vehicleId: vehicle.id,
    type: "service",
    title: "Service",
    dueDate: "2026-07-01",
    createdAt: "2026-06-01T00:00:00.000Z",
    updatedAt: "2026-06-01T00:00:00.000Z",
    ...overrides
  };
}

describe("cost calculations", () => {
  it("calculates monthly costs", () => {
    expect(getMonthlyCosts(expenses, 2026, 6)).toBe(400);
  });

  it("calculates yearly costs", () => {
    expect(getYearlyCosts(expenses, 2026)).toBe(686);
  });

  it("calculates cost per kilometer", () => {
    expect(getCostPerKilometer(expenses, [vehicle])).toBe(0.4);
  });
});

describe("reminder status", () => {
  const today = new Date("2026-06-10T12:00:00.000Z");

  it("marks completed reminders as done", () => {
    expect(getReminderStatus(reminder({ completedAt: "2026-06-08" }), today)).toBe("done");
  });

  it("marks future reminders outside the due-soon window as open", () => {
    expect(getReminderStatus(reminder({ dueDate: "2026-08-01" }), today)).toBe("open");
  });

  it("marks reminders due within 30 days as due soon", () => {
    expect(getReminderStatus(reminder({ dueDate: "2026-06-24" }), today)).toBe("dueSoon");
  });

  it("marks past reminders as overdue", () => {
    expect(getReminderStatus(reminder({ dueDate: "2026-06-01" }), today)).toBe("overdue");
  });
});

