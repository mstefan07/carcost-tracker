"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Edit, Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FormError } from "@/components/forms/form-error";
import { vehicleSchema, type VehicleFormValues } from "@/schemas/vehicle";
import { useCarStore } from "@/store/use-car-store";
import type { Vehicle } from "@/types";

const defaultValues: VehicleFormValues = {
  make: "",
  model: "",
  year: new Date().getFullYear(),
  engine: "",
  horsepower: 100,
  fuelType: "Benzin",
  licensePlate: "",
  vin: "",
  initialOdometerKm: 0,
  currentOdometerKm: 0,
  purchaseDate: "",
  notes: ""
};

function toFormValues(vehicle?: Vehicle): VehicleFormValues {
  return vehicle
    ? {
        make: vehicle.make,
        model: vehicle.model,
        year: vehicle.year,
        engine: vehicle.engine,
        horsepower: vehicle.horsepower,
        fuelType: vehicle.fuelType,
        licensePlate: vehicle.licensePlate ?? "",
        vin: vehicle.vin ?? "",
        initialOdometerKm: vehicle.initialOdometerKm,
        currentOdometerKm: vehicle.currentOdometerKm,
        purchaseDate: vehicle.purchaseDate ?? "",
        notes: vehicle.notes ?? ""
      }
    : defaultValues;
}

export function VehicleFormDialog({
  vehicle,
  trigger
}: {
  vehicle?: Vehicle;
  trigger?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const addVehicle = useCarStore((state) => state.addVehicle);
  const updateVehicle = useCarStore((state) => state.updateVehicle);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<VehicleFormValues>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: toFormValues(vehicle)
  });

  useEffect(() => {
    if (open) {
      reset(toFormValues(vehicle));
    }
  }, [open, reset, vehicle]);

  function onSubmit(values: VehicleFormValues) {
    if (vehicle) {
      updateVehicle(vehicle.id, values);
    } else {
      addVehicle(values);
    }

    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            <Plus className="h-4 w-4" />
            Fahrzeug
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{vehicle ? "Fahrzeug bearbeiten" : "Fahrzeug anlegen"}</DialogTitle>
          <DialogDescription>Stammdaten und Kilometerstand erfassen.</DialogDescription>
        </DialogHeader>
        <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="make">Marke</Label>
              <Input id="make" {...register("make")} />
              <FormError message={errors.make?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="model">Modell</Label>
              <Input id="model" {...register("model")} />
              <FormError message={errors.model?.message} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="year">Baujahr</Label>
              <Input id="year" type="number" {...register("year", { valueAsNumber: true })} />
              <FormError message={errors.year?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="horsepower">PS</Label>
              <Input
                id="horsepower"
                type="number"
                {...register("horsepower", { valueAsNumber: true })}
              />
              <FormError message={errors.horsepower?.message} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="engine">Motor</Label>
              <Input id="engine" {...register("engine")} />
              <FormError message={errors.engine?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fuelType">Kraftstoff</Label>
              <Input id="fuelType" {...register("fuelType")} />
              <FormError message={errors.fuelType?.message} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="initialOdometerKm">Start-km</Label>
              <Input
                id="initialOdometerKm"
                type="number"
                {...register("initialOdometerKm", { valueAsNumber: true })}
              />
              <FormError message={errors.initialOdometerKm?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currentOdometerKm">Aktuelle km</Label>
              <Input
                id="currentOdometerKm"
                type="number"
                {...register("currentOdometerKm", { valueAsNumber: true })}
              />
              <FormError message={errors.currentOdometerKm?.message} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="licensePlate">Kennzeichen</Label>
              <Input id="licensePlate" {...register("licensePlate")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="purchaseDate">Kaufdatum</Label>
              <Input id="purchaseDate" type="date" {...register("purchaseDate")} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="vin">FIN</Label>
            <Input id="vin" {...register("vin")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notizen</Label>
            <Textarea id="notes" {...register("notes")} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Abbrechen
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {vehicle ? <Edit className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              Speichern
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
