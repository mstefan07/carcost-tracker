import { z } from "zod";

export const vehicleSchema = z
  .object({
    make: z.string().min(1, "Hersteller ist erforderlich."),
    model: z.string().min(1, "Modell ist erforderlich."),
    year: z.number().int().min(1950).max(2100),
    engine: z.string().min(1, "Motor ist erforderlich."),
    horsepower: z.number().int().min(1),
    fuelType: z.string().min(1, "Kraftstoff ist erforderlich."),
    licensePlate: z.string().optional(),
    vin: z.string().optional(),
    initialOdometerKm: z.number().int().min(0),
    currentOdometerKm: z.number().int().min(0),
    purchaseDate: z.string().optional(),
    color: z.string().optional(),
    notes: z.string().optional()
  })
  .refine((value) => value.currentOdometerKm >= value.initialOdometerKm, {
    message: "Der aktuelle Kilometerstand darf nicht kleiner als der Startwert sein.",
    path: ["currentOdometerKm"]
  });

export type VehicleFormValues = z.infer<typeof vehicleSchema>;
