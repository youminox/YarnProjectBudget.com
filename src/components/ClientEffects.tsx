"use client";

import { useEffect } from "react";

export default function ClientEffects() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let observer: IntersectionObserver | null = null;
    const nodes = document.querySelectorAll<HTMLElement>("[data-reveal]");
    if (nodes.length > 0 && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("opacity-100", "translate-y-0");
              observer?.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.08 }
      );
      nodes.forEach((n) => observer?.observe(n));
    }
    return () => observer?.disconnect();
  }, []);

  return null;
}
