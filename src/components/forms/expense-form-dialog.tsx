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
import { expenseSchema, type ExpenseFormValues } from "@/schemas/expense";
import { useCarStore } from "@/store/use-car-store";
import { expenseCategories, expenseCategoryLabels, type Expense } from "@/types";
import { toDateInputValue } from "@/lib/utils";

function toFormValues(expense?: Expense, vehicleId?: string): ExpenseFormValues {
  return {
    vehicleId: expense?.vehicleId ?? vehicleId ?? "",
    date: expense?.date ?? toDateInputValue(),
    category: expense?.category ?? "fuel",
    amount: expense?.amount ?? 0,
    odometerKm: expense?.odometerKm ?? undefined,
    vendor: expense?.vendor ?? "",
    notes: expense?.notes ?? ""
  };
}

export function ExpenseFormDialog({
  expense,
  vehicleId,
  trigger
}: {
  expense?: Expense;
  vehicleId?: string;
  trigger?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string>();
  const vehicles = useCarStore((state) => state.vehicles);
  const addExpense = useCarStore((state) => state.addExpense);
  const updateExpense = useCarStore((state) => state.updateExpense);
  const effectiveVehicleId = useMemo(
    () => vehicleId ?? expense?.vehicleId ?? vehicles[0]?.id ?? "",
    [expense?.vehicleId, vehicleId, vehicles]
  );
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: toFormValues(expense, effectiveVehicleId)
  });

  useEffect(() => {
    if (open) {
      reset(toFormValues(expense, effectiveVehicleId));
    }
  }, [effectiveVehicleId, expense, open, reset]);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    setSubmitError(undefined);
  }

  async function onSubmit(values: ExpenseFormValues) {
    setSubmitError(undefined);
    const result = expense
      ? await updateExpense(expense.id, values)
      : await addExpense(values);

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
            Ausgabe
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{expense ? "Ausgabe bearbeiten" : "Ausgabe anlegen"}</DialogTitle>
          <DialogDescription>Kosten mit Kategorie, Datum und Fahrzeug speichern.</DialogDescription>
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
              <Label htmlFor="date">Datum</Label>
              <Input id="date" type="date" {...register("date")} />
              <FormError message={errors.date?.message} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="category">Kategorie</Label>
              <Select id="category" {...register("category")}>
                {expenseCategories.map((category) => (
                  <option key={category} value={category}>
                    {expenseCategoryLabels[category]}
                  </option>
                ))}
              </Select>
              <FormError message={errors.category?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">Betrag</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0"
                {...register("amount", { valueAsNumber: true })}
              />
              <FormError message={errors.amount?.message} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="vendor">Anbieter</Label>
              <Input id="vendor" {...register("vendor")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="odometerKm">Kilometer</Label>
              <Input
                id="odometerKm"
                type="number"
                min="0"
                {...register("odometerKm", {
                  setValueAs: (value) => (value === "" ? undefined : Number(value))
                })}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notiz</Label>
            <Textarea id="notes" {...register("notes")} />
          </div>
          <FormError message={submitError} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Abbrechen
            </Button>
            <Button type="submit" disabled={isSubmitting || vehicles.length === 0}>
              {expense ? <Edit className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {isSubmitting ? "Speichert..." : "Speichern"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
