import { SearchSkeleton, Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-52" />
      <div className="grid gap-4 xl:grid-cols-[1fr_290px]">
        <div className="panel p-4">
          <SearchSkeleton label="Preparing the assistant" />
          <Skeleton className="mt-4 h-24 w-full rounded-lg" />
        </div>
        <div className="space-y-3">
          <Skeleton className="h-32 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}
