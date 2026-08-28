import { useState } from "react";
import { ChevronLeft, ChevronRight, RotateCw, Star, Shuffle } from "lucide-react";
import type { Flashcard } from "../../types";
import { cn } from "../../utils/cn";

interface Props {
  flashcards: Flashcard[];
  onToggleMastery: (id: string) => void;
}

export default function Flashcards({ flashcards, onToggleMastery }: Props) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  if (flashcards.length === 0) {
    return <p className="text-sm text-slate-500">No flashcards available.</p>;
  }

  const card = flashcards[Math.min(index, flashcards.length - 1)];
  const masteredCount = flashcards.filter((f) => f.mastered).length;

  function go(delta: number) {
    setFlipped(false);
    setIndex((i) => (i + delta + flashcards.length) % flashcards.length);
  }

  function shuffle() {
    setFlipped(false);
    setIndex(Math.floor(Math.random() * flashcards.length));
  }

  return (
    <div className="flex flex-col items-center">
      <div className="flex items-center justify-between w-full max-w-xl mb-4 text-xs text-slate-500 dark:text-slate-400">
        <span>
          Card {index + 1} / {flashcards.length}
        </span>
        <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
          <Star className="h-3.5 w-3.5 fill-current" /> {masteredCount} mastered
        </span>
      </div>

      <div
        className="relative w-full max-w-xl h-64 cursor-pointer [perspective:1200px]"
        onClick={() => setFlipped((f) => !f)}
      >
        <div
          className={cn(
            "relative h-full w-full rounded-2xl shadow-lg transition-transform duration-500 [transform-style:preserve-3d]",
            flipped && "[transform:rotateY(180deg)]"
          )}
        >
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-indigo-100 dark:border-indigo-500/20 bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-500/10 dark:to-slate-900 p-6 text-center [backface-visibility:hidden]">
            <span className="mb-3 text-[11px] uppercase tracking-wide font-semibold text-indigo-400">Question</span>
            <p className="text-base sm:text-lg font-medium text-slate-800 dark:text-slate-100">{card.front}</p>
            <span className="absolute bottom-3 text-[11px] text-slate-400">Tap to flip</span>
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-emerald-100 dark:border-emerald-500/20 bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-500/10 dark:to-slate-900 p-6 text-center [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <span className="mb-3 text-[11px] uppercase tracking-wide font-semibold text-emerald-500">Answer</span>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200">{card.back}</p>
            <span className="absolute bottom-3 text-[11px] text-slate-400">Tap to flip back</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 mt-6">
        <button
          onClick={() => go(-1)}
          className="rounded-xl border border-slate-200 dark:border-slate-700 p-2.5 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          onClick={() => setFlipped((f) => !f)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <RotateCw className="h-4 w-4" /> Flip
        </button>
        <button
          onClick={() => onToggleMastery(card.id)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-medium transition",
            card.mastered
              ? "border-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
              : "border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"
          )}
        >
          <Star className={cn("h-4 w-4", card.mastered && "fill-current")} />
          {card.mastered ? "Mastered" : "Mark as mastered"}
        </button>
        <button
          onClick={shuffle}
          className="rounded-xl border border-slate-200 dark:border-slate-700 p-2.5 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <Shuffle className="h-4 w-4" />
        </button>
        <button
          onClick={() => go(1)}
          className="rounded-xl border border-slate-200 dark:border-slate-700 p-2.5 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-6 w-full max-w-xl h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all"
          style={{ width: `${(masteredCount / flashcards.length) * 100}%` }}
        />
      </div>
    </div>
  );
}
