import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { NCERTSolution } from "../../types";
import { cn } from "../../utils/cn";

export default function NCERTSolutions({ solutions }: { solutions: NCERTSolution[] }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});

  if (solutions.length === 0) {
    return <p className="text-sm text-slate-500">No solutions available.</p>;
  }

  return (
    <div className="space-y-3">
      {solutions.map((s, i) => {
        const isOpen = !!open[s.id];
        return (
          <div
            key={s.id}
            className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-white dark:bg-slate-800/30"
          >
            <button
              onClick={() => setOpen((o) => ({ ...o, [s.id]: !o[s.id] }))}
              className="flex w-full items-center justify-between gap-3 px-4 sm:px-5 py-3.5 text-left"
            >
              <span className="flex items-start gap-2.5 text-sm font-medium text-slate-800 dark:text-slate-100">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-[11px] font-bold text-indigo-600 dark:text-indigo-300">
                  {i + 1}
                </span>
                {s.question}
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 text-slate-400 transition-transform",
                  isOpen && "rotate-180"
                )}
              />
            </button>
            <div
              className={cn(
                "grid transition-all duration-300 ease-in-out",
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              )}
            >
              <div className="overflow-hidden">
                <div className="px-4 sm:px-5 pb-4 pl-11 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-700/60 pt-3">
                  {s.answer}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
