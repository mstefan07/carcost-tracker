import type { CarCostData } from "@/types";

const now = "2026-06-10T12:00:00.000Z";

export const demoData: CarCostData = {
  vehicles: [
    {
      id: "vehicle_audi_a5_2021",
      make: "Audi",
      model: "A5 Sportback",
      year: 2021,
      engine: "2.0 TDI",
      horsepower: 163,
      fuelType: "Diesel",
      licensePlate: "M A5 210",
      initialOdometerKm: 40120,
      currentOdometerKm: 55200,
      purchaseDate: "2024-03-15",
      color: "Daytonagrau",
      notes: "Demo-Fahrzeug mit realistischen laufenden Kosten.",
      createdAt: now,
      updatedAt: now
    }
  ],
  expenses: [
    {
      id: "expense_fuel_2026_06",
      vehicleId: "vehicle_audi_a5_2021",
      category: "fuel",
      amount: 96.42,
      date: "2026-06-02",
      odometerKm: 55120,
      vendor: "Aral",
      notes: "Diesel vollgetankt",
      createdAt: now,
      updatedAt: now
    },
    {
      id: "expense_insurance_2026",
      vehicleId: "vehicle_audi_a5_2021",
      category: "insurance",
      amount: 742.8,
      date: "2026-01-15",
      vendor: "Kfz-Versicherung",
      notes: "Jahresbeitrag",
      createdAt: now,
      updatedAt: now
    },
    {
      id: "expense_tax_2026",
      vehicleId: "vehicle_audi_a5_2021",
      category: "tax",
      amount: 286,
      date: "2026-02-04",
      vendor: "Hauptzollamt",
      createdAt: now,
      updatedAt: now
    },
    {
      id: "expense_inspection_2026",
      vehicleId: "vehicle_audi_a5_2021",
      category: "inspection",
      amount: 148.5,
      date: "2026-03-11",
      odometerKm: 51780,
      vendor: "TÜV Süd",
      notes: "HU/AU bestanden",
      createdAt: now,
      updatedAt: now
    },
    {
      id: "expense_service_2026",
      vehicleId: "vehicle_audi_a5_2021",
      category: "service",
      amount: 389.9,
      date: "2026-04-18",
      odometerKm: 53240,
      vendor: "Audi Service",
      notes: "Inspektion inkl. Filter",
      createdAt: now,
      updatedAt: now
    },
    {
      id: "expense_tires_2026",
      vehicleId: "vehicle_audi_a5_2021",
      category: "tires",
      amount: 619.7,
      date: "2026-04-28",
      odometerKm: 53610,
      vendor: "Reifenservice",
      notes: "Sommerreifen",
      createdAt: now,
      updatedAt: now
    },
    {
      id: "expense_repair_2026",
      vehicleId: "vehicle_audi_a5_2021",
      category: "repair",
      amount: 214.3,
      date: "2026-05-22",
      odometerKm: 54790,
      vendor: "Freie Werkstatt",
      notes: "Bremsbeläge prüfen und Kleinteile",
      createdAt: now,
      updatedAt: now
    }
  ],
  reminders: [
    {
      id: "reminder_inspection_2026",
      vehicleId: "vehicle_audi_a5_2021",
      type: "inspection",
      title: "TÜV/HU erneuern",
      dueDate: "2026-09-15",
      notes: "Termin rechtzeitig buchen.",
      createdAt: now,
      updatedAt: now
    },
    {
      id: "reminder_service_2026",
      vehicleId: "vehicle_audi_a5_2021",
      type: "service",
      title: "Jahresservice",
      dueDate: "2026-07-05",
      dueOdometerKm: 57000,
      notes: "Öl und Filter prüfen.",
      createdAt: now,
      updatedAt: now
    },
    {
      id: "reminder_oil_2026",
      vehicleId: "vehicle_audi_a5_2021",
      type: "oilChange",
      title: "Ölwechsel",
      dueDate: "2026-06-24",
      dueOdometerKm: 56000,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "reminder_tires_2026",
      vehicleId: "vehicle_audi_a5_2021",
      type: "tireChange",
      title: "Winterreifen vorbereiten",
      dueDate: "2026-10-20",
      createdAt: now,
      updatedAt: now
    },
    {
      id: "reminder_tax_2027",
      vehicleId: "vehicle_audi_a5_2021",
      type: "tax",
      title: "Kfz-Steuer prüfen",
      dueDate: "2027-02-04",
      createdAt: now,
      updatedAt: now
    }
  ],
  documents: [
    {
      id: "document_registration_a5",
      vehicleId: "vehicle_audi_a5_2021",
      type: "registration",
      title: "Zulassungsbescheinigung Teil I",
      fileName: "audi-a5-zulassung.pdf",
      fileSize: 184320,
      mimeType: "application/pdf",
      uploadedAt: now,
      notes: "Demo-Metadaten, Datei wird lokal nicht hochgeladen."
    }
  ]
};

