import { describe, expect, it } from "vitest";
import { createExpensesCsv, createJsonBackup, parseJsonBackup } from "@/lib/export";
import type { CarCostData } from "@/types";

const data: CarCostData = {
  vehicles: [
    {
      id: "vehicle-1",
      make: "BMW",
      model: "3er Touring",
      generation: "G21",
      bodyStyle: "Touring",
      year: 2024,
      color: "Brooklyn Grau",
      horsepower: 190,
      fuelType: "Diesel",
      licensePlate: "M CT 2026",
      initialOdometerKm: 40_000,
      currentOdometerKm: 42_000,
      lastInspectionDate: "2025-06-10",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z"
    }
  ],
  expenses: [
    {
      id: "expense-1",
      vehicleId: "vehicle-1",
      category: "fuel",
      amount: 88.7,
      date: "2026-06-07",
      vendor: "Shell",
      notes: "Diesel, voll",
      createdAt: "2026-06-07T00:00:00.000Z",
      updatedAt: "2026-06-07T00:00:00.000Z"
    }
  ],
  reminders: [
    {
      id: "reminder-1",
      vehicleId: "vehicle-1",
      type: "inspection",
      title: "TÜV/HU",
      dueDate: "2026-09-01",
      createdAt: "2026-06-01T00:00:00.000Z",
      updatedAt: "2026-06-01T00:00:00.000Z"
    }
  ],
  documents: [
    {
      id: "document-1",
      vehicleId: "vehicle-1",
      type: "invoice",
      title: "Tankbeleg",
      uploadedAt: "2026-06-07T00:00:00.000Z"
    }
  ]
};

describe("CSV export", () => {
  it("exports expenses with labels and escaped values", () => {
    const csv = createExpensesCsv(data.expenses, data.vehicles);

    expect(csv).toContain("Fahrzeug,Datum,Kategorie");
    expect(csv).toContain("BMW 3er Touring");
    expect(csv).toContain("Tanken");
    expect(csv).toContain('"Diesel, voll"');
  });
});

describe("JSON backup", () => {
  it("creates and parses a complete backup", () => {
    const backup = createJsonBackup(data, new Date("2026-06-10T12:00:00.000Z"));
    const parsed = parseJsonBackup(backup);

    expect(parsed.version).toBe(1);
    expect(parsed.exportedAt).toBe("2026-06-10T12:00:00.000Z");
    expect(parsed.vehicles).toHaveLength(1);
    expect(parsed.expenses[0].category).toBe("fuel");
    expect(parsed.reminders[0].type).toBe("inspection");
    expect(parsed.documents[0].title).toBe("Tankbeleg");
  });

  it("rejects invalid backup payloads", () => {
    expect(() => parseJsonBackup(JSON.stringify({ version: 1 }))).toThrow(
      "Ungültiges Backup-Format."
    );
  });
});
