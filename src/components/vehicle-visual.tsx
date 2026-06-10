import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { getVehicleImage, type VehicleImagePromptInput } from "@/lib/vehicle-image-service";

export function VehicleVisual({
  vehicle,
  className,
  compact = false
}: {
  vehicle?: Partial<VehicleImagePromptInput> & {
    imageUrl?: string;
    imageStatus?: "found" | "generated" | "fallback";
    imagePrompt?: string;
    imageNote?: string;
  };
  className?: string;
  compact?: boolean;
}) {
  const image = vehicle?.make && vehicle?.model ? getVehicleImage(vehicle as VehicleImagePromptInput) : undefined;

  if (image?.url) {
    return (
      <div className={cn("relative overflow-hidden rounded-lg bg-muted", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image.url} alt={image.alt} className="h-full w-full object-contain" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg border border-white/10 bg-[radial-gradient(circle_at_70%_25%,rgba(45,212,191,0.24),transparent_18rem),linear-gradient(145deg,#06110f,#121a18_48%,#050706)] text-white shadow-2xl shadow-black/20",
        compact ? "min-h-44" : "min-h-60",
        className
      )}
    >
      <div className="absolute inset-x-8 bottom-12 h-16 rounded-[100%] bg-black/35 blur-xl" />
      <div className="absolute left-1/2 top-1/2 h-24 w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-[55%_45%_40%_55%] bg-gradient-to-r from-white/90 via-slate-200 to-teal-100 shadow-2xl" />
      <div className="absolute left-[28%] top-[57%] h-12 w-12 rounded-full bg-black shadow-inner">
        <div className="m-3 h-6 w-6 rounded-full bg-slate-300" />
      </div>
      <div className="absolute right-[22%] top-[57%] h-12 w-12 rounded-full bg-black shadow-inner">
        <div className="m-3 h-6 w-6 rounded-full bg-slate-300" />
      </div>
      <div className="absolute left-[38%] top-[39%] h-12 w-[24%] rounded-t-[100%] bg-sky-900/50" />
      <div className="absolute left-7 top-7">
        <Badge variant="info" className="border-white/10 bg-white/12 text-white">
          <Sparkles className="mr-1 h-3 w-3" />
          Higgsfield Prompt bereit
        </Badge>
      </div>
      <div className="absolute inset-x-5 bottom-5">
        <p className="text-sm font-medium">
          {vehicle?.make && vehicle?.model ? `${vehicle.make} ${vehicle.model}` : "Fahrzeugbild"}
        </p>
        <p className="mt-1 text-xs text-white/60">
          {vehicle?.imageNote ?? image?.note ?? "Bild wird nach Higgsfield-Generierung ersetzt."}
        </p>
      </div>
    </div>
  );
}

