"use client";

import * as React from "react";

export type CounterFormat = "number" | "bytes" | "compact";

/** A client component cannot receive a function from a server component, so the
 * formatter is selected by name and resolved inside the client boundary. */
function formatValue(n: number, format: CounterFormat): string {
  if (format === "bytes") {
    if (n <= 0) return "0 B";
    const units = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.min(Math.floor(Math.log(n) / Math.log(1024)), units.length - 1);
    return `${(n / 1024 ** i).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
  }
  if (format === "compact") {
    return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
  }
  return new Intl.NumberFormat("en-US").format(Math.round(n));
}

/** Eased count-up used for dashboard metrics. Static when motion is reduced. */
export function Counter({
  value,
  duration = 900,
  format = "number",
}: {
  value: number;
  duration?: number;
  format?: CounterFormat;
}) {
  const [display, setDisplay] = React.useState(0);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(value);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(value * eased);
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return <span suppressHydrationWarning>{formatValue(mounted ? display : value, format)}</span>;
}
