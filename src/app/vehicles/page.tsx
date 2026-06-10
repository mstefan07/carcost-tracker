"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Car, Edit, Plus, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { VehicleFormDialog } from "@/components/forms/vehicle-form-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCostPerKilometer, getYearlyCost } from "@/lib/calculations";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { useCarStore } from "@/store/use-car-store";

export default function VehiclesPage() {
  const vehicles = useCarStore((state) => state.vehicles);
  const expenses = useCarStore((state) => state.expenses);
  const deleteVehicle = useCarStore((state) => state.deleteVehicle);
  const year = new Date().getFullYear();

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal">Fahrzeuge</h1>
          <p className="text-sm text-muted-foreground">Profile, Kilometer und Kostenbasis.</p>
        </div>
        <VehicleFormDialog />
      </div>

      {vehicles.length === 0 ? (
        <EmptyState
          icon={Car}
          title="Noch kein Fahrzeug"
          description="Lege zuerst ein Fahrzeugprofil an, danach kannst du Ausgaben und Termine zuordnen."
          action={<VehicleFormDialog />}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {vehicles.map((vehicle) => {
            const yearlyCost = getYearlyCost(expenses, year, vehicle.id);
            const costPerKm = getCostPerKilometer(expenses, vehicles, vehicle.id);

            return (
              <Card key={vehicle.id} className="overflow-hidden">
                <CardHeader className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle>
                        {vehicle.make} {vehicle.model}
                      </CardTitle>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {vehicle.year} · {vehicle.engine} · {vehicle.horsepower} PS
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
                            deleteVehicle(vehicle.id);
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-md bg-muted p-3">
                      <p className="text-xs text-muted-foreground">Kilometer</p>
                      <p className="text-lg font-semibold">{formatNumber(vehicle.currentOdometerKm)}</p>
                    </div>
                    <div className="rounded-md bg-muted p-3">
                      <p className="text-xs text-muted-foreground">Dieses Jahr</p>
                      <p className="text-lg font-semibold">{formatCurrency(yearlyCost)}</p>
                    </div>
                    <div className="rounded-md bg-muted p-3">
                      <p className="text-xs text-muted-foreground">Kosten/km</p>
                      <p className="text-lg font-semibold">{formatCurrency(costPerKm)}</p>
                    </div>
                    <div className="rounded-md bg-muted p-3">
                      <p className="text-xs text-muted-foreground">Kraftstoff</p>
                      <p className="text-lg font-semibold">{vehicle.fuelType}</p>
                    </div>
                  </div>
                  <Button asChild variant="secondary" className="w-full">
                    <Link href={`/vehicles/${vehicle.id}`}>
                      <Plus className="h-4 w-4 rotate-45" />
                      Details
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
