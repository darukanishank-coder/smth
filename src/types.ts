export type ClassLevel =
  | "Class 6"
  | "Class 7"
  | "Class 8"
  | "Class 9"
  | "Class 10"
  | "Class 11"
  | "Class 12";

export const CLASS_LEVELS: ClassLevel[] = [
  "Class 6",
  "Class 7",
  "Class 8",
  "Class 9",
  "Class 10",
  "Class 11",
  "Class 12",
];

export const SUBJECTS = [
  "Science",
  "Mathematics",
  "Social Science",
  "English",
  "Hindi",
  "Physics",
  "Chemistry",
  "Biology",
  "History",
  "Geography",
  "Political Science",
  "Economics",
  "Computer Science",
];

export interface Formula {
  title: string;
  expression: string;
  description?: string;
}

export interface RevisionNotes {
  summary: string;
  keyPoints: string[];
  formulas: Formula[];
  importantTerms: { term: string; meaning: string }[];
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  mastered: boolean;
}

export interface MCQQuestion {
  id: string;
  type: "mcq";
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AssertionReasonQuestion {
  id: string;
  type: "assertion";
  assertion: string;
  reason: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ShortAnswerQuestion {
  id: string;
  type: "short";
  question: string;
  answer: string;
}

export type QuizQuestion =
  | MCQQuestion
  | AssertionReasonQuestion
  | ShortAnswerQuestion;

export interface NCERTSolution {
  id: string;
  question: string;
  answer: string;
}

export interface StudyContent {
  meta: {
    classLevel: ClassLevel;
    subject: string;
    chapter: string;
    generatedAt: string;
  };
  notes: RevisionNotes;
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
  solutions: NCERTSolution[];
}

export type AIProvider = "openai" | "anthropic";

export interface AISettings {
  provider: AIProvider;
  apiKey: string;
  model?: string;
}
