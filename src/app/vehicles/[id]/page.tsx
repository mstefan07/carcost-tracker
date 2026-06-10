"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, CalendarClock, Edit, FileText, ReceiptText, Trash2 } from "lucide-react";
import { CategoryBadge } from "@/components/category-badge";
import { DocumentFormDialog } from "@/components/forms/document-form-dialog";
import { ExpenseFormDialog } from "@/components/forms/expense-form-dialog";
import { ReminderFormDialog } from "@/components/forms/reminder-form-dialog";
import { VehicleFormDialog } from "@/components/forms/vehicle-form-dialog";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getCostPerKilometer,
  getLatestExpenses,
  getReminderStatus,
  getYearlyCost,
  sumExpenses
} from "@/lib/calculations";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";
import { useCarStore } from "@/store/use-car-store";
import { documentTypeLabels, reminderTypeLabels } from "@/types";

export default function VehicleDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { vehicles, expenses, reminders, documents, deleteVehicle } = useCarStore();
  const vehicle = vehicles.find((item) => item.id === params.id);

  if (!vehicle) {
    return (
      <div className="space-y-4">
        <Button asChild variant="outline">
          <Link href="/vehicles">
            <ArrowLeft className="h-4 w-4" />
            Zurück
          </Link>
        </Button>
        <Card>
          <CardContent className="py-10 text-center">
            <p className="font-medium">Fahrzeug nicht gefunden.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Es wurde gelöscht oder die URL ist veraltet.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const vehicleExpenses = expenses.filter((expense) => expense.vehicleId === vehicle.id);
  const vehicleReminders = reminders.filter((reminder) => reminder.vehicleId === vehicle.id);
  const vehicleDocuments = documents.filter((document) => document.vehicleId === vehicle.id);
  const yearlyCost = getYearlyCost(expenses, new Date().getFullYear(), vehicle.id);
  const totalCost = sumExpenses(vehicleExpenses);
  const costPerKm = getCostPerKilometer(expenses, vehicles, vehicle.id);

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button asChild variant="outline">
          <Link href="/vehicles">
            <ArrowLeft className="h-4 w-4" />
            Fahrzeuge
          </Link>
        </Button>
        <div className="flex flex-wrap gap-2">
          <VehicleFormDialog
            vehicle={vehicle}
            trigger={
              <Button variant="outline">
                <Edit className="h-4 w-4" />
                Bearbeiten
              </Button>
            }
          />
          <Button
            variant="destructive"
            onClick={() => {
              if (window.confirm("Fahrzeug inklusive aller zugeordneten Daten löschen?")) {
                deleteVehicle(vehicle.id);
                router.push("/vehicles");
              }
            }}
          >
            <Trash2 className="h-4 w-4" />
            Löschen
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="grid gap-5 pt-5 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="text-sm text-muted-foreground">Fahrzeugprofil</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-normal">
              {vehicle.make} {vehicle.model}
            </h1>
            <p className="mt-2 text-muted-foreground">
              {vehicle.year} · {vehicle.engine} · {vehicle.horsepower} PS · {vehicle.fuelType}
            </p>
            {vehicle.licensePlate ? (
              <p className="mt-3 inline-flex rounded-md bg-muted px-3 py-1 text-sm font-medium">
                {vehicle.licensePlate}
              </p>
            ) : null}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-md bg-muted p-3">
              <p className="text-xs text-muted-foreground">Aktuelle km</p>
              <p className="text-xl font-semibold">{formatNumber(vehicle.currentOdometerKm)}</p>
            </div>
            <div className="rounded-md bg-muted p-3">
              <p className="text-xs text-muted-foreground">Seit Start</p>
              <p className="text-xl font-semibold">
                {formatNumber(vehicle.currentOdometerKm - vehicle.initialOdometerKm)}
              </p>
            </div>
            <div className="rounded-md bg-muted p-3">
              <p className="text-xs text-muted-foreground">Gesamt</p>
              <p className="text-xl font-semibold">{formatCurrency(totalCost)}</p>
            </div>
            <div className="rounded-md bg-muted p-3">
              <p className="text-xs text-muted-foreground">Kosten/km</p>
              <p className="text-xl font-semibold">{formatCurrency(costPerKm)}</p>
            </div>
            <div className="rounded-md bg-muted p-3">
              <p className="text-xs text-muted-foreground">Dieses Jahr</p>
              <p className="text-xl font-semibold">{formatCurrency(yearlyCost)}</p>
            </div>
            <div className="rounded-md bg-muted p-3">
              <p className="text-xs text-muted-foreground">Dokumente</p>
              <p className="text-xl font-semibold">{vehicleDocuments.length}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <section className="grid gap-4 xl:grid-cols-3">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Ausgaben</CardTitle>
            <ExpenseFormDialog vehicleId={vehicle.id} />
          </CardHeader>
          <CardContent className="space-y-3">
            {getLatestExpenses(vehicleExpenses, 5).map((expense) => (
              <div key={expense.id} className="rounded-md border p-3">
                <div className="flex items-center justify-between gap-2">
                  <CategoryBadge category={expense.category} />
                  <p className="font-semibold">{formatCurrency(expense.amount)}</p>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{formatDate(expense.date)}</p>
              </div>
            ))}
            {vehicleExpenses.length === 0 ? <p className="text-sm text-muted-foreground">Keine Ausgaben.</p> : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Termine</CardTitle>
            <ReminderFormDialog vehicleId={vehicle.id} />
          </CardHeader>
          <CardContent className="space-y-3">
            {vehicleReminders.slice(0, 5).map((reminder) => (
              <div key={reminder.id} className="rounded-md border p-3">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge status={getReminderStatus(reminder)} />
                  <p className="text-sm text-muted-foreground">
                    {reminderTypeLabels[reminder.type]}
                  </p>
                </div>
                <p className="mt-2 text-sm font-medium">{reminder.title}</p>
                <p className="text-sm text-muted-foreground">{formatDate(reminder.dueDate)}</p>
              </div>
            ))}
            {vehicleReminders.length === 0 ? <p className="text-sm text-muted-foreground">Keine Termine.</p> : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Dokumente</CardTitle>
            <DocumentFormDialog vehicleId={vehicle.id} />
          </CardHeader>
          <CardContent className="space-y-3">
            {vehicleDocuments.slice(0, 5).map((document) => (
              <div key={document.id} className="rounded-md border p-3">
                <p className="text-sm font-medium">{document.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {documentTypeLabels[document.type]}
                </p>
              </div>
            ))}
            {vehicleDocuments.length === 0 ? (
              <p className="text-sm text-muted-foreground">Keine Dokumente.</p>
            ) : null}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <Button asChild variant="secondary">
          <Link href="/expenses">
            <ReceiptText className="h-4 w-4" />
            Alle Ausgaben
          </Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href="/reminders">
            <CalendarClock className="h-4 w-4" />
            Alle Termine
          </Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href="/documents">
            <FileText className="h-4 w-4" />
            Alle Dokumente
          </Link>
        </Button>
      </section>
    </motion.div>
  );
}
