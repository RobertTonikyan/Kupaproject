"use client";

import type { PointerEvent, ReactNode } from "react";

type Props = {
  className?: string;
  children: ReactNode;
};

export function SilkHero({ className = "", children }: Props) {
  function handleMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;

    const hero = event.currentTarget;
    const box = hero.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;

    // where the light stands
    hero.style.setProperty("--light-x", `${x}px`);
    hero.style.setProperty("--light-y", `${y}px`);
    // how far the silk is pulled towards the mouse
    hero.style.setProperty("--pull-x", `${(x / box.width - 0.5) * 30}%`);
    hero.style.setProperty("--pull-y", `${(y / box.height - 0.5) * 30}%`);
  }

  function handleLeave(event: PointerEvent<HTMLElement>) {
    event.currentTarget.style.setProperty("--pull-x", "0%");
    event.currentTarget.style.setProperty("--pull-y", "0%");
  }

  return (
    <section
      className={`hero-silk ${className}`}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <div className="silk-pull" aria-hidden>
        <div className="silk silk-back" />
        <div className="silk silk-front" />
      </div>
      <div className="silk-light" aria-hidden />
      {children}
    </section>
  );
}