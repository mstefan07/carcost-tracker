import { z } from "zod";
import { reminderTypes } from "@/types";

export const reminderSchema = z.object({
  vehicleId: z.string().min(1, "Fahrzeug ist erforderlich."),
  type: z.enum(reminderTypes),
  title: z.string().min(1, "Titel ist erforderlich."),
  dueDate: z.string().min(1, "Fälligkeitsdatum ist erforderlich."),
  dueOdometerKm: z.number().int().min(0).optional(),
  completedAt: z.string().optional(),
  notes: z.string().optional()
});

export type ReminderFormValues = z.infer<typeof reminderSchema>;
