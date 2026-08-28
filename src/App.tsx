import { useEffect, useState } from "react";
import { AlertTriangle, Sparkles } from "lucide-react";
import Header from "./components/Header";
import ControlPanel from "./components/ControlPanel";
import Dashboard from "./components/Dashboard";
import SkeletonDashboard from "./components/SkeletonDashboard";
import SettingsModal from "./components/SettingsModal";
import { generateStudyContent } from "./lib/aiService";
import { loadSettings, saveSettings, loadTheme, saveTheme } from "./lib/settings";
import type { AISettings, ClassLevel, StudyContent } from "./types";

export default function App() {
  const [classLevel, setClassLevel] = useState<ClassLevel>("Class 10");
  const [subject, setSubject] = useState("Science");
  const [chapterInput, setChapterInput] = useState("");

  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<StudyContent | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [settings, setSettings] = useState<AISettings>(() => loadSettings());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">(() => loadTheme());

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    saveTheme(theme);
  }, [theme]);

  async function handleGenerate() {
    if (!chapterInput.trim()) return;
    setLoading(true);
    setNotice(null);
    setContent(null);
    const result = await generateStudyContent(classLevel, subject, chapterInput, settings);
    setContent(result.content);
    if (!result.usedAI) {
      setNotice(
        result.error
          ? `${result.error}`
          : "Showing demo content. Add your OpenAI or Anthropic API key in Settings for real AI-generated, chapter-accurate material."
      );
    }
    setLoading(false);
  }

  function handleToggleMastery(id: string) {
    setContent((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        flashcards: prev.flashcards.map((f) => (f.id === id ? { ...f, mastered: !f.mastered } : f)),
      };
    });
  }

  function handleSaveSettings(next: AISettings) {
    setSettings(next);
    saveSettings(next);
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
      <Header
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
        onOpenSettings={() => setSettingsOpen(true)}
        hasApiKey={!!settings.apiKey}
      />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
        <ControlPanel
          classLevel={classLevel}
          subject={subject}
          chapterInput={chapterInput}
          loading={loading}
          onChange={(v) => {
            if (v.classLevel) setClassLevel(v.classLevel);
            if (v.subject) setSubject(v.subject);
            if (v.chapterInput !== undefined) setChapterInput(v.chapterInput);
          }}
          onGenerate={handleGenerate}
        />

        {notice && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <p>{notice}</p>
          </div>
        )}

        {loading && <SkeletonDashboard />}

        {!loading && content && (
          <Dashboard content={content} onToggleMastery={handleToggleMastery} />
        )}

        {!loading && !content && (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-200/60 dark:shadow-none">
              <Sparkles className="h-7 w-7 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-100">
              Your study material will appear here
            </h3>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Pick a class and subject, enter a chapter name (or paste your notes), then hit
              "Generate Study Material" to get revision notes, flashcards, a CBSE quiz, and NCERT
              solutions instantly.
            </p>
          </div>
        )}
      </main>

      <footer className="mx-auto max-w-6xl px-4 sm:px-6 pb-10 text-center text-xs text-slate-400 dark:text-slate-600">
        Built for CBSE/NCERT students, Classes 6–12 • No login, no tracking, no data stored on any server.
      </footer>

      {settingsOpen && (
        <SettingsModal
          settings={settings}
          onSave={handleSaveSettings}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}
