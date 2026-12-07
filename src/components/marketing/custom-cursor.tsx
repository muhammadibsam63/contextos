"use client";

import * as React from "react";

/**
 * Pointer-following cursor layer for the public site.
 *
 * Root cause of the "stuck" cursor:
 * - The ring position was driven from a `requestAnimationFrame` loop. When that
 *   loop is throttled or paused (background tab, heavy main-thread work, browser
 *   frame heuristics), the ring froze at its last coordinates while the page
 *   kept working, which reads as a cursor stuck in one spot.
 * - This version writes both layers synchronously from the real `pointermove`
 *   `clientX/clientY`, so coordinates can never lag or freeze. Easing applies
 *   to the ring's scale only, via CSS, so no frame loop owns the position.
 * - Both elements are `position: fixed`, so scroll position cannot offset them,
 *   and no ancestor transform participates in their placement.
 * - Tracking is skipped on coarse pointers and under reduced motion. The native
 *   cursor is hidden only once a real pointer position has been received, so a
 *   script failure can never leave the site without a cursor. Text fields keep
 *   the native caret cursor.
 */
export function CustomCursor() {
  const ringRef = React.useRef<HTMLDivElement>(null);
  const dotRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const fineQuery = window.matchMedia("(pointer: fine)");
    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    const HALF = 14;
    let active = false;
    let visible = false;

    const show = () => {
      if (visible) return;
      visible = true;
      ring.classList.add("is-visible");
      dot.classList.add("is-visible");
    };

    const hide = () => {
      if (!visible) return;
      visible = false;
      ring.classList.remove("is-visible", "is-interactive", "is-text", "is-down");
      dot.classList.remove("is-visible");
    };

    /** Place both layers on real viewport coordinates, synchronously. */
    const place = (x: number, y: number) => {
      ring.style.transform = `translate3d(${x - HALF}px, ${y - HALF}px, 0)`;
      dot.style.transform = `translate3d(${x - 2}px, ${y - 2}px, 0)`;
    };

    const isTextField = (el: Element | null) =>
      !!el?.closest("input, textarea, select, [contenteditable='true'], [contenteditable='']");

    const isInteractive = (el: Element | null) =>
      !!el?.closest(
        "a, button, [role='button'], summary, label, [data-cursor='grow'], [data-cursor='link']",
      );

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      place(event.clientX, event.clientY);

      const target = event.target instanceof Element ? event.target : null;
      const text = isTextField(target);
      ring.classList.toggle("is-text", text);
      ring.classList.toggle("is-interactive", !text && isInteractive(target));
      show();
    };

    const onPointerDown = () => ring.classList.add("is-down");
    const onPointerUp = () => ring.classList.remove("is-down");

    const onPointerOut = (event: PointerEvent) => {
      // Hide only when the pointer leaves the document, not between elements.
      if (event.relatedTarget) return;
      hide();
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") hide();
    };

    const activate = () => {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerdown", onPointerDown, { passive: true });
      window.addEventListener("pointerup", onPointerUp, { passive: true });
      window.addEventListener("pointerout", onPointerOut, { passive: true });
      window.addEventListener("blur", onPointerUp);
      document.addEventListener("visibilitychange", onVisibility);
      document.documentElement.dataset.customCursor = "on";
    };

    const deactivate = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("blur", onPointerUp);
      document.removeEventListener("visibilitychange", onVisibility);
      hide();
      delete document.documentElement.dataset.customCursor;
      ring.style.transform = "";
      dot.style.transform = "";
    };

    const sync = () => {
      const enabled = fineQuery.matches && !reduceQuery.matches;
      if (enabled && !active) {
        active = true;
        activate();
        return;
      }
      if (!enabled && active) {
        active = false;
        deactivate();
      }
    };

    sync();
    fineQuery.addEventListener("change", sync);
    reduceQuery.addEventListener("change", sync);

    return () => {
      fineQuery.removeEventListener("change", sync);
      reduceQuery.removeEventListener("change", sync);
      if (active) {
        active = false;
        deactivate();
      }
      delete document.documentElement.dataset.customCursor;
      ring.style.transform = "";
      dot.style.transform = "";
    };
  }, []);

  return (
    <div aria-hidden className="omega-cursor pointer-events-none fixed inset-0 z-[90]">
      <div ref={ringRef} className="omega-cursor-ring fixed left-0 top-0 size-7">
        <span
          className="omega-cursor-ring-visual absolute inset-0 rounded-full border border-[#FFD166]/65"
          style={{
            boxShadow:
              "0 0 18px -2px rgba(255,121,57,0.55), inset 0 0 10px rgba(255,209,102,0.12)",
          }}
        />
      </div>
      <div
        ref={dotRef}
        className="omega-cursor-dot fixed left-0 top-0 size-1 rounded-full bg-[#FFD166]"
        style={{ boxShadow: "0 0 8px 1px rgba(255,209,102,0.65)" }}
      />
    </div>
  );
}

/** Hairline reading-progress rail pinned to the top of the marketing surface. */
export function ScrollProgress() {
  const barRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div aria-hidden className="fixed inset-x-0 top-0 z-[70] h-px bg-transparent">
      <div
        ref={barRef}
        className="h-px origin-left bg-[linear-gradient(90deg,#FFD166,#FF5722_55%,#F43F83)]"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
