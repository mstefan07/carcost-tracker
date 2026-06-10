import { z } from "zod";

export const vehicleSchema = z
  .object({
    make: z.string().min(1, "Hersteller ist erforderlich."),
    model: z.string().min(1, "Modell ist erforderlich."),
    generation: z.string().optional(),
    bodyStyle: z.string().optional(),
    year: z.number().int().min(1950).max(2100),
    color: z.string().min(1, "Farbe ist erforderlich."),
    horsepower: z.number().int().min(1),
    fuelType: z.string().min(1, "Kraftstoff ist erforderlich."),
    licensePlate: z.string().min(1, "Kennzeichen ist erforderlich."),
    currentOdometerKm: z.number().int().min(0),
    lastInspectionDate: z.string().min(1, "Letzter TÜV/HU-Termin ist erforderlich."),
    purchaseDate: z.string().optional(),
    purchasePrice: z.number().min(0).optional(),
    vin: z.string().optional(),
    insuranceProvider: z.string().optional(),
    notes: z.string().optional()
  });

export type VehicleFormValues = z.infer<typeof vehicleSchema>;
