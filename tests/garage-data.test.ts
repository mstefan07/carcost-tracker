import { describe, expect, it } from "vitest";
import {
  expenseToRow,
  rowToExpense,
  rowToVehicle,
  vehicleToRow,
  type VehicleRow
} from "@/lib/data/garage-mappers";
import { hasGarageData, isUuid, remapDataIds } from "@/lib/data/garage-migration";
import type { CarCostData, Expense, Vehicle } from "@/types";

const USER_ID = "11111111-2222-4333-8444-555555555555";

const baseVehicle: Vehicle = {
  id: "8f3c5a1e-9b2d-4c6f-8a7b-1d2e3f4a5b6c",
  make: "BMW",
  model: "3er Touring",
  generation: "G21",
  bodyStyle: "Touring",
  year: 2024,
  color: "Brooklyn Grau",
  horsepower: 292,
  fuelType: "Benzin",
  licensePlate: "M CT 2026",
  currentOdometerKm: 24500,
  initialOdometerKm: 12000,
  lastInspectionDate: "2025-04-15",
  purchaseDate: "2024-03-01",
  purchasePrice: 52000,
  vin: "",
  insuranceProvider: "HUK",
  notes: undefined,
  imagePrompt: "prompt",
  imageStatus: "fallback",
  imageNote: "Bild konnte nicht eindeutig gefunden werden",
  createdAt: "2024-03-01T10:00:00.000Z",
  updatedAt: "2024-03-01T10:00:00.000Z"
};

describe("garage mappers", () => {
  it("maps vehicles to snake_case rows with user scope", () => {
    const row = vehicleToRow(baseVehicle, USER_ID);

    expect(row.user_id).toBe(USER_ID);
    expect(row.body_style).toBe("Touring");
    expect(row.current_odometer_km).toBe(24500);
    expect(row.initial_odometer_km).toBe(12000);
    expect(row.last_inspection_date).toBe("2025-04-15");
    // Leere optionale Strings dürfen nicht als "" in der DB landen.
    expect(row.vin).toBeNull();
    expect(row.notes).toBeNull();
  });

  it("round-trips a vehicle through row mapping", () => {
    const restored = rowToVehicle(vehicleToRow(baseVehicle, USER_ID) as VehicleRow);

    expect(restored).toMatchObject({
      id: baseVehicle.id,
      userId: USER_ID,
      make: "BMW",
      model: "3er Touring",
      bodyStyle: "Touring",
      purchasePrice: 52000,
      imageStatus: "fallback"
    });
    expect(restored.vin).toBeUndefined();
  });

  it("normalizes numeric strings from Postgres for expenses", () => {
    const expense: Expense = {
      id: "7a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d",
      vehicleId: baseVehicle.id,
      category: "fuel",
      amount: 89.9,
      date: "2026-06-01",
      odometerKm: 25000,
      vendor: "Aral",
      notes: "",
      createdAt: "2026-06-01T08:00:00.000Z",
      updatedAt: "2026-06-01T08:00:00.000Z"
    };

    const row = expenseToRow(expense, USER_ID);
    const restored = rowToExpense({ ...row, amount: "89.90" });

    expect(restored.amount).toBe(89.9);
    expect(restored.notes).toBeUndefined();
    expect(restored.vehicleId).toBe(baseVehicle.id);
  });
});

describe("garage migration", () => {
  it("detects uuids", () => {
    expect(isUuid(baseVehicle.id)).toBe(true);
    expect(isUuid("vehicle_8f3c5a1e-9b2d-4c6f-8a7b-1d2e3f4a5b6c")).toBe(false);
  });

  it("remaps legacy prefixed ids and keeps references intact", () => {
    const data: CarCostData = {
      vehicles: [{ ...baseVehicle, id: "vehicle_legacy-1" }],
      expenses: [
        {
          id: "expense_legacy-1",
          vehicleId: "vehicle_legacy-1",
          category: "fuel",
          amount: 50,
          date: "2026-01-01",
          createdAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-01T00:00:00.000Z"
        }
      ],
      reminders: [
        {
          id: "reminder_legacy-1",
          vehicleId: "vehicle_legacy-1",
          type: "inspection",
          title: "HU fällig",
          dueDate: "2027-04-15",
          createdAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-01T00:00:00.000Z"
        }
      ],
      documents: [
        {
          id: "document_legacy-1",
          vehicleId: "vehicle_legacy-1",
          type: "invoice",
          title: "Werkstattrechnung",
          uploadedAt: "2026-01-01T00:00:00.000Z"
        }
      ]
    };

    const remapped = remapDataIds(data);
    const vehicleId = remapped.vehicles[0].id;

    expect(isUuid(vehicleId)).toBe(true);
    expect(isUuid(remapped.expenses[0].id)).toBe(true);
    expect(remapped.expenses[0].vehicleId).toBe(vehicleId);
    expect(remapped.reminders[0].vehicleId).toBe(vehicleId);
    expect(remapped.documents[0].vehicleId).toBe(vehicleId);
  });

  it("keeps existing uuids and drops orphaned children", () => {
    const data: CarCostData = {
      vehicles: [baseVehicle],
      expenses: [
        {
          id: "9b8c7d6e-5f4a-4b3c-8d2e-1f0a9b8c7d6e",
          vehicleId: baseVehicle.id,
          category: "service",
          amount: 200,
          date: "2026-02-01",
          createdAt: "2026-02-01T00:00:00.000Z",
          updatedAt: "2026-02-01T00:00:00.000Z"
        },
        {
          id: "expense_orphan",
          vehicleId: "vehicle_deleted",
          category: "fuel",
          amount: 30,
          date: "2026-02-02",
          createdAt: "2026-02-02T00:00:00.000Z",
          updatedAt: "2026-02-02T00:00:00.000Z"
        }
      ],
      reminders: [],
      documents: []
    };

    const remapped = remapDataIds(data);

    expect(remapped.vehicles[0].id).toBe(baseVehicle.id);
    expect(remapped.expenses).toHaveLength(1);
    expect(remapped.expenses[0].id).toBe("9b8c7d6e-5f4a-4b3c-8d2e-1f0a9b8c7d6e");
  });

  it("detects whether garage data exists", () => {
    expect(hasGarageData({ vehicles: [], expenses: [], reminders: [], documents: [] })).toBe(false);
    expect(
      hasGarageData({ vehicles: [baseVehicle], expenses: [], reminders: [], documents: [] })
    ).toBe(true);
  });
});
