"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export interface CinematicBackgroundProps {
  /** Poster shown immediately, before and instead of the video. */
  poster?: string;
  /** Optional looping brand film. Both sources are probed before use. */
  webmSrc?: string;
  mp4Src?: string;
  className?: string;
  /** Overall opacity of the moving canvas layer. */
  intensity?: number;
  /** Disable the canvas layer entirely (static poster only). */
  staticOnly?: boolean;
}

type VideoState = "probing" | "ready" | "unavailable";

/**
 * Full-bleed cinematic background.
 *
 * Layer order: poster → WebGL-free canvas universe → brand film (when the asset
 * exists) → colour grade + vignette. The canvas layer is the guaranteed visual,
 * so the hero never depends on a media file being present. Playback pauses when
 * the section leaves the viewport and honours `prefers-reduced-motion`.
 */
export function CinematicBackground({
  poster = "/media/hero/poster.jpg",
  webmSrc = "/media/hero/contextos-hero.webm",
  mp4Src = "/media/hero/contextos-hero.mp4",
  className,
  intensity = 1,
  staticOnly = false,
}: CinematicBackgroundProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [video, setVideo] = React.useState<VideoState>("probing");

  /* Probe for a real video asset once per session, only when the owner has
     published one (NEXT_PUBLIC_HERO_VIDEO=1). Without the flag no request is
     made, so a missing asset never produces a console 404. */
  React.useEffect(() => {
    if (staticOnly || process.env.NEXT_PUBLIC_HERO_VIDEO !== "1") {
      setVideo("unavailable");
      return;
    }
    let cancelled = false;
    const key = "contextos.hero.video";
    if (typeof sessionStorage !== "undefined" && sessionStorage.getItem(key) === "none") {
      setVideo("unavailable");
      return;
    }
    (async () => {
      try {
        const res = await fetch(webmSrc, { method: "HEAD", cache: "no-store" });
        const type = res.headers.get("content-type") ?? "";
        const ok = res.ok && type.startsWith("video/");
        if (cancelled) return;
        setVideo(ok ? "ready" : "unavailable");
        if (!ok) sessionStorage.setItem(key, "none");
      } catch {
        if (!cancelled) setVideo("unavailable");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [webmSrc, staticOnly]);

  /* Animated cinematic universe. */
  React.useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap || staticOnly) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let visible = true;

    const stars = Array.from({ length: 110 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.3 + Math.random() * 1.5,
      speed: 0.00008 + Math.random() * 0.00022,
      drift: (Math.random() - 0.5) * 0.0004,
      hue: Math.random(),
      phase: Math.random() * Math.PI * 2,
    }));

    const streams = Array.from({ length: 7 }, (_, i) => ({
      radius: 0.22 + i * 0.1,
      tilt: 0.16 + (i % 3) * 0.14,
      speed: 0.00012 * (i % 2 === 0 ? 1 : -1.35),
      offset: Math.random() * Math.PI * 2,
      opacity: 0.1 + (i % 3) * 0.05,
    }));

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.6);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduced) draw(0);
    };

    const glow = (x: number, y: number, r: number, rgb: string, alpha: number) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${rgb},${alpha})`);
      g.addColorStop(0.55, `rgba(${rgb},${alpha * 0.28})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      // volumetric warm light pools
      glow(width * 0.28, height * 0.32, Math.max(width, height) * 0.52, "255,87,34", 0.3);
      glow(width * 0.78, height * 0.24, Math.max(width, height) * 0.44, "244,63,131", 0.2);
      glow(width * 0.6, height * 0.92, Math.max(width, height) * 0.56, "135,55,168", 0.24);

      const cx = width * 0.68;
      const cy = height * 0.47;
      const base = Math.min(width, height) * 0.42;

      // orbital knowledge rings
      ctx.save();
      ctx.translate(cx, cy);
      streams.forEach((ring, i) => {
        const angle = time * ring.speed + ring.offset;
        ctx.save();
        ctx.rotate(angle);
        ctx.scale(1, ring.tilt);
        ctx.beginPath();
        ctx.arc(0, 0, base * ring.radius * 2.1, 0, Math.PI * 2);
        const grad = ctx.createLinearGradient(-base, 0, base, 0);
        grad.addColorStop(0, `rgba(255,209,102,${ring.opacity * 0.9})`);
        grad.addColorStop(0.5, `rgba(255,87,34,${ring.opacity})`);
        grad.addColorStop(1, `rgba(244,63,131,${ring.opacity * 0.2})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = i === 0 ? 1.1 : 0.7;
        ctx.stroke();
        ctx.restore();
      });
      ctx.restore();

      // central core halo
      glow(cx, cy, base * 1.05, "255,209,102", 0.11);
      glow(cx, cy, base * 0.5, "255,121,57", 0.13);

      // particles drifting through the field
      for (const s of stars) {
        const px = ((s.x + time * s.speed + s.phase * 0.01) % 1) * width;
        const py = ((s.y + time * s.drift) % 1 + 1) % 1 * height;
        const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(time * 0.0009 + s.phase));
        const rgb = s.hue > 0.72 ? "255,209,102" : s.hue > 0.4 ? "255,121,57" : "255,180,150";
        ctx.beginPath();
        ctx.fillStyle = `rgba(${rgb},${0.45 * twinkle})`;
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // fine connecting filaments around the core
      ctx.strokeStyle = "rgba(255,236,214,0.09)";
      ctx.lineWidth = 0.6;
      for (let i = 0; i < 9; i += 1) {
        const a = (i / 9) * Math.PI * 2 + time * 0.00008;
        const endX = cx + Math.cos(a) * base * 1.5;
        const endY = cy + Math.sin(a) * base * 0.95;
        const midX = (cx + endX) / 2 + Math.cos(a + 1.2) * base * 0.22;
        const midY = (cy + endY) / 2 + Math.sin(a + 1.2) * base * 0.22;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo(midX, midY, endX, endY);
        ctx.stroke();
        ctx.beginPath();
        ctx.fillStyle = "rgba(255,209,102,0.55)";
        ctx.arc(endX, endY, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (!visible) return;
      draw(now);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    if (reduced) {
      draw(0);
    } else {
      frame = requestAnimationFrame(loop);
    }

    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible && !reduced) {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(loop);
      }
    });
    io.observe(wrap);

    const onVisibility = () => {
      visible = document.visibilityState === "visible";
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [staticOnly]);

  return (
    <div ref={wrapRef} aria-hidden className={cn("absolute inset-0 overflow-hidden bg-[#090909]", className)}>
      <Image
        src={poster}
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover opacity-[0.62]"
        style={{ objectPosition: "center 46%" }}
      />

      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full mix-blend-screen"
        style={{ opacity: 0.85 * intensity }}
      />

      {video === "ready" && (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-[1400ms] data-[ready=true]:opacity-100"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={poster}
          onCanPlay={(e) => {
            e.currentTarget.dataset.ready = "true";
          }}
          onError={() => setVideo("unavailable")}
        >
          <source src={webmSrc} type="video/webm" />
          <source src={mp4Src} type="video/mp4" />
        </video>
      )}

      {/* colour grade: warm lift, deep edges, readable left column */}
      <div className="absolute inset-0 bg-[radial-gradient(130%_100%_at_50%_0%,transparent_8%,rgba(9,9,9,0.42)_58%,#090909_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(9,9,9,0.94)_0%,rgba(9,9,9,0.74)_36%,rgba(9,9,9,0.18)_70%,rgba(9,9,9,0.55)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_18%_20%,rgba(255,87,34,0.13),transparent_70%)] mix-blend-screen" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-bg to-transparent" />
      <div className="noise absolute inset-0" />
    </div>
  );
}
