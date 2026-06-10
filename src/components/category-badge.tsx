import { Badge } from "@/components/ui/badge";
import { expenseCategoryLabels, type ExpenseCategory } from "@/types";

const variantByCategory: Partial<
  Record<ExpenseCategory, "info" | "warning" | "success" | "danger" | "secondary">
> = {
  fuel: "info",
  insurance: "warning",
  tax: "secondary",
  inspection: "success",
  repair: "danger",
  service: "success",
  tires: "warning",
  care: "info",
  parking: "secondary",
  financing: "warning"
};

export function CategoryBadge({ category }: { category: ExpenseCategory }) {
  return <Badge variant={variantByCategory[category] ?? "secondary"}>{expenseCategoryLabels[category]}</Badge>;
}
