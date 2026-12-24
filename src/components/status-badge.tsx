import { CheckCircle2, CircleDashed, Clock3, MinusCircle, XCircle } from "lucide-react";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import type { RunStatus } from "@/services/demo/mock-db";

const config: Record<
  RunStatus,
  { label: string; variant: BadgeProps["variant"]; icon: typeof CheckCircle2 }
> = {
  Success: { label: "Success", variant: "success", icon: CheckCircle2 },
  Failed: { label: "Failed", variant: "destructive", icon: XCircle },
  Pending: { label: "Pending", variant: "warning", icon: Clock3 },
  Incomplete: { label: "Incomplete", variant: "muted", icon: CircleDashed },
  Skipped: { label: "Skipped", variant: "outline", icon: MinusCircle },
};

export function StatusBadge({ status, className }: { status: RunStatus; className?: string }) {
  const item = config[status];
  const Icon = item.icon;
  return (
    <Badge variant={item.variant} className={className}>
      <Icon className="mr-1 h-3 w-3" />
      {item.label}
    </Badge>
  );
}

