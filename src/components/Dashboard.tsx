import { useState } from "react";
import { FileDown, Copy, Check, BookOpen, Layers, ListChecks, HelpCircle } from "lucide-react";
import type { StudyContent } from "../types";
import RevisionNotes from "./tabs/RevisionNotes";
import Flashcards from "./tabs/Flashcards";
import Quiz from "./tabs/Quiz";
import NCERTSolutions from "./tabs/NCERTSolutions";
import { exportStudyContentPdf } from "../lib/pdfExport";
import { cn } from "../utils/cn";

type TabKey = "notes" | "flashcards" | "quiz" | "solutions";

const TABS: { key: TabKey; label: string; icon: typeof BookOpen }[] = [
  { key: "notes", label: "Revision Notes", icon: BookOpen },
  { key: "flashcards", label: "Flashcards", icon: Layers },
  { key: "quiz", label: "CBSE Quiz", icon: ListChecks },
  { key: "solutions", label: "NCERT Solutions", icon: HelpCircle },
];

const EMOJI: Record<TabKey, string> = {
  notes: "📖",
  flashcards: "🎴",
  quiz: "📝",
  solutions: "❓",
};

interface Props {
  content: StudyContent;
  onToggleMastery: (id: string) => void;
}

export default function Dashboard({ content, onToggleMastery }: Props) {
  const [tab, setTab] = useState<TabKey>("notes");
  const [copied, setCopied] = useState(false);

  async function handleCopyFlashcards() {
    const text = content.flashcards
      .map((f, i) => `${i + 1}. Q: ${f.front}\n   A: ${f.back}`)
      .join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors silently
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 px-5 sm:px-6 py-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-500">
            {content.meta.classLevel} • {content.meta.subject}
          </p>
          <h3 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">
            {content.meta.chapter}
          </h3>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleCopyFlashcards}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied!" : "Copy Flashcards"}
          </button>
          <button
            onClick={() => exportStudyContentPdf(content)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition shadow-sm shadow-indigo-200 dark:shadow-none"
          >
            <FileDown className="h-3.5 w-3.5" /> Export PDF
          </button>
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto px-3 sm:px-4 pt-3 no-scrollbar">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-t-xl px-4 py-2.5 text-sm font-semibold transition border-b-2",
              tab === key
                ? "border-indigo-500 text-indigo-600 dark:text-indigo-300 bg-indigo-50/60 dark:bg-indigo-500/10"
                : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            )}
          >
            <span>{EMOJI[key]}</span>
            {label}
          </button>
        ))}
      </div>

      <div className="p-5 sm:p-6">
        {tab === "notes" && <RevisionNotes notes={content.notes} />}
        {tab === "flashcards" && (
          <Flashcards flashcards={content.flashcards} onToggleMastery={onToggleMastery} />
        )}
        {tab === "quiz" && <Quiz quiz={content.quiz} />}
        {tab === "solutions" && <NCERTSolutions solutions={content.solutions} />}
      </div>
    </div>
  );
}
