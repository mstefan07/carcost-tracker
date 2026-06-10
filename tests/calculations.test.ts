import { describe, expect, it } from "vitest";
import { getCostPerKilometer, getMonthlyCosts, getYearlyCosts } from "@/lib/calculations";
import { calculateNextInspectionDate, getInspectionStatus } from "@/lib/inspection";
import type { Expense, Vehicle } from "@/types";

const vehicle: Vehicle = {
  id: "vehicle-1",
  make: "Audi",
  model: "A5 Sportback",
  generation: "F5",
  bodyStyle: "Sportback",
  year: 2021,
  color: "Daytonagrau",
  horsepower: 163,
  fuelType: "Diesel",
  licensePlate: "M CT 2026",
  initialOdometerKm: 40_000,
  currentOdometerKm: 42_000,
  lastInspectionDate: "2025-06-10",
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

describe("German TÜV/HU calculation", () => {
  it("calculates the next inspection date after 24 months", () => {
    expect(calculateNextInspectionDate("2025-06-10")).toBe("2027-06-10");
  });

  it("marks inspection as valid when it is more than 60 days away", () => {
    expect(getInspectionStatus("2025-06-10", new Date("2027-03-01T12:00:00.000Z"))).toBe(
      "valid"
    );
  });

  it("marks inspection as due soon within 60 days", () => {
    expect(getInspectionStatus("2025-06-10", new Date("2027-05-01T12:00:00.000Z"))).toBe(
      "dueSoon"
    );
  });

  it("marks inspection as overdue after the next inspection date", () => {
    expect(getInspectionStatus("2025-06-10", new Date("2027-06-11T12:00:00.000Z"))).toBe(
      "overdue"
    );
  });
});

