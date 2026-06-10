import { z } from "zod";
import { documentTypes } from "@/types";

export const documentSchema = z.object({
  vehicleId: z.string().min(1, "Fahrzeug ist erforderlich."),
  type: z.enum(documentTypes),
  title: z.string().min(1, "Titel ist erforderlich."),
  fileName: z.string().optional(),
  fileSize: z.number().int().min(0).optional(),
  mimeType: z.string().optional(),
  expiresAt: z.string().optional(),
  notes: z.string().optional()
});

export type DocumentFormValues = z.infer<typeof documentSchema>;
