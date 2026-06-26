import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";

interface StatCardProps {
  label: string;
  value: ReactNode;
  icon: LucideIcon;
  iconColorClass?: string;
  footer?: ReactNode;
  "data-testid"?: string;
}

export function StatCard({ label, value, icon: Icon, iconColorClass = "bg-primary/10 text-primary", footer, "data-testid": testId }: StatCardProps) {
  const [bgClass, textClass] = iconColorClass.split(" ");
  return (
    <Card data-testid={testId}>
      <CardContent className="p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
          </div>
          <div className={`flex items-center justify-center w-10 h-10 rounded-md ${bgClass}`}>
            <Icon className={`w-5 h-5 ${textClass}`} />
          </div>
        </div>
        {footer}
      </CardContent>
    </Card>
  );
}
