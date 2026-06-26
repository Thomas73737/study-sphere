import { Skeleton } from "@/components/ui/skeleton";

interface PageSkeletonProps {
  layout: "grid" | "list";
  count?: number;
  columns?: string;
  itemHeight?: string;
}

export function PageSkeleton({ layout, count = 4, columns = "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4", itemHeight = "h-28" }: PageSkeletonProps) {
  return (
    <div className="p-6 space-y-6">
      <Skeleton className="h-8 w-48" />
      <div className={layout === "grid" ? `grid ${columns} gap-4` : "space-y-3"}>
        {Array.from({ length: count }).map((_, i) => (
          <Skeleton key={i} className={itemHeight} />
        ))}
      </div>
    </div>
  );
}
