"use client";

import { useState } from "react";
import { BookOpen, Video } from "lucide-react";
import type { ConceptEdge, ConceptNode } from "@/lib/api";
import { wikipediaUrl, youtubeSearchUrl } from "@/lib/links";

const SIZE = 420;
const CENTER = SIZE / 2;
const RADIUS = 150;

export default function ConceptMapView({
  center,
  nodes,
  edges,
}: {
  center: string;
  nodes: ConceptNode[];
  edges: ConceptEdge[];
}) {
  const [selected, setSelected] = useState<string | null>(null);

  const positions = new Map<string, { x: number; y: number }>();
  nodes.forEach((n, i) => {
    const angle = (2 * Math.PI * i) / nodes.length - Math.PI / 2;
    positions.set(n.id, { x: CENTER + RADIUS * Math.cos(angle), y: CENTER + RADIUS * Math.sin(angle) });
  });

  const satelliteEdges = edges.filter(
    (e) => positions.has(e.source) && positions.has(e.target) && e.source !== e.target
  );

  const selectedNode = nodes.find((n) => n.id === selected);

  return (
    <div className="flex flex-col gap-5">
      <div className="mx-auto w-full max-w-md">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full">
          {nodes.map((n) => {
            const p = positions.get(n.id)!;
            return (
              <line
                key={`c-${n.id}`}
                x1={CENTER}
                y1={CENTER}
                x2={p.x}
                y2={p.y}
                stroke="var(--cream-2)"
                strokeOpacity={0.25}
                strokeWidth={1}
              />
            );
          })}
          {satelliteEdges.map((e, i) => {
            const s = positions.get(e.source)!;
            const t = positions.get(e.target)!;
            return (
              <line
                key={`e-${i}`}
                x1={s.x}
                y1={s.y}
                x2={t.x}
                y2={t.y}
                stroke="var(--tide)"
                strokeOpacity={0.35}
                strokeWidth={1}
                strokeDasharray="3 3"
              />
            );
          })}

          <circle cx={CENTER} cy={CENTER} r={44} fill="var(--gold)" fillOpacity={0.15} stroke="var(--gold)" />
          <foreignObject x={CENTER - 40} y={CENTER - 40} width={80} height={80}>
            <div className="flex h-full w-full items-center justify-center text-center font-serif italic text-xs text-gold px-1">
              {center}
            </div>
          </foreignObject>

          {nodes.map((n) => {
            const p = positions.get(n.id)!;
            const isSelected = selected === n.id;
            return (
              <g
                key={n.id}
                onClick={() => setSelected(n.id)}
                className="cursor-pointer"
                style={{ transform: `translate(${p.x}px, ${p.y}px)` }}
              >
                <circle
                  r={30}
                  fill={isSelected ? "var(--tide)" : "var(--ink-2)"}
                  fillOpacity={isSelected ? 0.35 : 1}
                  stroke={isSelected ? "var(--tide)" : "var(--cream-0)"}
                  strokeOpacity={isSelected ? 1 : 0.2}
                />
                <foreignObject x={-38} y={-38} width={76} height={76}>
                  <div className="flex h-full w-full items-center justify-center text-center text-[0.62rem] leading-tight text-cream-0 px-1">
                    {n.label}
                  </div>
                </foreignObject>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="min-h-[4.5rem] rounded-xl border border-cream-0/10 bg-ink-2 px-4 py-3">
        {selectedNode ? (
          <>
            <p className="label text-tide mb-1">{selectedNode.label}</p>
            <p className="text-sm text-cream-1 leading-relaxed">{selectedNode.summary}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={wikipediaUrl(selectedNode.label)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-cream-0/15 px-3 py-1.5 text-xs text-cream-1 hover:border-gold/40 hover:text-gold transition-colors"
              >
                <BookOpen className="h-3.5 w-3.5" /> Read on Wikipedia
              </a>
              <a
                href={youtubeSearchUrl(selectedNode.label)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-coral/30 bg-coral/5 px-3 py-1.5 text-xs text-coral hover:bg-coral/15 hover:border-coral/50 transition-colors"
              >
                <Video className="h-3.5 w-3.5" /> Watch videos
              </a>
            </div>
          </>
        ) : (
          <p className="text-sm text-cream-2">Tap a concept to read more about how it connects to {center}.</p>
        )}
      </div>
    </div>
  );
}
