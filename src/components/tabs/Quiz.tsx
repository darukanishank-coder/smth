import { useMemo, useState } from "react";
import { CheckCircle2, XCircle, HelpCircle, Eye, EyeOff } from "lucide-react";
import type { QuizQuestion } from "../../types";
import { cn } from "../../utils/cn";

interface Props {
  quiz: QuizQuestion[];
}

const TYPE_LABEL: Record<QuizQuestion["type"], string> = {
  mcq: "MCQ",
  assertion: "Assertion–Reason",
  short: "Short Answer",
};

const TYPE_COLOR: Record<QuizQuestion["type"], string> = {
  mcq: "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300",
  assertion: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300",
  short: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300",
};

export default function Quiz({ quiz }: Props) {
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const gradable = useMemo(() => quiz.filter((q) => q.type !== "short"), [quiz]);
  const attempted = gradable.filter((q) => selected[q.id] !== undefined);
  const correctCount = gradable.filter(
    (q) => selected[q.id] !== undefined && (q as any).correctIndex === selected[q.id]
  ).length;

  return (
    <div className="space-y-5">
      {gradable.length > 0 && (
        <div className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800/60 px-4 py-3 text-sm">
          <span className="text-slate-600 dark:text-slate-300 font-medium">
            Score: <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{correctCount}</span> /{" "}
            {gradable.length}
          </span>
          <span className="text-slate-400 text-xs">{attempted.length} attempted</span>
        </div>
      )}

      {quiz.map((q, qi) => {
        const userSelected = selected[q.id];
        const isRevealed = revealed[q.id];

        return (
          <div
            key={q.id}
            className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 bg-white dark:bg-slate-800/30"
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-semibold text-slate-400">Q{qi + 1}</span>
              <span className={cn("text-[11px] font-semibold px-2 py-0.5 rounded-full", TYPE_COLOR[q.type])}>
                {TYPE_LABEL[q.type]}
              </span>
            </div>

            {q.type === "mcq" && (
              <>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100 mb-3">{q.question}</p>
                <div className="grid grid-cols-1 gap-2">
                  {q.options.map((opt, oi) => {
                    const isCorrect = oi === q.correctIndex;
                    const isChosen = userSelected === oi;
                    const showState = userSelected !== undefined;
                    return (
                      <button
                        key={oi}
                        onClick={() => setSelected((s) => ({ ...s, [q.id]: oi }))}
                        disabled={showState}
                        className={cn(
                          "flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-sm transition",
                          !showState && "border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-500",
                          showState && isCorrect && "border-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                          showState && isChosen && !isCorrect && "border-red-300 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-300",
                          showState && !isChosen && !isCorrect && "border-slate-200 dark:border-slate-700 opacity-60"
                        )}
                      >
                        <span>{opt}</span>
                        {showState && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                        {showState && isChosen && !isCorrect && <XCircle className="h-4 w-4 text-red-500" />}
                      </button>
                    );
                  })}
                </div>
                {userSelected !== undefined && (
                  <div className="mt-3 flex items-start gap-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3 text-xs text-slate-600 dark:text-slate-300">
                    <HelpCircle className="h-4 w-4 shrink-0 mt-0.5 text-indigo-400" />
                    <span>{q.explanation}</span>
                  </div>
                )}
              </>
            )}

            {q.type === "assertion" && (
              <>
                <div className="mb-3 space-y-1.5 text-sm text-slate-800 dark:text-slate-100">
                  <p>
                    <span className="font-semibold">Assertion (A):</span> {q.assertion}
                  </p>
                  <p>
                    <span className="font-semibold">Reason (R):</span> {q.reason}
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {q.options.map((opt, oi) => {
                    const isCorrect = oi === q.correctIndex;
                    const isChosen = userSelected === oi;
                    const showState = userSelected !== undefined;
                    return (
                      <button
                        key={oi}
                        onClick={() => setSelected((s) => ({ ...s, [q.id]: oi }))}
                        disabled={showState}
                        className={cn(
                          "flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-sm transition",
                          !showState && "border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-500",
                          showState && isCorrect && "border-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                          showState && isChosen && !isCorrect && "border-red-300 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-300",
                          showState && !isChosen && !isCorrect && "border-slate-200 dark:border-slate-700 opacity-60"
                        )}
                      >
                        <span>{opt}</span>
                        {showState && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                        {showState && isChosen && !isCorrect && <XCircle className="h-4 w-4 text-red-500" />}
                      </button>
                    );
                  })}
                </div>
                {userSelected !== undefined && (
                  <div className="mt-3 flex items-start gap-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3 text-xs text-slate-600 dark:text-slate-300">
                    <HelpCircle className="h-4 w-4 shrink-0 mt-0.5 text-indigo-400" />
                    <span>{q.explanation}</span>
                  </div>
                )}
              </>
            )}

            {q.type === "short" && (
              <>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100 mb-3">{q.question}</p>
                <textarea
                  rows={3}
                  placeholder="Write your answer here (self-assessed)..."
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
                />
                <button
                  onClick={() => setRevealed((r) => ({ ...r, [q.id]: !r[q.id] }))}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:underline"
                >
                  {isRevealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {isRevealed ? "Hide model answer" : "Show model answer"}
                </button>
                {isRevealed && (
                  <div className="mt-2 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-300">
                    {q.answer}
                  </div>
                )}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
