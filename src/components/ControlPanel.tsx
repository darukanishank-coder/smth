import { useState } from "react";
import { Sparkles, BookOpenText, ChevronDown } from "lucide-react";
import { CLASS_LEVELS, SUBJECTS, type ClassLevel } from "../types";

interface Props {
  classLevel: ClassLevel;
  subject: string;
  chapterInput: string;
  loading: boolean;
  onChange: (values: { classLevel?: ClassLevel; subject?: string; chapterInput?: string }) => void;
  onGenerate: () => void;
}

export default function ControlPanel({
  classLevel,
  subject,
  chapterInput,
  loading,
  onChange,
  onGenerate,
}: Props) {
  const [mode, setMode] = useState<"chapter" | "notes">("chapter");

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-5 sm:p-6">
      <div className="flex items-center gap-2 mb-4">
        <BookOpenText className="h-5 w-5 text-indigo-500" />
        <h2 className="font-semibold text-slate-800 dark:text-slate-100">Start a new study session</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Class
          </label>
          <div className="relative mt-1.5">
            <select
              value={classLevel}
              onChange={(e) => onChange({ classLevel: e.target.value as ClassLevel })}
              className="w-full appearance-none rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 pr-9 text-sm font-medium text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-400"
            >
              {CLASS_LEVELS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Subject
          </label>
          <div className="relative mt-1.5">
            <select
              value={subject}
              onChange={(e) => onChange({ subject: e.target.value })}
              className="w-full appearance-none rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 pr-9 text-sm font-medium text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-400"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {mode === "chapter" ? "Chapter Name / Number" : "Paste raw chapter notes"}
          </label>
          <div className="flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
            <button
              onClick={() => setMode("chapter")}
              className={`px-2.5 py-1 rounded-md transition ${
                mode === "chapter" ? "bg-white dark:bg-slate-700 shadow text-indigo-600 dark:text-indigo-300" : "text-slate-500"
              }`}
            >
              Chapter
            </button>
            <button
              onClick={() => setMode("notes")}
              className={`px-2.5 py-1 rounded-md transition ${
                mode === "notes" ? "bg-white dark:bg-slate-700 shadow text-indigo-600 dark:text-indigo-300" : "text-slate-500"
              }`}
            >
              Paste Notes
            </button>
          </div>
        </div>

        {mode === "chapter" ? (
          <input
            type="text"
            value={chapterInput}
            onChange={(e) => onChange({ chapterInput: e.target.value })}
            placeholder='e.g. "Chapter 3 - Metals and Non-Metals" or "Light – Reflection and Refraction"'
            className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-400"
          />
        ) : (
          <textarea
            value={chapterInput}
            onChange={(e) => onChange({ chapterInput: e.target.value })}
            placeholder="Paste raw chapter text / notes here and the AI will study engine will generate content from it..."
            rows={4}
            className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
          />
        )}
      </div>

      <button
        onClick={onGenerate}
        disabled={loading || !chapterInput.trim()}
        className="mt-5 w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 dark:shadow-none hover:opacity-95 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        <Sparkles className="h-4 w-4" />
        {loading ? "Generating..." : "Generate Study Material"}
      </button>
    </div>
  );
}
