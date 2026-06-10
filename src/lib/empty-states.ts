import type { CarCostData } from "@/types";

export const garageEmptyState = {
  title: "Deine Garage ist noch leer",
  description:
    "Füge dein erstes Fahrzeug hinzu. Danach erscheinen Kosten, TÜV/HU-Status und Bildprompt automatisch.",
  cta: "Fahrzeug hinzufügen"
};

export function isGarageEmpty(data: Pick<CarCostData, "vehicles">) {
  return data.vehicles.length === 0;
}

