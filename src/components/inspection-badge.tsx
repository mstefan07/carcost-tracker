import { Badge } from "@/components/ui/badge";
import { inspectionStatusLabels, type InspectionStatus } from "@/types";

const variants: Record<InspectionStatus, "success" | "warning" | "danger" | "secondary"> = {
  valid: "success",
  dueSoon: "warning",
  overdue: "danger",
  unknown: "secondary"
};

export function InspectionBadge({ status }: { status: InspectionStatus }) {
  return <Badge variant={variants[status]}>{inspectionStatusLabels[status]}</Badge>;
}

