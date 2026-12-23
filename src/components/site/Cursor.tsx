"use client";

import { useEffect, useRef } from "react";

/**
 * Halo para pantallas con mouse. La flecha normal del sistema queda siempre
 * visible (respeta el tamaño de cursor que cada persona tenga configurado),
 * y sobre enlaces y botones aparece un anillo suave que la rodea para que se
 * note qué se puede presionar. Hace un pulso al hacer clic.
 * No aparece sobre las tarjetas de modalidad (tienen su propio "Ver") ni sobre
 * los campos de texto.
 */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const pos = { x: -100, y: -100 };
    const ringPos = { ...pos };
    let active = false;
    let pressed = false;
    let raf = 0;
    let scale = 0.4;

    const loop = () => {
      const r = ring.current;
      if (r) {
        const k = reduce ? 1 : 0.35;
        ringPos.x += (pos.x - ringPos.x) * k;
        ringPos.y += (pos.y - ringPos.y) * k;
        const target = !active ? 0.4 : pressed ? 0.8 : 1;
        scale += (target - scale) * 0.2;
        r.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%) scale(${scale})`;
        r.style.opacity = active ? "1" : "0";
      }
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: MouseEvent) => {
      const first = pos.x < 0;
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (first) {
        ringPos.x = pos.x;
        ringPos.y = pos.y;
      }
      const t = e.target as HTMLElement;
      active =
        !t.closest("input, textarea, select, [data-mcard]") &&
        !!t.closest("a, button, label, [role='button']");
    };
    const onLeave = () => (active = false);
    const onDown = () => (pressed = true);
    const onUp = () => (pressed = false);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  return (
    <div
      ref={ring}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[95] h-12 w-12 rounded-full border-2 border-stone bg-taupe/20 opacity-0 shadow-[0_0_0_1px_rgba(255,255,255,0.6)] transition-opacity duration-200 will-change-transform"
    />
  );
}
