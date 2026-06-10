"use client";

import Image from "next/image";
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
import { BarChart3, CalendarClock, Car, FileText, Gauge, ReceiptText } from "lucide-react";
import { CategoryBadge } from "@/components/category-badge";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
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
import { useMounted } from "@/hooks/use-mounted";
import { formatCurrency, formatDate, formatNumber, getVehicleLabel } from "@/lib/utils";
import { useCarStore } from "@/store/use-car-store";
import { reminderTypeLabels } from "@/types";

const chartColors = ["#0f766e", "#2563eb", "#f59e0b", "#e11d48", "#16a34a", "#7c3aed"];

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
    <Card>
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
  const categoryData = getCostsByCategory(expenses);
  const activeVehicle = vehicles[0];
  const dueCount = reminders.filter((reminder) =>
    ["dueSoon", "overdue"].includes(getReminderStatus(reminder))
  ).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5"
    >
      <section className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Card className="overflow-hidden">
          <div className="relative min-h-72">
            <Image
              src="/car-hero.png"
              alt="Illustration eines Audi A5"
              fill
              priority
              className="object-cover object-left sm:object-center"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-5 text-white">
              <p className="text-sm text-white/75">Aktives Demo-Fahrzeug</p>
              <h2 className="text-2xl font-semibold tracking-normal">
                {activeVehicle ? getVehicleLabel(activeVehicle) : "Noch kein Fahrzeug"}
              </h2>
              {activeVehicle ? (
                <p className="mt-1 text-sm text-white/75">
                  {activeVehicle.year} · {activeVehicle.engine} · {activeVehicle.horsepower} PS ·{" "}
                  {formatNumber(activeVehicle.currentOdometerKm)} km
                </p>
              ) : null}
            </div>
          </div>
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
          description="Aktive Profile"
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
          description="Lokal erfasste Metadaten"
          icon={FileText}
        />
      </section>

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
                    <Bar
                      dataKey="total"
                      radius={[6, 6, 0, 0]}
                      fill="#0f766e"
                      isAnimationActive={false}
                    />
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
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="total"
                      nameKey="category"
                      innerRadius={62}
                      isAnimationActive={false}
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={entry.category} fill={chartColors[index % chartColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
              ) : null}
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
            {latestExpenses.map((expense) => (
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
            ))}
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
            {nextReminders.map((reminder) => (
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
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <Button asChild variant="secondary" className="h-12 justify-start">
          <Link href="/analytics">
            <BarChart3 className="h-4 w-4" />
            Analysen öffnen
          </Link>
        </Button>
        <Button asChild variant="secondary" className="h-12 justify-start">
          <Link href="/settings">
            <FileText className="h-4 w-4" />
            Backup verwalten
          </Link>
        </Button>
      </section>
    </motion.div>
  );
}
