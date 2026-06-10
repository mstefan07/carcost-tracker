import { z } from "zod";
import { expenseCategories } from "@/types";

export const expenseSchema = z.object({
  vehicleId: z.string().min(1, "Fahrzeug ist erforderlich."),
  category: z.enum(expenseCategories),
  amount: z.number().positive("Der Betrag muss größer als 0 sein."),
  date: z.string().min(1, "Datum ist erforderlich."),
  odometerKm: z.number().int().min(0).optional(),
  vendor: z.string().optional(),
  notes: z.string().optional()
});

export type ExpenseFormValues = z.infer<typeof expenseSchema>;
