"use client";

import { motion } from "motion/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { BarChart3, Gauge, ReceiptText, TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useMounted } from "@/hooks/use-mounted";
import {
  getCostPerKilometer,
  getCostsByCategory,
  getCostsByVehicle,
  getMonthlyCosts,
  getMonthlySeries,
  getYearlyCosts
} from "@/lib/calculations";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { useCarStore } from "@/store/use-car-store";
import { expenseCategoryLabels } from "@/types";

const chartColors = ["#0f766e", "#2563eb", "#f59e0b", "#e11d48", "#16a34a", "#7c3aed"];

function InsightCard({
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
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-2xl font-semibold tracking-normal">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AnalyticsPage() {
  const { vehicles, expenses } = useCarStore();
  const mounted = useMounted();
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;
  const monthlyCosts = getMonthlyCosts(expenses, currentYear, currentMonth);
  const yearlyCosts = getYearlyCosts(expenses, currentYear);
  const costPerKm = getCostPerKilometer(expenses, vehicles);
  const monthlySeries = getMonthlySeries(expenses, currentYear).map((item) => ({
    ...item,
    monthLabel: new Intl.DateTimeFormat("de-DE", { month: "short" }).format(
      new Date(currentYear, item.month - 1, 1)
    )
  }));
  const categoryData = getCostsByCategory(expenses).map((item) => ({
    ...item,
    label: expenseCategoryLabels[item.category]
  }));
  const vehicleData = getCostsByVehicle(expenses, vehicles).map((item) => ({
    name: `${item.vehicle.make} ${item.vehicle.model}`,
    total: item.total
  }));

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-normal">Analysen</h1>
        <p className="text-sm text-muted-foreground">
          Monatskosten, Jahreskosten, Kategorien, Fahrzeuge und Kosten pro Kilometer.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <InsightCard
          title="Monat"
          value={formatCurrency(monthlyCosts)}
          description="Aktueller Monat"
          icon={ReceiptText}
        />
        <InsightCard
          title="Jahr"
          value={formatCurrency(yearlyCosts)}
          description={`${currentYear} gesamt`}
          icon={TrendingUp}
        />
        <InsightCard
          title="Kosten/km"
          value={`${formatCurrency(costPerKm)}`}
          description="Ausgaben geteilt durch gefahrene km"
          icon={Gauge}
        />
        <InsightCard
          title="Buchungen"
          value={formatNumber(expenses.length)}
          description="Erfasste Ausgaben"
          icon={BarChart3}
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>Monatskosten</CardTitle>
            <CardDescription>Kostenentwicklung im aktuellen Jahr.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlySeries}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="monthLabel" tickLine={false} axisLine={false} fontSize={12} />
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
            <CardDescription>Verteilung nach Kostenart.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="total"
                      nameKey="label"
                      innerRadius={66}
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

      <Card>
        <CardHeader>
          <CardTitle>Kosten pro Fahrzeug</CardTitle>
          <CardDescription>Summierte Ausgaben je Fahrzeugprofil.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-72">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={vehicleData} layout="vertical" margin={{ left: 24 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    width={100}
                    fontSize={12}
                  />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Bar
                    dataKey="total"
                    radius={[0, 6, 6, 0]}
                    fill="#2563eb"
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
