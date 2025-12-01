import { cn } from "@/lib/utils";
import { ProjectStatus, PaymentStatus, PROJECT_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/types/database";

interface StatusBadgeProps {
  status: ProjectStatus | PaymentStatus;
  type: "project" | "payment";
}

export function StatusBadge({ status, type }: StatusBadgeProps) {
  const label = type === "project" 
    ? PROJECT_STATUS_LABELS[status as ProjectStatus] 
    : PAYMENT_STATUS_LABELS[status as PaymentStatus];

  const colors = {
    // Project status
    em_andamento: "bg-primary/10 text-primary border-primary/20",
    entregue: "bg-success/10 text-success border-success/20",
    manutencao: "bg-warning/10 text-warning border-warning/20",
    cancelado: "bg-destructive/10 text-destructive border-destructive/20",
    // Payment status
    pago: "bg-success/10 text-success border-success/20",
    pendente: "bg-warning/10 text-warning border-warning/20",
    atrasado: "bg-destructive/10 text-destructive border-destructive/20",
    parcialmente_pago: "bg-primary/10 text-primary border-primary/20",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        colors[status]
      )}
    >
      {label}
    </span>
  );
}
