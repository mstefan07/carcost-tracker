"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, Car, Edit, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { LoadingState } from "@/components/loading-state";
import { VehicleFormDialog } from "@/components/forms/vehicle-form-dialog";
import { InspectionBadge } from "@/components/inspection-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { VehicleVisual } from "@/components/vehicle-visual";
import { getCostPerKilometer, getYearlyCost } from "@/lib/calculations";
import { garageEmptyState } from "@/lib/empty-states";
import { getInspectionInfo } from "@/lib/inspection";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";
import { getHeroVisualPrompt } from "@/lib/vehicle-image-service";
import { useCarStore } from "@/store/use-car-store";

export default function VehiclesPage() {
  const vehicles = useCarStore((state) => state.vehicles);
  const expenses = useCarStore((state) => state.expenses);
  const deleteVehicle = useCarStore((state) => state.deleteVehicle);
  const status = useCarStore((state) => state.status);
  const year = new Date().getFullYear();

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <section className="overflow-hidden rounded-lg border bg-[radial-gradient(circle_at_80%_20%,rgba(45,212,191,0.16),transparent_24rem),linear-gradient(135deg,#07110f,#121a18)] p-5 text-white shadow-2xl shadow-black/10 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-teal-200">
              Meine Garage
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-normal sm:text-5xl">
              Fahrzeuge, HU und Kosten in einem sportlichen Cockpit.
            </h1>
            <p className="mt-3 text-sm leading-6 text-white/62">
              Keine Demo-Daten. Lege dein erstes Fahrzeug an und CarCost erstellt automatisch
              HU-Status und Higgsfield-Bildprompt.
            </p>
          </div>
          <VehicleFormDialog
            trigger={
              <Button size="lg">
                <Plus className="h-4 w-4" />
                Fahrzeug hinzufügen
              </Button>
            }
          />
        </div>
      </section>

      {vehicles.length === 0 && status === "loading" ? (
        <LoadingState label="Garage wird aus Supabase geladen..." className="min-h-80" />
      ) : vehicles.length === 0 ? (
        <EmptyState
          icon={Car}
          title={garageEmptyState.title}
          description={garageEmptyState.description}
          action={<VehicleFormDialog />}
          className="min-h-80 bg-[radial-gradient(circle_at_50%_0%,rgba(45,212,191,0.14),transparent_22rem)]"
        />
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {vehicles.map((vehicle) => {
            const yearlyCost = getYearlyCost(expenses, year, vehicle.id);
            const costPerKm = getCostPerKilometer(expenses, vehicles, vehicle.id);
            const inspection = getInspectionInfo(vehicle.lastInspectionDate);

            return (
              <Card key={vehicle.id} className="overflow-hidden border-border/80 bg-card/95 shadow-xl shadow-black/5">
                <CardContent className="grid gap-5 p-4 sm:p-5 lg:grid-cols-[0.9fr_1.1fr]">
                  <VehicleVisual vehicle={vehicle} compact />
                  <div className="flex min-w-0 flex-col justify-between gap-5">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                            {vehicle.licensePlate}
                          </p>
                          <h2 className="mt-1 truncate text-2xl font-semibold tracking-normal">
                            {vehicle.make} {vehicle.model}
                          </h2>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {vehicle.year} · {vehicle.color} · {vehicle.horsepower} PS ·{" "}
                            {vehicle.fuelType}
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <VehicleFormDialog
                            vehicle={vehicle}
                            trigger={
                              <Button size="icon" variant="ghost" aria-label="Fahrzeug bearbeiten">
                                <Edit className="h-4 w-4" />
                              </Button>
                            }
                          />
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label="Fahrzeug löschen"
                            onClick={() => {
                              if (
                                window.confirm(
                                  "Fahrzeug inklusive Ausgaben, Terminen und Dokumenten löschen?"
                                )
                              ) {
                                void deleteVehicle(vehicle.id);
                              }
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3">
                        <Metric label="Kilometer" value={formatNumber(vehicle.currentOdometerKm)} />
                        <Metric label="Dieses Jahr" value={formatCurrency(yearlyCost)} />
                        <Metric label="Kosten/km" value={formatCurrency(costPerKm)} />
                        <div className="rounded-md bg-muted p-3">
                          <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            TÜV/HU
                          </div>
                          <InspectionBadge status={inspection.status} />
                        </div>
                      </div>

                      <div className="mt-4 rounded-md border bg-background/50 p-3 text-sm">
                        <p className="text-muted-foreground">
                          Letzter TÜV/HU: {formatDate(vehicle.lastInspectionDate)}
                        </p>
                        <p className="mt-1 font-medium">
                          Nächster TÜV/HU:{" "}
                          {inspection.nextInspectionDate
                            ? formatDate(inspection.nextInspectionDate)
                            : "Nicht berechnet"}
                        </p>
                      </div>
                    </div>

                    <Button asChild variant="secondary" className="w-full justify-between">
                      <Link href={`/vehicles/${vehicle.id}`}>
                        Details öffnen
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Card>
        <CardContent className="p-4 text-xs text-muted-foreground sm:p-5">
          <span className="font-medium text-foreground">Higgsfield Workflow:</span>{" "}
          {getHeroVisualPrompt("garageEmpty")}
        </CardContent>
      </Card>
    </motion.div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-muted p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 truncate text-lg font-semibold">{value}</p>
    </div>
  );
}
