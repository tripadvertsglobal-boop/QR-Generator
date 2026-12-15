"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Wrapper for the landing page's CSS 3D scenes (landing.module.css). Their
 * animations stay paused until the scene scrolls into view and pause again
 * when it leaves, so off-screen loops cost nothing. With `tilt`, a mouse over
 * the scene leans it toward the cursor. Scenes are decorative: the copy beside
 * each one carries the meaning, so they are hidden from assistive tech.
 */
export default function Scene({
  className,
  tilt = false,
  children,
}: {
  className: string;
  tilt?: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.15,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!tilt || !el) return;
    if (!matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;

    let frame = 0;
    const lean = (x: number, y: number) => {
      el.style.setProperty("--tilt-x", `${(-y * 10).toFixed(2)}deg`);
      el.style.setProperty("--tilt-y", `${(x * 14).toFixed(2)}deg`);
    };
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        lean((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(frame);
      lean(0, 0);
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [tilt]);

  return (
    <div ref={ref} className={className} data-inview={inView} aria-hidden="true">
      {children}
    </div>
  );
}
