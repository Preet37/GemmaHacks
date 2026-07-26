"use client";

import { ListChecks, Share2, Map as MapIcon } from "lucide-react";

export default function ExploreChips({
  onQuiz,
  onMap,
  onPlan,
}: {
  onQuiz: () => void;
  onMap: () => void;
  onPlan: () => void;
}) {
  const chips = [
    { label: "Quiz me", icon: ListChecks, onClick: onQuiz },
    { label: "Concept map", icon: Share2, onClick: onMap },
    { label: "Study plan", icon: MapIcon, onClick: onPlan },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {chips.map(({ label, icon: Icon, onClick }) => (
        <button
          key={label}
          onClick={onClick}
          className="flex items-center gap-1.5 rounded-full border border-tide/30 bg-tide/5 px-3 py-1.5 text-xs text-tide hover:bg-tide/15 hover:border-tide/50 transition-colors"
        >
          <Icon className="h-3 w-3" />
          {label}
        </button>
      ))}
    </div>
  );
}
