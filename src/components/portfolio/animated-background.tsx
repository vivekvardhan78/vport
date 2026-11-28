"use client";

import * as React from "react";
import { motion } from "framer-motion";

/**
 * Multi-layered, lag-free AI product background:
 * 1. Deep navy / midnight blue radial lighting
 * 2. Soft blue-violet ambient gradient orbs
 * 3. Low-opacity architectural fine grid
 * 4. Subtle, GPU-friendly floating particles (respects prefers-reduced-motion & tab visibility)
 */
export function AnimatedBackground() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animationFrameId = 0;
    let isVisible = !document.hidden;

    const setSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    setSize();

    const handleVisibility = () => {
      isVisible = !document.hidden;
    };

    window.addEventListener("resize", setSize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    // Lightweight particle count for zero lag across laptops & mobile
    const count = Math.min(28, Math.max(12, Math.floor(window.innerWidth / 65)));
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      r: Math.random() * 1.4 + 0.7,
      alpha: Math.random() * 0.35 + 0.15,
    }));

    let lastTime = 0;
    const render = (time: number) => {
      animationFrameId = requestAnimationFrame(render);
      // Throttle to ~30fps for ultra-smooth, zero-CPU-spike background motion
      if (!isVisible || time - lastTime < 32) return;
      lastTime = time;

      const isDark = document.documentElement.classList.contains("dark");
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? `rgba(129, 140, 248, ${p.alpha})`
          : `rgba(79, 70, 229, ${p.alpha * 0.65})`;
        ctx.fill();
      }
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", setSize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background"
    >
      {/* Layer 1: Radial midnight-blue & violet atmospheric lighting */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-15%,rgba(99,102,241,0.16),transparent)] dark:bg-[radial-gradient(ellipse_80%_60%_at_50%_-15%,rgba(99,102,241,0.22),transparent)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_30%,rgba(139,92,246,0.08),transparent_45%)] dark:bg-[radial-gradient(circle_at_85%_30%,rgba(139,92,246,0.12),transparent_45%)]" />

      {/* Layer 2: Large blurred ambient light orbs */}
      <motion.div
        animate={{
          x: [0, 30, -15, 0],
          y: [0, -20, 15, 0],
        }}
        transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-48 right-[-8%] h-[540px] w-[540px] rounded-full bg-indigo-500/10 blur-[110px] dark:bg-indigo-500/15"
      />
      <motion.div
        animate={{
          x: [0, -25, 20, 0],
          y: [0, 25, -15, 0],
        }}
        transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-[-20%] left-[-8%] h-[480px] w-[480px] rounded-full bg-violet-500/10 blur-[110px] dark:bg-violet-500/15"
      />

      {/* Layer 3: Fine architectural grid */}
      <div className="absolute inset-0 bg-fine-grid [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_85%)]" />

      {/* Layer 4: Subtle floating particles */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
