import { TableSkeleton } from "@/components/ui/skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-8 w-44" />
      <Skeleton className="h-14 w-full rounded-lg" />
      <TableSkeleton rows={5} columns={3} label="Loading context records" />
    </div>
  );
}
