"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowLeft,
  CalendarClock,
  Copy,
  Edit,
  FileText,
  ReceiptText,
  ShieldCheck,
  Trash2
} from "lucide-react";
import { CategoryBadge } from "@/components/category-badge";
import { DocumentFormDialog } from "@/components/forms/document-form-dialog";
import { ExpenseFormDialog } from "@/components/forms/expense-form-dialog";
import { ReminderFormDialog } from "@/components/forms/reminder-form-dialog";
import { VehicleFormDialog } from "@/components/forms/vehicle-form-dialog";
import { InspectionBadge } from "@/components/inspection-badge";
import { LoadingState } from "@/components/loading-state";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { VehicleVisual } from "@/components/vehicle-visual";
import {
  getCostPerKilometer,
  getLatestExpenses,
  getReminderStatus,
  getYearlyCost,
  sumExpenses
} from "@/lib/calculations";
import { getInspectionInfo } from "@/lib/inspection";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";
import { getHeroVisualPrompt } from "@/lib/vehicle-image-service";
import { useCarStore } from "@/store/use-car-store";
import { documentTypeLabels, reminderTypeLabels } from "@/types";

export default function VehicleDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { vehicles, expenses, reminders, documents, deleteVehicle, status } = useCarStore();
  const vehicle = vehicles.find((item) => item.id === params.id);

  if (!vehicle && status === "loading") {
    return <LoadingState label="Fahrzeug wird aus Supabase geladen..." />;
  }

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
  const inspection = getInspectionInfo(vehicle.lastInspectionDate);

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button asChild variant="outline">
          <Link href="/vehicles">
            <ArrowLeft className="h-4 w-4" />
            Meine Garage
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
                void deleteVehicle(vehicle.id);
                router.push("/vehicles");
              }
            }}
          >
            <Trash2 className="h-4 w-4" />
            Löschen
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden border-white/10 bg-[linear-gradient(135deg,#06110f,#121a18_50%,#071f1c)] text-white shadow-2xl shadow-black/15">
        <CardContent className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <VehicleVisual vehicle={vehicle} />
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-teal-200">
              Fahrzeugprofil
            </p>
            <h1 className="mt-2 text-4xl font-semibold tracking-normal">
              {vehicle.make} {vehicle.model}
            </h1>
            <p className="mt-2 text-white/66">
              {vehicle.year} · {vehicle.color} · {vehicle.horsepower} PS · {vehicle.fuelType}
              {vehicle.generation ? ` · ${vehicle.generation}` : ""}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-md bg-white/10 px-3 py-1 text-sm font-medium">
                {vehicle.licensePlate}
              </span>
              <InspectionBadge status={inspection.status} />
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <Metric label="Aktuelle km" value={formatNumber(vehicle.currentOdometerKm)} />
              <Metric
                label="Seit Start"
                value={formatNumber(vehicle.currentOdometerKm - vehicle.initialOdometerKm)}
              />
              <Metric label="Gesamt" value={formatCurrency(totalCost)} />
              <Metric label="Kosten/km" value={formatCurrency(costPerKm)} />
              <Metric label="Dieses Jahr" value={formatCurrency(yearlyCost)} />
              <Metric label="Dokumente" value={String(vehicleDocuments.length)} />
            </div>
          </div>
        </CardContent>
      </Card>

      <section className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
              TÜV/HU
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <InfoRow label="Letzter TÜV/HU" value={formatDate(vehicle.lastInspectionDate)} />
            <InfoRow
              label="Nächster TÜV/HU"
              value={inspection.nextInspectionDate ? formatDate(inspection.nextInspectionDate) : "Nicht berechnet"}
            />
            <div className="pt-1">
              <InspectionBadge status={inspection.status} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Higgsfield Fahrzeugbild</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Automatisch erzeugter Prompt für dynamische Straßenoptik mit transparentem Output.
            </p>
            <div className="rounded-md bg-muted p-3 text-xs leading-5 text-muted-foreground">
              {vehicle.imagePrompt}
            </div>
            <Button
              variant="outline"
              onClick={() => void navigator.clipboard.writeText(vehicle.imagePrompt ?? getHeroVisualPrompt("vehicleDetail"))}
            >
              <Copy className="h-4 w-4" />
              Prompt kopieren
            </Button>
          </CardContent>
        </Card>
      </section>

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
function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-white/10 p-3">
      <p className="text-xs text-white/55">{label}</p>
      <p className="mt-1 truncate text-xl font-semibold">{value}</p>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-md bg-muted p-3">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-sm font-semibold">{value}</p>
    </div>
  );
}
