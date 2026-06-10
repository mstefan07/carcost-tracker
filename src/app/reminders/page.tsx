"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { CalendarClock, CheckCircle2, Edit, RotateCcw, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { LoadingState } from "@/components/loading-state";
import { ReminderFormDialog } from "@/components/forms/reminder-form-dialog";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { getReminderStatus } from "@/lib/calculations";
import { formatDate, getVehicleLabel } from "@/lib/utils";
import { useCarStore } from "@/store/use-car-store";
import { reminderTypeLabels, type ReminderStatus } from "@/types";

type Filter = ReminderStatus | "all";

export default function RemindersPage() {
  const {
    vehicles,
    reminders,
    deleteReminder,
    markReminderDone,
    reopenReminder,
    status
  } = useCarStore();
  const [filter, setFilter] = useState<Filter>("all");
  const vehicleMap = new Map(vehicles.map((vehicle) => [vehicle.id, vehicle]));
  const filteredReminders = useMemo(
    () =>
      reminders
        .filter((reminder) => filter === "all" || getReminderStatus(reminder) === filter)
        .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()),
    [filter, reminders]
  );

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal">Termine</h1>
          <p className="text-sm text-muted-foreground">HU, Service, Öl, Reifen, Versicherung und Steuer.</p>
        </div>
        <ReminderFormDialog />
      </div>

      <Card>
        <CardContent className="grid gap-3 pt-4 sm:grid-cols-[1fr_auto] sm:items-center sm:pt-5">
          <Select value={filter} onChange={(event) => setFilter(event.target.value as Filter)}>
            <option value="all">Alle Status</option>
            <option value="open">Offen</option>
            <option value="dueSoon">Bald fällig</option>
            <option value="overdue">Überfällig</option>
            <option value="done">Erledigt</option>
          </Select>
          <p className="text-sm text-muted-foreground">{filteredReminders.length} Termine</p>
        </CardContent>
      </Card>

      {filteredReminders.length === 0 && status === "loading" ? (
        <LoadingState label="Termine werden aus Supabase geladen..." />
      ) : filteredReminders.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="Keine Termine"
          description="Lege Reminder für HU, Service, Ölwechsel oder Versicherung an."
          action={<ReminderFormDialog />}
        />
      ) : (
        <div className="grid gap-3">
          {filteredReminders.map((reminder) => {
            const status = getReminderStatus(reminder);

            return (
              <Card key={reminder.id}>
                <CardContent className="grid gap-4 pt-4 sm:grid-cols-[1fr_auto] sm:items-center sm:pt-5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={status} />
                      <span className="text-sm text-muted-foreground">
                        {reminderTypeLabels[reminder.type]}
                      </span>
                    </div>
                    <p className="mt-2 font-medium">{reminder.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {getVehicleLabel(vehicleMap.get(reminder.vehicleId))} · {formatDate(reminder.dueDate)}
                      {reminder.dueOdometerKm ? ` · ${reminder.dueOdometerKm} km` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-end gap-1">
                    {status === "done" ? (
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Termin wieder öffnen"
                        onClick={() => void reopenReminder(reminder.id)}
                      >
                        <RotateCcw className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Termin erledigen"
                        onClick={() => void markReminderDone(reminder.id)}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </Button>
                    )}
                    <ReminderFormDialog
                      reminder={reminder}
                      trigger={
                        <Button size="icon" variant="ghost" aria-label="Termin bearbeiten">
                          <Edit className="h-4 w-4" />
                        </Button>
                      }
                    />
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="Termin löschen"
                      onClick={() => void deleteReminder(reminder.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
