"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Download, Edit, ReceiptText, Trash2 } from "lucide-react";
import { CategoryBadge } from "@/components/category-badge";
import { EmptyState } from "@/components/empty-state";
import { ExpenseFormDialog } from "@/components/forms/expense-form-dialog";
import { LoadingState } from "@/components/loading-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { filterExpensesByCategory } from "@/lib/calculations";
import { downloadTextFile } from "@/lib/download";
import { createExpensesCsv } from "@/lib/export";
import { formatCurrency, formatDate, getVehicleLabel } from "@/lib/utils";
import { useCarStore } from "@/store/use-car-store";
import { expenseCategories, expenseCategoryLabels, type ExpenseCategory } from "@/types";

export default function ExpensesPage() {
  const { vehicles, expenses, deleteExpense, status } = useCarStore();
  const [category, setCategory] = useState<ExpenseCategory | "Alle">("Alle");
  const vehicleMap = new Map(vehicles.map((vehicle) => [vehicle.id, vehicle]));
  const filteredExpenses = useMemo(
    () =>
      filterExpensesByCategory(expenses, category).sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      ),
    [category, expenses]
  );

  function exportCsv() {
    downloadTextFile(
      "carcost-expenses.csv",
      createExpensesCsv(filteredExpenses, vehicles),
      "text/csv"
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal">Ausgaben</h1>
          <p className="text-sm text-muted-foreground">Kosten erfassen, filtern und exportieren.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={exportCsv} disabled={filteredExpenses.length === 0}>
            <Download className="h-4 w-4" />
            CSV
          </Button>
          <ExpenseFormDialog />
        </div>
      </div>

      <Card>
        <CardContent className="grid gap-3 pt-4 sm:grid-cols-[1fr_auto] sm:items-center sm:pt-5">
          <Select value={category} onChange={(event) => setCategory(event.target.value as ExpenseCategory | "Alle")}>
            <option value="Alle">Alle Kategorien</option>
            {expenseCategories.map((item) => (
              <option key={item} value={item}>
                {expenseCategoryLabels[item]}
              </option>
            ))}
          </Select>
          <p className="text-sm text-muted-foreground">
            {filteredExpenses.length} Einträge ·{" "}
            {formatCurrency(filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0))}
          </p>
        </CardContent>
      </Card>

      {filteredExpenses.length === 0 && status === "loading" ? (
        <LoadingState label="Ausgaben werden aus Supabase geladen..." />
      ) : filteredExpenses.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title="Keine Ausgaben"
          description="Erfasse Tanken, Steuer, Versicherung, Service oder andere Kosten."
          action={<ExpenseFormDialog />}
        />
      ) : (
        <div className="grid gap-3">
          {filteredExpenses.map((expense) => (
            <Card key={expense.id}>
              <CardContent className="grid gap-4 pt-4 sm:grid-cols-[1fr_auto] sm:items-center sm:pt-5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <CategoryBadge category={expense.category} />
                    <span className="text-sm text-muted-foreground">{formatDate(expense.date)}</span>
                  </div>
                  <p className="mt-2 truncate font-medium">{getVehicleLabel(vehicleMap.get(expense.vehicleId))}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {[expense.vendor, expense.odometerKm ? `${expense.odometerKm} km` : undefined, expense.notes]
                      .filter(Boolean)
                      .join(" · ") || "Keine Details"}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <p className="text-xl font-semibold">{formatCurrency(expense.amount)}</p>
                  <div className="flex gap-1">
                    <ExpenseFormDialog
                      expense={expense}
                      trigger={
                        <Button size="icon" variant="ghost" aria-label="Ausgabe bearbeiten">
                          <Edit className="h-4 w-4" />
                        </Button>
                      }
                    />
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="Ausgabe löschen"
                      onClick={() => void deleteExpense(expense.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </motion.div>
  );
}
