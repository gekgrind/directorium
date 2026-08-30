"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import CoreIntelligence from "./CoreIntelligence";
import { monoFont } from "../fonts";

/**
 * AI Boardroom — the six-member board arranged around the Hive Mind core.
 *
 * Faithful React port of the supplied "AI Boardroom.dc.html" (temp/AI
 * Boardroom Core Intelligence/): same 960×960 stage, node positions,
 * identity colours, float/pulse timings, SVG neural pathways and labels.
 *
 * Integration adjustments only:
 *   - the non-standard CSS `zoom` is replaced by a transform scale driven
 *     by a ResizeObserver, so the stage fits any container responsively
 *   - each member's per-node size factor is baked into its box dimensions
 *     (the source applied it via `zoom` for the same visual result)
 *   - the stage background lives on the outer container so the scaled
 *     stage never shows a hard square edge inside the chamber
 */

const STAGE = 960;

/**
 * The composition's content bounding box: the six members, their labels and
 * the pathway rings occupy roughly x 150–870 / y 140–850 of the 960 stage;
 * the rest is authored margin. Fitting the stage to this box (instead of
 * the full 960) zooms the boardroom into its container — only empty margin
 * is ever clipped by the host's overflow, never a member or label.
 */
const FIT_W = 720;
const FIT_H = 710;

type BoardNode = {
  id: string;
  label: string;
  img: string;
  color: string;
  /** Stage coordinates (center of the node). */
  x: number;
  y: number;
  /** Member size factor from the source composition. */
  size: number;
  floatDuration: string;
  floatDelay: string;
  pulseDuration: string;
};

const BOARD_NODES: BoardNode[] = [
  { id: "claude", label: "Claude", img: "/boardroom/claude.png", color: "#E8D63A", x: 480, y: 250, size: 0.55, floatDuration: "9.2s", floatDelay: "0s", pulseDuration: "2.6s" },
  { id: "grok", label: "Grok", img: "/boardroom/grok.png", color: "#2FE6D0", x: 683, y: 371, size: 0.55, floatDuration: "10.4s", floatDelay: "-1.6s", pulseDuration: "3.1s" },
  { id: "mistral", label: "Mistral", img: "/boardroom/mistral.png", color: "#3E63E8", x: 683, y: 589, size: 0.6, floatDuration: "8.6s", floatDelay: "-3.2s", pulseDuration: "2.4s" },
  { id: "gemini", label: "Gemini", img: "/boardroom/gemini.png", color: "#FF2E8A", x: 480, y: 710, size: 0.55, floatDuration: "9.8s", floatDelay: "-4.4s", pulseDuration: "2.9s" },
  { id: "chatgpt", label: "ChatGPT", img: "/boardroom/chatgpt.png", color: "#22D3EE", x: 277, y: 589, size: 0.6, floatDuration: "11.1s", floatDelay: "-2.1s", pulseDuration: "3.4s" },
  { id: "perplexity", label: "Perplexity", img: "/boardroom/perplexity.png", color: "#9B6CFF", x: 277, y: 371, size: 0.55, floatDuration: "8.9s", floatDelay: "-5.7s", pulseDuration: "2.7s" },
];

/** Per-member pathway dash durations from the source composition. */
const PATHWAY_DURATIONS: Record<string, string> = {
  claude: "5.5s",
  grok: "6.4s",
  mistral: "7.1s",
  gemini: "5.9s",
  chatgpt: "6.8s",
  perplexity: "6.1s",
};

/** Pathways from the Hive Mind to each member, in source stage order. */
const PATHWAYS = BOARD_NODES.map((n) => ({
  to: `${n.x + 160} ${n.y + 160}`,
  stroke: n.color,
  duration: PATHWAY_DURATIONS[n.id],
}));

const MASK =
  "radial-gradient(circle closest-side, #000 50%, transparent 94%)";

export default function AIBoardroom({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const update = () => {
      const r = host.getBoundingClientRect();
      // Fit the content box (not the full stage) inside the container;
      // never upscale past 1 — the brain plates are 300px rasters and
      // stay crisp at or below 1:1.
      setScale(Math.min(1, r.width / FIT_W, r.height / FIT_H));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(host);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={hostRef}
      className={`relative block h-full w-full overflow-hidden bg-[#050B16] ${className ?? ""}`}
      role="img"
      aria-label="AI Boardroom: Claude, Grok, Mistral, Gemini, ChatGPT and Perplexity deliberating around the Hive Mind core"
    >
      <style>{`
        @keyframes br-float { 0%,100% { transform: translate3d(0,-8px,0); } 50% { transform: translate3d(0,8px,0); } }
        @keyframes br-dash { to { stroke-dashoffset: -220; } }
        @keyframes br-pulse { 0%,100% { opacity:.45; } 50% { opacity:1; } }
        @media (prefers-reduced-motion: reduce) {
          .br-stage, .br-stage * { animation: none !important; }
        }
      `}</style>

      <div
        className="br-stage absolute left-1/2 top-1/2"
        style={{
          width: STAGE,
          height: STAGE,
          transform: `translate(-50%, -50%) scale(${scale})`,
          visibility: scale === 0 ? "hidden" : "visible",
        }}
      >
        {/* Ambient chamber glow */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 60% 50% at 50% 45%, rgba(0,120,190,0.16), transparent 70%)",
          }}
        />

        {/* Neural pathways + orbital rings (source coordinates, offset 160) */}
        <svg
          viewBox="160 160 960 960"
          className="pointer-events-none absolute inset-0 h-full w-full"
          style={{ mixBlendMode: "screen" }}
        >
          <g fill="none" strokeLinecap="round">
            {PATHWAYS.map((p) => (
              <path
                key={p.to}
                d={`M640 640 L${p.to}`}
                stroke={p.stroke}
                strokeWidth="1.6"
                opacity="0.5"
                strokeDasharray="5 13"
                style={{ animation: `br-dash ${p.duration} linear infinite` }}
              />
            ))}
            <circle cx="640" cy="640" r="230" stroke="rgba(0,212,255,0.14)" strokeWidth="1" />
            <ellipse cx="640" cy="640" rx="230" ry="82" stroke="rgba(0,212,255,0.10)" strokeWidth="1" />
          </g>
        </svg>

        {/* Hive Mind core */}
        <div className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2">
          <CoreIntelligence
            scale={0.6}
            background="transparent"
            intensity={1.6}
            morph={1.5}
            coreGlow={1.3}
          />
        </div>

        {/* The six members of the board */}
        {BOARD_NODES.map((node) => {
          const box = Math.round(300 * node.size);
          return (
            <div
              key={node.id}
              className="absolute"
              style={{
                left: node.x,
                top: node.y,
                transform: "translate(-50%, -50%)",
              }}
            >
              <div
                className="relative flex items-center justify-center"
                style={{
                  width: box,
                  height: box,
                  animation: `br-float ${node.floatDuration} ease-in-out infinite`,
                  animationDelay: node.floatDelay,
                }}
              >
                <div
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: `radial-gradient(circle, ${node.color}33, transparent 66%)`,
                  }}
                />
                <Image
                  src={node.img}
                  alt={node.label}
                  width={300}
                  height={300}
                  className="relative h-full w-full object-contain"
                  style={{
                    mixBlendMode: "screen",
                    WebkitMaskImage: MASK,
                    maskImage: MASK,
                  }}
                />
                <div
                  className="absolute left-1/2 -translate-x-1/2 rounded-full"
                  style={{
                    bottom: "11%",
                    width: "50%",
                    height: "11%",
                    background: `radial-gradient(ellipse, ${node.color}D9, ${node.color}2E 58%, transparent 72%)`,
                    filter: "blur(3px)",
                  }}
                />
              </div>
              <div
                className="absolute left-1/2 top-full flex -translate-x-1/2 items-center gap-[7px] whitespace-nowrap"
                style={{ marginTop: "-7.3%" }}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{
                    background: node.color,
                    boxShadow: `0 0 8px ${node.color}`,
                    animation: `br-pulse ${node.pulseDuration} ease-in-out infinite`,
                  }}
                />
                <span
                  className={`${monoFont.className} text-sm uppercase tracking-[0.16em] text-white/70`}
                >
                  {node.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
