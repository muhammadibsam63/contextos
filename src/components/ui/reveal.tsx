"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Reveals children when scrolled into view.
 *
 * Content is rendered visible on the server: the hidden state is only armed
 * after mount, and only for blocks that start below the fold. That keeps the
 * copy available without JavaScript and avoids a blocking flash of invisible
 * content, while below-fold sections still animate in.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = "div",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "li" | "article";
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [state, setState] = React.useState<"ssr" | "hidden" | "visible">("ssr");

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setState("visible");
      return;
    }

    const rect = node.getBoundingClientRect();
    const belowFold = rect.top > window.innerHeight * 0.94;
    setState(belowFold ? "hidden" : "visible");

    if (!belowFold) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setState("visible");
            observer.disconnect();
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const Component = Tag as React.ElementType;
  return (
    <Component
      ref={ref}
      className={cn(
        state === "hidden" && "reveal",
        state === "visible" && "reveal is-visible",
        className,
      )}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Component>
  );
}
