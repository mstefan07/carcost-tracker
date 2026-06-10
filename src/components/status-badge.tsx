import { Badge } from "@/components/ui/badge";
import type { ReminderStatus } from "@/types";

const labels: Record<ReminderStatus, string> = {
  open: "Offen",
  dueSoon: "Bald fällig",
  overdue: "Überfällig",
  done: "Erledigt"
};

const variants: Record<ReminderStatus, "secondary" | "warning" | "danger" | "success"> = {
  open: "secondary",
  dueSoon: "warning",
  overdue: "danger",
  done: "success"
};

export function StatusBadge({ status }: { status: ReminderStatus }) {
  return <Badge variant={variants[status]}>{labels[status]}</Badge>;
}
