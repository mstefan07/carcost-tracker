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
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FormError } from "@/components/forms/form-error";
import { vehicleSchema, type VehicleFormValues } from "@/schemas/vehicle";
import { useCarStore } from "@/store/use-car-store";
import type { Vehicle } from "@/types";

const defaultValues: VehicleFormValues = {
  make: "",
  model: "",
  generation: "",
  bodyStyle: "",
  year: new Date().getFullYear(),
  color: "",
  horsepower: 100,
  fuelType: "Benzin",
  licensePlate: "",
  currentOdometerKm: 0,
  lastInspectionDate: "",
  purchaseDate: "",
  purchasePrice: undefined,
  vin: "",
  insuranceProvider: "",
  notes: ""
};

function toFormValues(vehicle?: Vehicle): VehicleFormValues {
  return vehicle
    ? {
        make: vehicle.make,
        model: vehicle.model,
        generation: vehicle.generation ?? "",
        bodyStyle: vehicle.bodyStyle ?? "",
        year: vehicle.year,
        color: vehicle.color,
        horsepower: vehicle.horsepower,
        fuelType: vehicle.fuelType,
        licensePlate: vehicle.licensePlate,
        currentOdometerKm: vehicle.currentOdometerKm,
        lastInspectionDate: vehicle.lastInspectionDate,
        purchaseDate: vehicle.purchaseDate ?? "",
        purchasePrice: vehicle.purchasePrice,
        vin: vehicle.vin ?? "",
        insuranceProvider: vehicle.insuranceProvider ?? "",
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
  const [submitError, setSubmitError] = useState<string>();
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

  function handleOpenChange(next: boolean) {
    setOpen(next);
    setSubmitError(undefined);
  }

  async function onSubmit(values: VehicleFormValues) {
    setSubmitError(undefined);
    const payload = {
      ...values,
      initialOdometerKm: vehicle?.initialOdometerKm ?? values.currentOdometerKm
    };

    const result = vehicle
      ? await updateVehicle(vehicle.id, payload)
      : await addVehicle(payload);

    if (result.error) {
      setSubmitError(result.error);
      return;
    }

    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            <Plus className="h-4 w-4" />
            Fahrzeug hinzufügen
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{vehicle ? "Fahrzeug bearbeiten" : "Fahrzeug hinzufügen"}</DialogTitle>
          <DialogDescription>
            Deine Fahrzeugdaten erzeugen automatisch HU-Status und Higgsfield-Bildprompt.
          </DialogDescription>
        </DialogHeader>
        <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="make">Marke</Label>
              <Input id="make" placeholder="z. B. Audi" {...register("make")} />
              <FormError message={errors.make?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="model">Modell</Label>
              <Input id="model" placeholder="z. B. A5 Sportback" {...register("model")} />
              <FormError message={errors.model?.message} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="generation">Baureihe/Generation</Label>
              <Input id="generation" placeholder="optional" {...register("generation")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bodyStyle">Karosserieform</Label>
              <Input id="bodyStyle" placeholder="Sportback, SUV, Kombi..." {...register("bodyStyle")} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="year">Baujahr</Label>
              <Input id="year" type="number" {...register("year", { valueAsNumber: true })} />
              <FormError message={errors.year?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="color">Farbe</Label>
              <Input id="color" placeholder="z. B. Daytonagrau" {...register("color")} />
              <FormError message={errors.color?.message} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="fuelType">Kraftstoffart</Label>
              <Select id="fuelType" {...register("fuelType")}>
                <option>Benzin</option>
                <option>Diesel</option>
                <option>Hybrid</option>
                <option>Plug-in-Hybrid</option>
                <option>Elektro</option>
                <option>LPG/CNG</option>
              </Select>
              <FormError message={errors.fuelType?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="horsepower">Leistung in PS</Label>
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
              <Label htmlFor="currentOdometerKm">Kilometerstand</Label>
              <Input
                id="currentOdometerKm"
                type="number"
                {...register("currentOdometerKm", { valueAsNumber: true })}
              />
              <FormError message={errors.currentOdometerKm?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="licensePlate">Kennzeichen</Label>
              <Input id="licensePlate" placeholder="M CT 2026" {...register("licensePlate")} />
              <FormError message={errors.licensePlate?.message} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="lastInspectionDate">Letzter TÜV/HU-Termin</Label>
              <Input id="lastInspectionDate" type="date" {...register("lastInspectionDate")} />
              <FormError message={errors.lastInspectionDate?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="purchaseDate">Kaufdatum</Label>
              <Input id="purchaseDate" type="date" {...register("purchaseDate")} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="purchasePrice">Kaufpreis</Label>
              <Input
                id="purchasePrice"
                type="number"
                step="0.01"
                min="0"
                {...register("purchasePrice", {
                  setValueAs: (value) => (value === "" ? undefined : Number(value))
                })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="insuranceProvider">Versicherung</Label>
              <Input id="insuranceProvider" placeholder="optional" {...register("insuranceProvider")} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="vin">FIN/VIN</Label>
            <Input id="vin" placeholder="optional" {...register("vin")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notizen</Label>
            <Textarea id="notes" {...register("notes")} />
          </div>
          <FormError message={submitError} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Abbrechen
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {vehicle ? <Edit className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {isSubmitting ? "Speichert..." : "Speichern"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
