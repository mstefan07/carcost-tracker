import type { Vehicle } from "@/types";

export interface VehicleImagePromptInput {
  make: string;
  model: string;
  year?: number;
  color?: string;
  bodyStyle?: string;
  generation?: string;
}

export interface VehicleImageResult {
  status: "found" | "generated" | "fallback";
  url?: string;
  alt: string;
  prompt: string;
  outputPath: string;
  note?: string;
}

export type HeroVisualContext = "login" | "garageEmpty" | "dashboard" | "vehicleDetail";

export const VEHICLE_IMAGE_FALLBACK_NOTE = "Bild konnte nicht eindeutig gefunden werden";
export const GENERATED_VEHICLE_OUTPUT_DIR = "/generated/vehicles";

export function generateVehicleImagePrompt(vehicle: VehicleImagePromptInput) {
  const year = vehicle.year ? `${vehicle.year} ` : "";
  const bodyStyle = vehicle.bodyStyle ? ` ${vehicle.bodyStyle}` : "";
  const generation = vehicle.generation ? `, generation ${vehicle.generation}` : "";
  const color = vehicle.color ? ` in ${vehicle.color}` : "";

  return [
    `Create a realistic dynamic road image of a ${year}${vehicle.make} ${vehicle.model}${bodyStyle}${generation}${color}.`,
    "Sporty luxury automotive photography, three-quarter front view, premium dusk road lighting, clean reflections, transparent PNG/WebP-ready vehicle cutout, natural contact shadow.",
    "Accurate production-car proportions, no fantasy bodywork, no fake badges, no distorted logos, no decals, no watermark, no text."
  ].join(" ");
}

export function getVehicleImage(vehicle: VehicleImagePromptInput & Partial<Vehicle>): VehicleImageResult {
  const prompt = vehicle.imagePrompt ?? generateVehicleImagePrompt(vehicle);
  const outputPath = `${GENERATED_VEHICLE_OUTPUT_DIR}/${slugifyVehicle(vehicle)}.webp`;

  if (vehicle.imageUrl) {
    return {
      status: vehicle.imageStatus ?? "generated",
      url: vehicle.imageUrl,
      alt: `${vehicle.make} ${vehicle.model}`,
      prompt,
      outputPath
    };
  }

  return {
    ...getFallbackVehicleVisual(vehicle),
    prompt,
    outputPath
  };
}

export function getFallbackVehicleVisual(vehicle?: Partial<VehicleImagePromptInput>): VehicleImageResult {
  const label = [vehicle?.make, vehicle?.model].filter(Boolean).join(" ") || "Fahrzeug";

  return {
    status: "fallback",
    alt: `${label} Platzhalter`,
    prompt: generateVehicleImagePrompt({
      make: vehicle?.make ?? "Generic",
      model: vehicle?.model ?? "premium vehicle",
      year: vehicle?.year,
      color: vehicle?.color,
      bodyStyle: vehicle?.bodyStyle
    }),
    outputPath: `${GENERATED_VEHICLE_OUTPUT_DIR}/pending-vehicle.webp`,
    note: VEHICLE_IMAGE_FALLBACK_NOTE
  };
}

export function getHeroVisualPrompt(context: HeroVisualContext) {
  const prompts: Record<HeroVisualContext, string> = {
    login:
      "Create a premium dark automotive finance app hero visual: dynamic luxury car on a wet city road at dusk, teal reflections, cinematic lighting, no text, no watermark, sophisticated and realistic.",
    garageEmpty:
      "Create a clean premium garage empty-state visual: dramatic road horizon, subtle vehicle silhouette, dark teal and graphite palette, high-end automotive lighting, no brand logos, no text.",
    dashboard:
      "Create a premium dashboard header visual for a car cost tracker: sporty luxury car motion blur on an urban night road, teal highlights, clean negative space, realistic, no text.",
    vehicleDetail:
      "Create a premium vehicle detail header visual: realistic car three-quarter front angle on a dark road, polished reflections, cinematic teal rim light, transparent-friendly composition, no text."
  };

  return prompts[context];
}

function slugifyVehicle(vehicle: Partial<VehicleImagePromptInput>) {
  const slug = [vehicle.year, vehicle.make, vehicle.model, vehicle.color]
    .filter(Boolean)
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  return slug || "pending-vehicle";
}

