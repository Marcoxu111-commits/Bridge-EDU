import { isAIConfigured } from "@/lib/supabase/server";
import type { LessonPlan, OfflinePackage } from "@/lib/types";

const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
const ANTHROPIC_VERSION = "2023-06-01";
const MAX_TOKENS = 2000;

async function callClaude(system: string, prompt: string): Promise<string | null> {
  if (!isAIConfigured()) return null;
  try {
    const res = await fetch(ANTHROPIC_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY as string,
        "anthropic-version": ANTHROPIC_VERSION,
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL ?? "claude-haiku-4-5-20251001",
        max_tokens: MAX_TOKENS,
        system,
        messages: [{ role: "user", content: prompt }],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.content?.[0]?.text;
    return typeof text === "string" ? text : null;
  } catch {
    return null;
  }
}

function parseJson<T>(text: string | null): T | null {
  if (!text) return null;
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  try {
    return JSON.parse(text.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}

export interface LessonPlanInput {
  subject: string;
  topic: string;
  gradeLevel: number;
  studentContext: string | null;
}

export async function generateLessonPlan(
  input: LessonPlanInput,
): Promise<LessonPlan> {
  const text = await callClaude(
    "You are a helpful teaching assistant for peer tutors. Return only JSON.",
    `Create a 20-minute lesson plan for a peer tutor.
Subject: ${input.subject}. Topic: ${input.topic}. Student grade: ${input.gradeLevel}.
Student context: ${input.studentContext ?? "None provided"}.
Return JSON: {"objective": string, "warm_up": string, "lesson_steps": string[3-5], "practice": string[2-3], "check_for_understanding": string[2-3], "notes": string}`,
  );
  const parsed = parseJson<LessonPlan>(text);
  if (parsed?.objective && parsed.lesson_steps) return parsed;

  const topic = input.topic.trim() || "the topic";
  return {
    objective: `By the end of this session, the student can explain and apply the core idea of ${topic} in their own words.`,
    warm_up: `Ask: "In one sentence, what do you already know about ${topic}?" Listen first — their answer shows you where to start.`,
    lesson_steps: [
      `Start from what the student already knows and connect it to ${topic}.`,
      `Walk through one worked example of ${topic} slowly, thinking out loud.`,
      `Ask the student to try a similar example while you watch and encourage.`,
      `Address the most common mix-up with ${topic} and how to avoid it.`,
    ],
    practice: [
      `One practice question at the student's grade ${input.gradeLevel} level.`,
      `A "what if" variation so they can show they truly understand.`,
    ],
    check_for_understanding: [
      `"Can you explain ${topic} back to me like I'm new to it?"`,
      "Ask them to name the step they found hardest and why.",
    ],
    notes: input.studentContext
      ? `Keep in mind: ${input.studentContext}. This plan is a suggestion — adapt it to your student.`
      : "This plan is a suggestion — adapt it to your student.",
  };
}

export interface OfflinePackageInput {
  subject: string;
  topic: string;
  gradeLevel: number;
}

export async function generateOfflinePackage(
  input: OfflinePackageInput,
): Promise<OfflinePackage> {
  const text = await callClaude(
    "You create low-data printable study packages for students with unreliable internet. Return only JSON.",
    `Create a printable study package about "${input.topic}" (${input.subject}, grade ${input.gradeLevel}).
Return JSON: {"title": string, "summary": string, "fill_in_notes": string[4-6 with ___ blanks], "flashcards": [{"front": string, "back": string}] x 4-6, "practice": string[3-4], "next_steps": string[2-3]}`,
  );
  const parsed = parseJson<OfflinePackage>(text);
  if (parsed?.summary && parsed.fill_in_notes) return parsed;

  const topic = input.topic.trim() || "the lesson";
  return {
    title: `${input.subject} study pack: ${topic}`,
    summary: `This pack reviews what you covered in your session about ${topic}. Print it or save it now so you can study even without internet.`,
    fill_in_notes: [
      `The most important idea in ${topic} is ___.`,
      `One example where we use ${topic} is ___.`,
      `A common mistake to avoid is ___.`,
      `If I get stuck, the first thing I try is ___.`,
    ],
    flashcards: [
      { front: `What is ${topic} in one sentence?`, back: `Write your own answer, then check with your notes.` },
      { front: `Show an example of ${topic}`, back: `Try one on paper before flipping.` },
      { front: `When would ${topic} NOT work?`, back: `Think of one case, then compare with your lesson notes.` },
      { front: `Teach ${topic} to someone at home`, back: `Explain it out loud — if you can teach it, you know it.` },
    ],
    practice: [
      `Redo the practice question from your session without looking at the answer.`,
      `Write a new problem about ${topic} and solve it.`,
      `Find one question in your textbook or class notes about ${topic} and answer it.`,
    ],
    next_steps: [
      "Book a follow-up session if any part still feels shaky.",
      "Bring this pack to your next class and show your teacher what you practiced.",
    ],
  };
}

export interface AssessmentSummaryInput {
  subject: string;
  scorePct: number;
  missedSkills: string[];
  improvedSkills: string[];
}

export interface AssessmentSummary {
  strengths: string[];
  focus_areas: string[];
  next_steps: string[];
}

export async function generateAssessmentSummary(
  input: AssessmentSummaryInput,
): Promise<AssessmentSummary> {
  const text = await callClaude(
    "You give warm, encouraging feedback to students about their diagnostic results. Never shame a low score. Return only JSON.",
    `A grade student just scored ${input.scorePct}% on a ${input.subject} diagnostic.
Skills they missed: ${JSON.stringify(input.missedSkills)}.
Skills they did well on: ${JSON.stringify(input.improvedSkills)}.
Return JSON: {"strengths": string[2], "focus_areas": string[2], "next_steps": string[2-3]}`,
  );
  const parsed = parseJson<AssessmentSummary>(text);
  if (parsed?.strengths) return parsed;

  const good = input.improvedSkills.length > 0;
  const missed = input.missedSkills.slice(0, 2);
  return {
    strengths: good
      ? [
          `You did well on ${input.improvedSkills.slice(0, 2).join(" and ")}.`,
          "You finished the full diagnostic — that already tells us a lot.",
        ]
      : [
          "You showed up and completed the diagnostic — that is the right first step.",
          "We now know exactly which skills to work on, which makes tutoring way more effective.",
        ],
    focus_areas:
      missed.length > 0
        ? missed.map((s) => `${s} — the questions you missed were mostly about this.`)
        : ["Keep practicing the skills you already know so they stay sharp."],
    next_steps: [
      "Book a session with a tutor and mention these skills — they will focus the lesson on them.",
      "Retake this diagnostic in a few weeks to see how far you have come.",
    ],
  };
}
