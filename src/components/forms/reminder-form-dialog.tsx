"use client";

import { useEffect, useMemo, useState } from "react";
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
import { reminderSchema, type ReminderFormValues } from "@/schemas/reminder";
import { useCarStore } from "@/store/use-car-store";
import { reminderTypeLabels, reminderTypes, type Reminder } from "@/types";
import { addDays, toDateInputValue } from "@/lib/utils";

function toFormValues(reminder?: Reminder, vehicleId?: string): ReminderFormValues {
  return {
    vehicleId: reminder?.vehicleId ?? vehicleId ?? "",
    type: reminder?.type ?? "service",
    title: reminder?.title ?? "",
    dueDate: reminder?.dueDate ?? toDateInputValue(addDays(new Date(), 30)),
    dueOdometerKm: reminder?.dueOdometerKm ?? undefined,
    notes: reminder?.notes ?? ""
  };
}

export function ReminderFormDialog({
  reminder,
  vehicleId,
  trigger
}: {
  reminder?: Reminder;
  vehicleId?: string;
  trigger?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const vehicles = useCarStore((state) => state.vehicles);
  const addReminder = useCarStore((state) => state.addReminder);
  const updateReminder = useCarStore((state) => state.updateReminder);
  const effectiveVehicleId = useMemo(
    () => vehicleId ?? reminder?.vehicleId ?? vehicles[0]?.id ?? "",
    [reminder?.vehicleId, vehicleId, vehicles]
  );
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<ReminderFormValues>({
    resolver: zodResolver(reminderSchema),
    defaultValues: toFormValues(reminder, effectiveVehicleId)
  });

  useEffect(() => {
    if (open) {
      reset(toFormValues(reminder, effectiveVehicleId));
    }
  }, [effectiveVehicleId, open, reminder, reset]);

  function onSubmit(values: ReminderFormValues) {
    if (reminder) {
      updateReminder(reminder.id, values);
    } else {
      addReminder(values);
    }

    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            <Plus className="h-4 w-4" />
            Termin
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{reminder ? "Termin bearbeiten" : "Termin anlegen"}</DialogTitle>
          <DialogDescription>Faelligkeit nach Datum und optional Kilometerstand verwalten.</DialogDescription>
        </DialogHeader>
        <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="vehicleId">Fahrzeug</Label>
              <Select id="vehicleId" disabled={Boolean(vehicleId)} {...register("vehicleId")}>
                {vehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.make} {vehicle.model}
                  </option>
                ))}
              </Select>
              <FormError message={errors.vehicleId?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="type">Typ</Label>
              <Select id="type" {...register("type")}>
                {reminderTypes.map((type) => (
                  <option key={type} value={type}>
                    {reminderTypeLabels[type]}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="title">Titel</Label>
            <Input id="title" {...register("title")} />
            <FormError message={errors.title?.message} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="dueDate">Faellig am</Label>
              <Input id="dueDate" type="date" {...register("dueDate")} />
              <FormError message={errors.dueDate?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dueOdometerKm">Faellig bei km</Label>
              <Input
                id="dueOdometerKm"
                type="number"
                min="0"
                {...register("dueOdometerKm", {
                  setValueAs: (value) => (value === "" ? undefined : Number(value))
                })}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notiz</Label>
            <Textarea id="notes" {...register("notes")} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Abbrechen
            </Button>
            <Button type="submit" disabled={isSubmitting || vehicles.length === 0}>
              {reminder ? <Edit className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              Speichern
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
