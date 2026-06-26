import { Badge } from "@/components/ui/badge";

interface PriorityBadgeProps {
  priority: string;
  showLabel?: boolean;
}

export function PriorityBadge({ priority, showLabel = false }: PriorityBadgeProps) {
  const variant = priority === "high" ? "destructive" : priority === "medium" ? "secondary" : "outline";
  return (
    <Badge variant={variant}>
      {priority}{showLabel ? " priority" : ""}
    </Badge>
  );
}
