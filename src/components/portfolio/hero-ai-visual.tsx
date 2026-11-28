"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { BrainCircuit, Cpu, Layers, Network } from "lucide-react";

interface HeroAiVisualProps {
  profileImageUrl?: string | null;
  candidateName: string;
}

/**
 * Futuristic AI Engineering Visual:
 * Renders an interactive-feeling glowing orbital neural intelligence core
 * or frames a verified candidate portrait cleanly inside a subtle gradient frame.
 */
export function HeroAiVisual({ profileImageUrl, candidateName }: HeroAiVisualProps) {
  if (profileImageUrl) {
    return (
      <div className="relative flex items-center justify-center">
        <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-indigo-500/25 via-violet-500/15 to-cyan-500/20 blur-2xl" />
        <div className="relative h-72 w-72 overflow-hidden rounded-2xl border border-indigo-500/30 bg-card p-1.5 shadow-2xl sm:h-80 sm:w-80">
          <div className="relative h-full w-full overflow-hidden rounded-xl">
            <Image
              src={profileImageUrl}
              alt={candidateName}
              fill
              className="object-cover"
              priority
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-[320px] w-[320px] items-center justify-center sm:h-[380px] sm:w-[380px]">
      {/* Soft radial glow behind the neural sphere */}
      <div className="absolute inset-4 rounded-full bg-gradient-to-tr from-indigo-600/25 via-violet-500/20 to-sky-500/15 blur-3xl" />

      {/* Outer orbital ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
        className="absolute inset-2 rounded-full border border-dashed border-indigo-400/25"
      >
        <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-indigo-400 shadow-[0_0_12px_rgba(129,140,248,0.8)]" />
        <span className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-violet-400 shadow-[0_0_10px_rgba(167,139,250,0.8)]" />
      </motion.div>

      {/* Inner tilted orbital ring */}
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
        className="absolute inset-10 rounded-full border border-indigo-500/20"
      >
        <span className="absolute top-1/2 -right-1.5 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.8)]" />
      </motion.div>

      {/* Core Sphere */}
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="relative flex h-48 w-48 items-center justify-center rounded-full border border-indigo-400/30 bg-gradient-to-br from-indigo-950/90 via-slate-900/90 to-violet-950/90 shadow-[0_0_60px_rgba(99,102,241,0.22)] backdrop-blur-md sm:h-56 sm:w-56"
      >
        {/* Inner SVG Neural Mesh */}
        <svg
          viewBox="0 0 200 200"
          className="absolute inset-0 h-full w-full opacity-75"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="neuralGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#818cf8" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.3" />
            </linearGradient>
          </defs>
          <g stroke="url(#neuralGrad)" strokeWidth="1.2">
            <line x1="100" y1="40" x2="52" y2="90" />
            <line x1="100" y1="40" x2="148" y2="90" />
            <line x1="52" y1="90" x2="100" y2="100" />
            <line x1="148" y1="90" x2="100" y2="100" />
            <line x1="52" y1="90" x2="70" y2="150" />
            <line x1="148" y1="90" x2="130" y2="150" />
            <line x1="100" y1="100" x2="70" y2="150" />
            <line x1="100" y1="100" x2="130" y2="150" />
            <line x1="70" y1="150" x2="130" y2="150" />
          </g>
          {[
            [100, 40],
            [52, 90],
            [148, 90],
            [100, 100],
            [70, 150],
            [130, 150],
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={idx === 3 ? 5 : 3.5}
              fill={idx === 3 ? "#a5b4fc" : "#818cf8"}
            />
          ))}
        </svg>

        <div className="relative z-10 flex flex-col items-center text-center">
          <BrainCircuit className="h-9 w-9 text-indigo-300" />
          <span className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-indigo-200/80">
            AI · RAG · ML
          </span>
        </div>
      </motion.div>

      {/* Subtle Floating Architecture Badges */}
      <motion.div
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
        className="absolute left-0 top-10 flex items-center gap-1.5 rounded-xl border border-indigo-500/25 bg-card/90 px-3 py-1.5 text-[11px] font-medium text-foreground shadow-lg backdrop-blur-md"
      >
        <Layers className="h-3.5 w-3.5 text-indigo-400" />
        <span>LLM & RAG</span>
      </motion.div>

      <motion.div
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.9 }}
        className="absolute bottom-10 right-0 flex items-center gap-1.5 rounded-xl border border-violet-500/25 bg-card/90 px-3 py-1.5 text-[11px] font-medium text-foreground shadow-lg backdrop-blur-md"
      >
        <Cpu className="h-3.5 w-3.5 text-violet-400" />
        <span>Production ML</span>
      </motion.div>

      <motion.div
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}
        className="absolute bottom-2 left-8 hidden items-center gap-1.5 rounded-xl border border-border bg-card/90 px-2.5 py-1 text-[11px] font-medium text-muted-foreground shadow-md backdrop-blur-md sm:flex"
      >
        <Network className="h-3 w-3 text-sky-400" />
        <span>AI Agents</span>
      </motion.div>
    </div>
  );
}
