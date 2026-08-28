import jsPDF from "jspdf";
import type { StudyContent } from "../types";

const MARGIN = 14;
const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

export function exportStudyContentPdf(content: StudyContent) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  let y = MARGIN;

  function ensureSpace(lines: number, lineHeight = 5.2) {
    if (y + lines * lineHeight > PAGE_HEIGHT - MARGIN) {
      doc.addPage();
      y = MARGIN;
    }
  }

  function heading(text: string, size = 14) {
    ensureSpace(2, 10);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(size);
    doc.setTextColor(67, 56, 202);
    doc.text(text, MARGIN, y);
    y += size / 2.2;
    doc.setDrawColor(224, 224, 240);
    doc.line(MARGIN, y, PAGE_WIDTH - MARGIN, y);
    y += 6;
  }

  function subheading(text: string) {
    ensureSpace(2, 7);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11.5);
    doc.setTextColor(30, 41, 59);
    doc.text(text, MARGIN, y);
    y += 6;
  }

  function paragraph(text: string, opts: { bullet?: boolean; indent?: number; italic?: boolean } = {}) {
    doc.setFont("helvetica", opts.italic ? "italic" : "normal");
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    const indent = opts.indent ?? 0;
    const prefix = opts.bullet ? "• " : "";
    const wrapped = doc.splitTextToSize(prefix + text, CONTENT_WIDTH - indent);
    ensureSpace(wrapped.length);
    doc.text(wrapped, MARGIN + indent, y);
    y += wrapped.length * 5.2 + 1.5;
  }

  // Title page header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(30, 27, 75);
  doc.text("NCERT AI Instant Workspace", MARGIN, y);
  y += 8;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `${content.meta.classLevel} • ${content.meta.subject} • ${content.meta.chapter}`,
    MARGIN,
    y
  );
  y += 5;
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184);
  doc.text(`Generated: ${new Date(content.meta.generatedAt).toLocaleString()}`, MARGIN, y);
  y += 10;

  // Revision notes
  heading("📖 Revision Notes");
  subheading("Summary");
  paragraph(content.notes.summary);
  y += 2;
  subheading("Key Takeaways");
  content.notes.keyPoints.forEach((p) => paragraph(p, { bullet: true, indent: 2 }));
  if (content.notes.formulas.length) {
    y += 2;
    subheading("Key Formulas & Laws");
    content.notes.formulas.forEach((f) => {
      paragraph(`${f.title}: ${f.expression}`, { bullet: true, indent: 2 });
      if (f.description) paragraph(f.description, { indent: 6, italic: true });
    });
  }
  if (content.notes.importantTerms.length) {
    y += 2;
    subheading("Important Terms");
    content.notes.importantTerms.forEach((t) => paragraph(`${t.term} — ${t.meaning}`, { bullet: true, indent: 2 }));
  }

  // Flashcards
  y += 4;
  heading("🎴 Flashcards");
  content.flashcards.forEach((f, i) => {
    paragraph(`${i + 1}. Q: ${f.front}`, { indent: 0 });
    paragraph(`A: ${f.back}`, { indent: 6, italic: true });
  });

  // Quiz
  y += 4;
  heading("📝 CBSE Quiz");
  content.quiz.forEach((q, i) => {
    if (q.type === "mcq") {
      paragraph(`${i + 1}. [MCQ] ${q.question}`);
      q.options.forEach((opt, oi) =>
        paragraph(`${String.fromCharCode(97 + oi)}) ${opt}${oi === q.correctIndex ? "  ✔ Correct" : ""}`, {
          indent: 6,
        })
      );
      paragraph(`Explanation: ${q.explanation}`, { indent: 6, italic: true });
    } else if (q.type === "assertion") {
      paragraph(`${i + 1}. [Assertion-Reason] A: ${q.assertion}`);
      paragraph(`R: ${q.reason}`, { indent: 6 });
      q.options.forEach((opt, oi) =>
        paragraph(`${String.fromCharCode(97 + oi)}) ${opt}${oi === q.correctIndex ? "  ✔ Correct" : ""}`, {
          indent: 6,
        })
      );
      paragraph(`Explanation: ${q.explanation}`, { indent: 6, italic: true });
    } else {
      paragraph(`${i + 1}. [Short Answer] ${q.question}`);
      paragraph(`Model Answer: ${q.answer}`, { indent: 6, italic: true });
    }
    y += 1.5;
  });

  // Solutions
  y += 4;
  heading("❓ NCERT Solutions");
  content.solutions.forEach((s, i) => {
    paragraph(`${i + 1}. ${s.question}`);
    paragraph(s.answer, { indent: 6, italic: true });
    y += 1.5;
  });

  const fileName = `${content.meta.chapter.replace(/[^a-z0-9]+/gi, "_").slice(0, 40)}_NCERT_Study_Kit.pdf`;
  doc.save(fileName);
}
