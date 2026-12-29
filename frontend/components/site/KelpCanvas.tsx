"use client";

import { useEffect, useRef } from "react";

/**
 * Drifting kelp strands drawn on a canvas. The pointer bends them and time sways them.
 * Reduced motion gets one still frame. Everything (RAF loop, listeners) is torn down on unmount.
 */
export default function KelpCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    let width = 0;
    let height = 0;
    let raf = 0;
    const strands = Array.from({ length: 34 }, (_, i) => ({
      x: (i + 0.5) / 34,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 0.6,
      length: 0.45 + Math.random() * 0.5,
      warm: Math.random() > 0.55,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      for (const s of strands) {
        const top = height * (1 - s.length);
        const bottom = height;
        const bend = (pointer.x - 0.5) * 120 * (0.4 + s.length);
        const sway = Math.sin(t * 0.0008 * s.speed + s.phase) * 28;
        const baseX = s.x * width;
        const depth = Math.abs(pointer.y - 0.5) * 0.8 + 0.2;

        ctx.beginPath();
        ctx.moveTo(baseX, bottom);
        const steps = 36;
        for (let k = 1; k <= steps; k++) {
          const f = k / steps;
          const y = bottom - (bottom - top) * f;
          const x = baseX + (sway + bend * f) * Math.sin(f * Math.PI * 0.9 + s.phase * 0.2) * f;
          ctx.lineTo(x, y);
        }
        const color = s.warm ? "201,154,82" : "94,144,136";
        const grad = ctx.createLinearGradient(0, bottom, 0, top);
        grad.addColorStop(0, `rgba(${color},${0.02 + depth * 0.05})`);
        grad.addColorStop(1, `rgba(${color},${0.25 + depth * 0.35})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.2 + s.length * 1.8;
        ctx.lineCap = "round";
        ctx.stroke();
      }
    };

    const frame = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(frame);
    };

    const onPointer = (e: PointerEvent) => {
      pointer.tx = e.clientX / window.innerWidth;
      pointer.ty = e.clientY / window.innerHeight;
    };

    resize();
    if (reduce) {
      draw(0);
    } else {
      raf = requestAnimationFrame(frame);
      window.addEventListener("pointermove", onPointer);
    }
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full" />;
}
