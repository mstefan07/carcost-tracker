import { afterEach, describe, expect, it, vi } from "vitest";
import { garageEmptyState, isGarageEmpty } from "@/lib/empty-states";
import { getSupabaseEnvStatus } from "@/lib/supabase";
import {
  generateVehicleImagePrompt,
  getFallbackVehicleVisual,
  getHeroVisualPrompt,
  getVehicleImage,
  VEHICLE_IMAGE_FALLBACK_NOTE
} from "@/lib/vehicle-image-service";

const originalEnv = { ...process.env };

afterEach(() => {
  vi.unstubAllEnvs();
  process.env = { ...originalEnv };
});

describe("garage empty state", () => {
  it("detects empty garages without demo data", () => {
    expect(isGarageEmpty({ vehicles: [] })).toBe(true);
    expect(garageEmptyState.cta).toBe("Fahrzeug hinzufügen");
  });
});

describe("Supabase env handling", () => {
  it("requires both public Supabase variables", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "placeholder");

    expect(getSupabaseEnvStatus()).toEqual({
      configured: false,
      missing: ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"]
    });
  });

  it("accepts non-placeholder Supabase variables", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://project.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon-key-that-is-long-enough");

    expect(getSupabaseEnvStatus()).toEqual({ configured: true, missing: [] });
  });
});

describe("vehicle image service", () => {
  it("creates a Higgsfield-ready vehicle prompt", () => {
    const prompt = generateVehicleImagePrompt({
      make: "BMW",
      model: "3er Touring",
      year: 2024,
      color: "Brooklyn Grau",
      bodyStyle: "Touring"
    });

    expect(prompt).toContain("2024 BMW 3er Touring");
    expect(prompt).toContain("dynamic road image");
    expect(prompt).toContain("transparent PNG/WebP-ready");
  });

  it("returns fallback when no generated image URL exists", () => {
    const image = getVehicleImage({
      make: "BMW",
      model: "3er Touring",
      year: 2024,
      color: "Brooklyn Grau"
    });

    expect(image.status).toBe("fallback");
    expect(image.note).toBe(VEHICLE_IMAGE_FALLBACK_NOTE);
    expect(image.outputPath).toContain("/generated/vehicles/");
  });

  it("provides hero prompts for the premium visual workflow", () => {
    expect(getHeroVisualPrompt("login")).toContain("premium dark automotive");
    expect(getFallbackVehicleVisual().note).toBe(VEHICLE_IMAGE_FALLBACK_NOTE);
  });
});
