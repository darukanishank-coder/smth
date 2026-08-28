import type { AISettings, ClassLevel, StudyContent } from "../types";
import { generateMockContent } from "./mockGenerator";

function buildPrompt(classLevel: ClassLevel, subject: string, chapterInput: string) {
  return `You are an expert CBSE/NCERT curriculum content creator. A student has provided the following chapter reference or raw notes:

---
Class: ${classLevel}
Subject: ${subject}
Chapter name / number / pasted notes:
"""
${chapterInput}
"""
---

Generate complete NCERT-aligned study material strictly as a single valid JSON object (no markdown fences, no commentary) matching EXACTLY this TypeScript shape:

{
  "notes": {
    "summary": string, // 3-5 sentence overview of the chapter
    "keyPoints": string[], // 6-10 concise bulleted takeaways
    "formulas": [{ "title": string, "expression": string, "description": string }], // key formulas/laws/definitions (empty array if none apply, e.g. literature chapters)
    "importantTerms": [{ "term": string, "meaning": string }] // 4-8 glossary terms
  },
  "flashcards": [{ "id": string, "front": string, "back": string }], // 10-14 flashcards, front = question/term, back = concise answer
  "quiz": [
    // Mix of at least 4 "mcq", 2 "assertion", and 3 "short" objects, total 9-12 questions
    { "id": string, "type": "mcq", "question": string, "options": string[4], "correctIndex": number, "explanation": string },
    { "id": string, "type": "assertion", "assertion": string, "reason": string, "options": string[4] (the 4 standard CBSE assertion-reason options), "correctIndex": number, "explanation": string },
    { "id": string, "type": "short", "question": string, "answer": string }
  ],
  "solutions": [{ "id": string, "question": string, "answer": string }] // 6-10 back-of-chapter NCERT textbook exercise questions with full model answers
}

Rules:
- Base everything on the actual NCERT ${classLevel} ${subject} curriculum for this chapter.
- If raw notes were pasted instead of a chapter name, derive content from those notes directly.
- Keep language simple, age-appropriate for ${classLevel} students.
- correctIndex is zero-based and MUST correctly point to the right option.
- Assertion-Reason options MUST always be exactly these 4 (in this order):
  ["Both A and R are true and R is the correct explanation of A", "Both A and R are true but R is NOT the correct explanation of A", "A is true but R is false", "A is false but R is true"]
- Return ONLY the JSON object, nothing else.`;
}

function extractJson(text: string): unknown {
  let cleaned = text.trim();
  cleaned = cleaned.replace(/^```(json)?/i, "").replace(/```$/, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start !== -1 && end !== -1) {
    cleaned = cleaned.slice(start, end + 1);
  }
  return JSON.parse(cleaned);
}

async function callOpenAI(settings: AISettings, prompt: string): Promise<string> {
  const model = settings.model || "gpt-4o-mini";
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${settings.apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "system",
          content: "You output only valid, minified-safe JSON. Never use markdown fences.",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.5,
      response_format: { type: "json_object" },
    }),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`OpenAI request failed (${res.status}): ${errText}`);
  }
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error("OpenAI response missing content");
  return content;
}

async function callAnthropic(settings: AISettings, prompt: string): Promise<string> {
  const model = settings.model || "claude-3-5-sonnet-20241022";
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": settings.apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Anthropic request failed (${res.status}): ${errText}`);
  }
  const data = await res.json();
  const content = data?.content?.[0]?.text;
  if (!content) throw new Error("Anthropic response missing content");
  return content;
}

function normalizeContent(
  raw: any,
  classLevel: ClassLevel,
  subject: string,
  chapter: string
): StudyContent {
  const rid = (prefix: string, i: number) => `${prefix}-${i}-${Math.random().toString(36).slice(2, 7)}`;

  const flashcards = (raw?.flashcards ?? []).map((f: any, i: number) => ({
    id: f?.id || rid("fc", i),
    front: String(f?.front ?? ""),
    back: String(f?.back ?? ""),
    mastered: false,
  }));

  const quiz = (raw?.quiz ?? []).map((q: any, i: number) => {
    if (q?.type === "assertion") {
      return {
        id: q?.id || rid("ar", i),
        type: "assertion" as const,
        assertion: String(q?.assertion ?? ""),
        reason: String(q?.reason ?? ""),
        options: Array.isArray(q?.options) && q.options.length === 4
          ? q.options.map(String)
          : [
              "Both A and R are true and R is the correct explanation of A",
              "Both A and R are true but R is NOT the correct explanation of A",
              "A is true but R is false",
              "A is false but R is true",
            ],
        correctIndex: Number(q?.correctIndex ?? 0),
        explanation: String(q?.explanation ?? ""),
      };
    }
    if (q?.type === "short") {
      return {
        id: q?.id || rid("short", i),
        type: "short" as const,
        question: String(q?.question ?? ""),
        answer: String(q?.answer ?? ""),
      };
    }
    return {
      id: q?.id || rid("mcq", i),
      type: "mcq" as const,
      question: String(q?.question ?? ""),
      options: Array.isArray(q?.options) ? q.options.map(String) : ["Option A", "Option B", "Option C", "Option D"],
      correctIndex: Number(q?.correctIndex ?? 0),
      explanation: String(q?.explanation ?? ""),
    };
  });

  const solutions = (raw?.solutions ?? []).map((s: any, i: number) => ({
    id: s?.id || rid("sol", i),
    question: String(s?.question ?? ""),
    answer: String(s?.answer ?? ""),
  }));

  return {
    meta: {
      classLevel,
      subject,
      chapter,
      generatedAt: new Date().toISOString(),
    },
    notes: {
      summary: String(raw?.notes?.summary ?? ""),
      keyPoints: Array.isArray(raw?.notes?.keyPoints) ? raw.notes.keyPoints.map(String) : [],
      formulas: Array.isArray(raw?.notes?.formulas)
        ? raw.notes.formulas.map((f: any) => ({
            title: String(f?.title ?? ""),
            expression: String(f?.expression ?? ""),
            description: f?.description ? String(f.description) : undefined,
          }))
        : [],
      importantTerms: Array.isArray(raw?.notes?.importantTerms)
        ? raw.notes.importantTerms.map((t: any) => ({ term: String(t?.term ?? ""), meaning: String(t?.meaning ?? "") }))
        : [],
    },
    flashcards,
    quiz,
    solutions,
  };
}

export async function generateStudyContent(
  classLevel: ClassLevel,
  subject: string,
  chapterInput: string,
  settings: AISettings
): Promise<{ content: StudyContent; usedAI: boolean; error?: string }> {
  if (!settings.apiKey) {
    return { content: generateMockContent(classLevel, subject, chapterInput), usedAI: false };
  }

  const prompt = buildPrompt(classLevel, subject, chapterInput);

  try {
    const raw = settings.provider === "anthropic"
      ? await callAnthropic(settings, prompt)
      : await callOpenAI(settings, prompt);
    const parsed = extractJson(raw);
    const content = normalizeContent(parsed, classLevel, subject, chapterInput.trim() || "Untitled Chapter");
    return { content, usedAI: true };
  } catch (err: any) {
    return {
      content: generateMockContent(classLevel, subject, chapterInput),
      usedAI: false,
      error: err?.message || "Failed to reach AI provider. Showing demo content instead.",
    };
  }
}
