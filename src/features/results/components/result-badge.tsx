import { CheckCircle2, CircleDashed, CircleHelp, Clock3, MinusCircle, Wrench, XCircle } from "lucide-react";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import type { RunResultClass } from "@/services/demo/mock-db";

const config: Record<
  RunResultClass,
  { label: string; variant: BadgeProps["variant"]; icon: typeof CheckCircle2 }
> = {
  Passed: { label: "Passed", variant: "success", icon: CheckCircle2 },
  Failed: { label: "Failed", variant: "destructive", icon: XCircle },
  Pending: { label: "Pending", variant: "warning", icon: Clock3 },
  Incomplete: { label: "Incomplete", variant: "muted", icon: CircleDashed },
  Skipped: { label: "Skipped", variant: "outline", icon: MinusCircle },
  Unknown: { label: "Unknown", variant: "warning", icon: CircleHelp },
  "Tool error": { label: "Tool error", variant: "destructive", icon: Wrench },
};

export function ResultBadge({ result, className }: { result: RunResultClass; className?: string }) {
  const item = config[result];
  const Icon = item.icon;
  return (
    <Badge variant={item.variant} className={className}>
      <Icon className="mr-1 h-3 w-3" />
      {item.label}
    </Badge>
  );
}

