import { cn } from "@/lib/utils";

export function Skeleton({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <div aria-hidden className={cn("skeleton", className)} style={style} />;
}

function TextLines({ lines = 3, widths = ["100%", "92%", "64%"] }: { lines?: number; widths?: string[] }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className="h-3 rounded-[3px]" style={{ width: widths[i % widths.length] }} />
      ))}
    </div>
  );
}

/** Shared wrapper: announces loading to assistive technology. */
function LoadingRegion({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

export function PageSkeleton({ label = "Loading page" }: { label?: string }) {
  return (
    <LoadingRegion label={label} className="container-page py-16">
      <Skeleton className="h-3 w-28" />
      <Skeleton className="mt-6 h-12 w-[62%] max-w-xl" />
      <Skeleton className="mt-4 h-4 w-[42%] max-w-md" />
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="panel p-6">
            <Skeleton className="h-8 w-8 rounded-md" />
            <Skeleton className="mt-5 h-4 w-2/3" />
            <div className="mt-4">
              <TextLines lines={3} />
            </div>
          </div>
        ))}
      </div>
    </LoadingRegion>
  );
}

export function DashboardSkeleton({ label = "Loading dashboard" }: { label?: string }) {
  return (
    <LoadingRegion label={label} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="panel p-5">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="mt-4 h-8 w-24" />
            <Skeleton className="mt-3 h-2.5 w-16" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="panel p-6">
          <Skeleton className="h-4 w-36" />
          <div className="mt-6 space-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-4 rounded-md border border-border p-4">
                <Skeleton className="size-9 rounded-md" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-[45%]" />
                  <Skeleton className="h-2.5 w-[28%]" />
                </div>
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
            ))}
          </div>
        </div>
        <div className="panel p-6">
          <Skeleton className="h-4 w-28" />
          <div className="mt-6 space-y-4">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="size-1.5 rounded-full" />
                <Skeleton className="h-2.5 flex-1" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </LoadingRegion>
  );
}

export function HeroSkeleton({ label = "Loading" }: { label?: string }) {
  return (
    <LoadingRegion label={label} className="container-page py-28">
      <Skeleton className="h-3 w-40" />
      <Skeleton className="mt-8 h-16 w-[80%] max-w-3xl" />
      <Skeleton className="mt-3 h-16 w-[55%] max-w-2xl" />
      <Skeleton className="mt-8 h-4 w-[46%] max-w-lg" />
      <div className="mt-10 flex gap-3">
        <Skeleton className="h-12 w-40 rounded-lg" />
        <Skeleton className="h-12 w-36 rounded-lg" />
      </div>
    </LoadingRegion>
  );
}

export function ContextSkeleton({ label = "Loading context" }: { label?: string }) {
  return (
    <LoadingRegion label={label} className="space-y-6">
      <div className="flex items-start justify-between gap-6">
        <div className="flex-1">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-4 h-9 w-[70%]" />
          <Skeleton className="mt-3 h-4 w-[45%]" />
        </div>
        <Skeleton className="h-9 w-28 rounded-md" />
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.7fr_1fr]">
        <div className="panel space-y-4 p-6">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-[94%]" />
          <Skeleton className="h-3 w-[88%]" />
          <Skeleton className="h-3 w-[97%]" />
          <Skeleton className="h-3 w-[60%]" />
        </div>
        <div className="panel space-y-3 p-6">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex justify-between gap-4">
              <Skeleton className="h-2.5 w-20" />
              <Skeleton className="h-2.5 w-24" />
            </div>
          ))}
        </div>
      </div>
    </LoadingRegion>
  );
}

export function GraphSkeleton({ label = "Loading context graph" }: { label?: string }) {
  return (
    <LoadingRegion label={label} className="panel relative h-[560px] overflow-hidden">
      <div className="absolute inset-0 opacity-40">
        {[
          [18, 30],
          [42, 22],
          [66, 36],
          [30, 62],
          [58, 70],
          [82, 58],
          [12, 74],
        ].map(([x, y], i) => (
          <div
            key={i}
            className="skeleton absolute size-3 rounded-full"
            style={{ left: `${x}%`, top: `${y}%` }}
          />
        ))}
      </div>
      <div className="absolute bottom-6 left-6 space-y-2">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-2.5 w-24" />
      </div>
    </LoadingRegion>
  );
}

export function DocumentSkeleton({ label = "Loading documents" }: { label?: string }) {
  return (
    <LoadingRegion label={label} className="space-y-3">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-4 rounded-lg border border-border bg-surface p-4">
          <Skeleton className="size-9 rounded-md" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-[38%]" />
            <Skeleton className="h-2.5 w-[22%]" />
          </div>
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      ))}
    </LoadingRegion>
  );
}

export function SearchSkeleton({ label = "Searching" }: { label?: string }) {
  return (
    <LoadingRegion label={label} className="space-y-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-3.5 w-[40%]" />
            <Skeleton className="h-4 w-12 rounded-full" />
          </div>
          <div className="mt-3">
            <TextLines lines={2} />
          </div>
        </div>
      ))}
    </LoadingRegion>
  );
}

export function ActivitySkeleton({ label = "Loading activity" }: { label?: string }) {
  return (
    <LoadingRegion label={label} className="space-y-0">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex gap-4 border-b border-border py-4 last:border-0">
          <Skeleton className="mt-1 size-2 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-[46%]" />
            <Skeleton className="h-2.5 w-[24%]" />
          </div>
          <Skeleton className="h-2.5 w-14" />
        </div>
      ))}
    </LoadingRegion>
  );
}

export function TableSkeleton({ rows = 6, columns = 5, label = "Loading table" }: { rows?: number; columns?: number; label?: string }) {
  return (
    <LoadingRegion label={label} className="panel overflow-hidden">
      <div className="flex gap-4 border-b border-border bg-white/[0.02] px-4 py-3">
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton key={i} className="h-2.5 flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex items-center gap-4 border-b border-border px-4 py-4 last:border-0">
          {Array.from({ length: columns }).map((_, c) => (
            <Skeleton key={c} className="h-3 flex-1" />
          ))}
        </div>
      ))}
    </LoadingRegion>
  );
}

export function IntegrationSkeleton({ label = "Loading integrations" }: { label?: string }) {
  return (
    <LoadingRegion label={label} className="grid gap-4 md:grid-cols-2">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="panel p-5">
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-2.5 w-16" />
            </div>
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
          <Skeleton className="mt-5 h-2.5 w-full" />
          <Skeleton className="mt-2 h-2.5 w-3/4" />
        </div>
      ))}
    </LoadingRegion>
  );
}

export function APIConsoleSkeleton({ label = "Loading API console" }: { label?: string }) {
  return (
    <LoadingRegion label={label} className="space-y-4">
      <Skeleton className="h-11 w-full rounded-md" />
      <div className="panel space-y-3 p-5 font-mono">
        {["w-[38%]", "w-[62%]", "w-[48%]", "w-[72%]", "w-[30%]"].map((w, i) => (
          <Skeleton key={i} className={cn("h-2.5 rounded-[3px]", w)} />
        ))}
      </div>
    </LoadingRegion>
  );
}

export function SettingsSkeleton({ label = "Loading settings" }: { label?: string }) {
  return (
    <LoadingRegion label={label} className="space-y-6">
      <div className="panel p-6">
        <Skeleton className="h-3 w-28" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-2.5 w-20" />
              <Skeleton className="h-10 w-full rounded-md" />
            </div>
          ))}
        </div>
      </div>
      <div className="panel p-6">
        <Skeleton className="h-3 w-32" />
        <div className="mt-6 space-y-3">
          <Skeleton className="h-10 w-full rounded-md" />
          <Skeleton className="h-10 w-full rounded-md" />
        </div>
      </div>
    </LoadingRegion>
  );
}

export { TextLines };
