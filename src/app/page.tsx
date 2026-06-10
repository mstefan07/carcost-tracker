"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { BarChart3, CalendarClock, Car, FileText, Gauge, Plus, ReceiptText } from "lucide-react";
import { CategoryBadge } from "@/components/category-badge";
import { EmptyState } from "@/components/empty-state";
import { VehicleFormDialog } from "@/components/forms/vehicle-form-dialog";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { VehicleVisual } from "@/components/vehicle-visual";
import { useMounted } from "@/hooks/use-mounted";
import {
  getCostPerKilometer,
  getCostsByCategory,
  getLatestExpenses,
  getMonthlyCost,
  getMonthlySeries,
  getNextReminders,
  getReminderStatus,
  getYearlyCost
} from "@/lib/calculations";
import { formatCurrency, formatDate, getVehicleLabel } from "@/lib/utils";
import { getHeroVisualPrompt } from "@/lib/vehicle-image-service";
import { useCarStore } from "@/store/use-car-store";
import { expenseCategoryLabels, reminderTypeLabels } from "@/types";

const chartColors = ["#14b8a6", "#38bdf8", "#f59e0b", "#e11d48", "#22c55e", "#8b5cf6"];

function MetricCard({
  title,
  value,
  description,
  icon: Icon
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ElementType;
}) {
  return (
    <Card className="bg-card/90 shadow-xl shadow-black/5">
      <CardContent className="flex items-center gap-4 pt-4 sm:pt-5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="truncate text-2xl font-semibold tracking-normal">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { vehicles, expenses, reminders, documents } = useCarStore();
  const mounted = useMounted();
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const vehicleMap = new Map(vehicles.map((vehicle) => [vehicle.id, vehicle]));
  const monthlyCost = getMonthlyCost(expenses, currentYear, currentMonth);
  const yearlyCost = getYearlyCost(expenses, currentYear);
  const costPerKm = getCostPerKilometer(expenses, vehicles);
  const latestExpenses = getLatestExpenses(expenses, 5);
  const nextReminders = getNextReminders(reminders, 5);
  const monthlySeries = getMonthlySeries(expenses, currentYear);
  const categoryData = getCostsByCategory(expenses).map((item) => ({
    ...item,
    label: expenseCategoryLabels[item.category]
  }));
  const activeVehicle = vehicles[0];
  const dueCount = reminders.filter((reminder) =>
    ["dueSoon", "overdue"].includes(getReminderStatus(reminder))
  ).length;

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <section className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
        <Card className="overflow-hidden border-white/10 bg-[linear-gradient(135deg,#06110f,#121a18_50%,#06201d)] text-white shadow-2xl shadow-black/10">
          <CardContent className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1fr_0.9fr] lg:items-center">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-teal-200">
                Dashboard
              </p>
              <h1 className="mt-3 text-3xl font-semibold tracking-normal sm:text-5xl">
                Kostenkontrolle für deine echte Garage.
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-white/65">
                Starte ohne Demo-Daten. Sobald du dein Fahrzeug anlegst, entstehen Kostenansichten,
                HU-Status und ein Higgsfield-Prompt für ein realistisches Fahrzeugbild.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <VehicleFormDialog
                  trigger={
                    <Button>
                      <Plus className="h-4 w-4" />
                      Fahrzeug hinzufügen
                    </Button>
                  }
                />
                <Button asChild variant="secondary">
                  <Link href="/vehicles">Meine Garage</Link>
                </Button>
              </div>
            </div>
            {activeVehicle ? (
              <VehicleVisual vehicle={activeVehicle} compact />
            ) : (
              <div className="rounded-lg border border-white/10 bg-white/8 p-4 text-sm text-white/68 backdrop-blur">
                <p className="font-medium text-white">Higgsfield Header Prompt</p>
                <p className="mt-2">{getHeroVisualPrompt("dashboard")}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <MetricCard
            title="Monatskosten"
            value={formatCurrency(monthlyCost)}
            description="Aktueller Kalendermonat"
            icon={ReceiptText}
          />
          <MetricCard
            title="Kosten pro km"
            value={`${formatCurrency(costPerKm)}/km`}
            description="Seit Start-km aller Fahrzeuge"
            icon={Gauge}
          />
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Jahreskosten"
          value={formatCurrency(yearlyCost)}
          description={`${currentYear} gesamt`}
          icon={BarChart3}
        />
        <MetricCard
          title="Fahrzeuge"
          value={String(vehicles.length)}
          description="Eigene Profile"
          icon={Car}
        />
        <MetricCard
          title="Termine"
          value={String(dueCount)}
          description="Bald fällig oder überfällig"
          icon={CalendarClock}
        />
        <MetricCard
          title="Dokumente"
          value={String(documents.length)}
          description="Erfasste Metadaten"
          icon={FileText}
        />
      </section>

      {vehicles.length === 0 ? (
        <EmptyState
          icon={Car}
          title="Noch keine Daten vorhanden"
          description="Füge dein erstes Fahrzeug hinzu. Danach werden Dashboard, Ausgaben, Termine und Fahrzeugbilder automatisch aufgebaut."
          action={<VehicleFormDialog />}
          className="min-h-80"
        />
      ) : (
        <>
          <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
            <Card>
              <CardHeader>
                <CardTitle>Monatsverlauf</CardTitle>
                <CardDescription>Kosten pro Monat im aktuellen Jahr.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  {mounted ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlySeries}>
                        <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
                        <YAxis tickLine={false} axisLine={false} fontSize={12} width={42} />
                        <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                        <Bar dataKey="total" radius={[6, 6, 0, 0]} fill="#14b8a6" isAnimationActive={false} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : null}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Kategorien</CardTitle>
                <CardDescription>Wo das Geld hingeht.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  {mounted && categoryData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={categoryData} dataKey="total" nameKey="label" innerRadius={62} isAnimationActive={false}>
                          {categoryData.map((entry, index) => (
                            <Cell key={entry.category} fill={chartColors[index % chartColors.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="grid h-full place-items-center text-sm text-muted-foreground">
                      Noch keine Ausgaben.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="grid gap-4 xl:grid-cols-2">
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle>Letzte Ausgaben</CardTitle>
                  <CardDescription>Aktuelle Buchungen.</CardDescription>
                </div>
                <Button asChild variant="outline" size="sm">
                  <Link href="/expenses">Alle</Link>
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {latestExpenses.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Noch keine Ausgaben erfasst.</p>
                ) : (
                  latestExpenses.map((expense) => (
                    <div key={expense.id} className="flex items-center justify-between gap-3 rounded-md border p-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <CategoryBadge category={expense.category} />
                          <span className="text-sm text-muted-foreground">{formatDate(expense.date)}</span>
                        </div>
                        <p className="mt-2 truncate text-sm font-medium">
                          {getVehicleLabel(vehicleMap.get(expense.vehicleId))}
                        </p>
                      </div>
                      <p className="shrink-0 font-semibold">{formatCurrency(expense.amount)}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle>Nächste Termine</CardTitle>
                  <CardDescription>Offene Reminder nach Fälligkeit.</CardDescription>
                </div>
                <Button asChild variant="outline" size="sm">
                  <Link href="/reminders">Alle</Link>
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {nextReminders.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Noch keine Termine erfasst.</p>
                ) : (
                  nextReminders.map((reminder) => (
                    <div key={reminder.id} className="flex items-center justify-between gap-3 rounded-md border p-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge status={getReminderStatus(reminder)} />
                          <span className="text-sm text-muted-foreground">{formatDate(reminder.dueDate)}</span>
                        </div>
                        <p className="mt-2 truncate text-sm font-medium">{reminder.title}</p>
                      </div>
                      <p className="shrink-0 text-sm text-muted-foreground">
                        {reminderTypeLabels[reminder.type]}
                      </p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </section>
        </>
      )}
    </motion.div>
  );
}
