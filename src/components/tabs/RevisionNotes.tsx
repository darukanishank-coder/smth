import { BookMarked, Sigma, Sparkles } from "lucide-react";
import type { RevisionNotes as RevisionNotesType } from "../../types";

export default function RevisionNotes({ notes }: { notes: RevisionNotesType }) {
  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 p-4">
        <div className="flex items-center gap-2 mb-2 text-indigo-700 dark:text-indigo-300 font-semibold text-sm">
          <Sparkles className="h-4 w-4" /> Chapter Summary
        </div>
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">{notes.summary}</p>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-3 text-slate-800 dark:text-slate-100 font-semibold text-sm">
          <BookMarked className="h-4 w-4 text-emerald-500" /> Key Takeaways
        </div>
        <ul className="space-y-2">
          {notes.keyPoints.map((point, i) => (
            <li
              key={i}
              className="flex items-start gap-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5 text-sm text-slate-700 dark:text-slate-200"
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-[11px] font-bold text-emerald-600 dark:text-emerald-300">
                {i + 1}
              </span>
              {point}
            </li>
          ))}
        </ul>
      </div>

      {notes.formulas.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3 text-slate-800 dark:text-slate-100 font-semibold text-sm">
            <Sigma className="h-4 w-4 text-violet-500" /> Key Formulas & Laws
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {notes.formulas.map((f, i) => (
              <div
                key={i}
                className="rounded-xl border border-slate-200 dark:border-slate-700 p-3.5 bg-white dark:bg-slate-800/40"
              >
                <p className="text-xs font-semibold text-violet-600 dark:text-violet-300 mb-1">{f.title}</p>
                <p className="font-mono text-sm text-slate-800 dark:text-slate-100 mb-1">{f.expression}</p>
                {f.description && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">{f.description}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {notes.importantTerms.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3 text-slate-800 dark:text-slate-100 font-semibold text-sm">
            📚 Important Terms
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {notes.importantTerms.map((t, i) => (
              <div key={i} className="rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20 p-3.5">
                <dt className="text-sm font-semibold text-amber-700 dark:text-amber-300">{t.term}</dt>
                <dd className="text-xs mt-1 text-slate-600 dark:text-slate-300">{t.meaning}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}
