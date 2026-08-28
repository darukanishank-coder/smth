import type {
  ClassLevel,
  StudyContent,
  QuizQuestion,
} from "../types";

function uid(prefix: string, i: number) {
  return `${prefix}-${i}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Offline demo-content generator. Used when no API key is configured, or if a
 * live AI request fails, so the workspace always stays usable.
 */
export function generateMockContent(
  classLevel: ClassLevel,
  subject: string,
  chapterInput: string
): StudyContent {
  const chapter = chapterInput.trim() || "Untitled Chapter";
  const topic = chapter.length > 60 ? chapter.slice(0, 60) + "…" : chapter;

  const notes = {
    summary: `This is an auto-generated demo summary for "${topic}" (${subject}, ${classLevel}) based on the NCERT syllabus structure. Connect an OpenAI or Anthropic API key in Settings to generate a real, chapter-accurate summary sourced from the actual textbook content you provide or reference.`,
    keyPoints: [
      `${topic} introduces the core concepts that build the foundation for ${subject} in ${classLevel}.`,
      "Focus on definitions, diagrams/derivations, and NCERT in-text examples — these are exam favourites.",
      "Cross-check every numerical/derivation against the exact NCERT wording, as CBSE often quotes it directly.",
      "Relate the chapter to at least one real-life example — CBSE loves application-based questions.",
      "Revise the chapter summary box (if present) a day before the exam for quick recall.",
    ],
    formulas: [
      {
        title: "Sample Key Relation 1",
        expression: "Result = f(Variables related to " + topic + ")",
        description:
          "Replace with the exact formula/law from the chapter once a live AI key is connected.",
      },
      {
        title: "Sample Key Relation 2",
        expression: "Quantity A ∝ Quantity B",
        description: "Represents a proportional relationship commonly tested in CBSE numericals.",
      },
    ],
    importantTerms: [
      { term: "Key Term A", meaning: `A foundational term used throughout "${topic}".` },
      { term: "Key Term B", meaning: "A term frequently confused with Key Term A in exams." },
      { term: "Key Term C", meaning: "An applied concept usually tested via short-answer questions." },
    ],
  };

  const flashcards = Array.from({ length: 8 }).map((_, i) => ({
    id: uid("fc", i),
    front: `Demo Flashcard ${i + 1}: What is a key idea from "${topic}"?`,
    back: `Demo answer ${i + 1} — connect an API key in Settings for chapter-accurate flashcards generated from NCERT content.`,
    mastered: false,
  }));

  const quiz: QuizQuestion[] = [
    {
      id: uid("mcq", 1),
      type: "mcq",
      question: `Which of the following best relates to "${topic}"? (Demo question — connect API key for real MCQs)`,
      options: ["Option A", "Option B", "Option C", "Option D"],
      correctIndex: 1,
      explanation: "This is placeholder reasoning. Real explanations appear once AI generation is connected.",
    },
    {
      id: uid("mcq", 2),
      type: "mcq",
      question: `A CBSE-style conceptual question on ${subject} — "${topic}".`,
      options: ["Statement 1 only", "Statement 2 only", "Both statements", "Neither statement"],
      correctIndex: 2,
      explanation: "Demo explanation placeholder.",
    },
    {
      id: uid("ar", 1),
      type: "assertion",
      assertion: `Assertion (A): ${topic} is an important chapter for ${classLevel} ${subject}.`,
      reason: `Reason (R): NCERT allocates significant weightage to concepts covered in "${topic}".`,
      options: [
        "Both A and R are true and R is the correct explanation of A",
        "Both A and R are true but R is NOT the correct explanation of A",
        "A is true but R is false",
        "A is false but R is true",
      ],
      correctIndex: 0,
      explanation: "Demo explanation — live generation will validate this against the real chapter.",
    },
    {
      id: uid("short", 1),
      type: "short",
      question: `In 2-3 sentences, explain the central idea of "${topic}".`,
      answer:
        "Demo model answer: summarise the chapter's core idea, mention one supporting example, and state its significance in the broader unit.",
    },
    {
      id: uid("short", 2),
      type: "short",
      question: `Give one real-life application related to "${topic}".`,
      answer: "Demo model answer: describe a real-world example tied to the chapter's key concept.",
    },
  ];

  const solutions = Array.from({ length: 6 }).map((_, i) => ({
    id: uid("sol", i),
    question: `Textbook Exercise Question ${i + 1} related to "${topic}" (demo placeholder).`,
    answer:
      "This is a demo model answer. Connect an OpenAI or Anthropic API key in Settings to generate accurate, exam-ready NCERT back-exercise solutions.",
  }));

  return {
    meta: {
      classLevel,
      subject,
      chapter,
      generatedAt: new Date().toISOString(),
    },
    notes,
    flashcards,
    quiz,
    solutions,
  };
}
