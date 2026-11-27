import { isDemoMode, isAIConfigured } from "@/lib/supabase/server";
import { demoStore, nextId } from "@/lib/demo/store";
import type {
  AssessmentFeedback,
  RubricScores,
  SimulationTurn,
  TutorAssessment,
} from "@/lib/types";

const PASSING_SCORE = 70;
const MAX_TURNS = 8;

interface Scenario {
  label: string;
  persona: string;
}

const SCENARIOS: Record<string, Scenario[]> = {
  Math: [
    {
      label: "A student who mixes up rise and run",
      persona:
        "A grade 9 student learning slope. You mix up rise and run, and you cannot see what slope means in real life. Ask short, confused questions. Never break character.",
    },
    {
      label: "A student stuck on fractions",
      persona:
        "A grade 6 student who is embarrassed to admit they still find fractions hard. Act shy at first, then slowly open up. Ask short questions. Never break character.",
    },
  ],
  English: [
    {
      label: "A shy reader with a language barrier",
      persona:
        "A grade 4 student learning English as a second language. You are shy about reading out loud and you mix up similar-sounding words. Reply in short, simple sentences. Never break character.",
    },
    {
      label: "A student who hates writing",
      persona:
        "A grade 8 student who says 'writing is boring' and gives one-word answers at first. Warm up only if the tutor is encouraging and gives concrete examples. Never break character.",
    },
  ],
  default: [
    {
      label: "A confused but curious student",
      persona:
        "A grade 7 student who read the material but is completely confused. Reply in 1-2 short sentences, always ending with a question or a confused statement. Never break character.",
    },
  ],
};

function pickScenario(subject: string): Scenario {
  const options = SCENARIOS[subject] ?? SCENARIOS.default;
  return options[Math.floor(Math.random() * options.length)];
}

const SCRIPTED_REPLIES = [
  "um ok... i think i get a tiny bit but honestly i'm still confused. can you say it again but simpler?",
  "wait, so is it like [something else i know]? or is that wrong?",
  "hmm. can you give me an example that's from real life? textbook examples lose me",
  "ohh ok that actually helps a bit. what if the numbers were different though?",
  "i think i see it now. can i try one myself and you check it?",
  "ok yeah that makes way more sense now. so i would do the same steps every time?",
  "got it, thanks! this is way less scary than i thought",
];

async function claudeReply(
  persona: string,
  history: SimulationTurn[],
): Promise<string | null> {
  if (!isAIConfigured()) return null;
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY as string,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL ?? "claude-haiku-4-5-20251001",
        max_tokens: 200,
        system: `${persona} You are being tutored by a volunteer tutor who is being assessed. Stay in character: confused, curious, sometimes a little shy. 1-3 short sentences per reply.`,
        messages: history.map((m) => ({
          role: m.role === "tutor" ? "user" : "assistant",
          content: m.content,
        })),
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.content?.[0]?.text;
    return typeof text === "string" ? text.trim() : null;
  } catch {
    return null;
  }
}

async function claudeScores(
  history: SimulationTurn[],
  scenarioLabel: string,
): Promise<{ scores: RubricScores; feedback: AssessmentFeedback } | null> {
  if (!isAIConfigured()) return null;
  const transcript = history
    .map((m) => `${m.role === "tutor" ? "TUTOR" : "STUDENT"}: ${m.content}`)
    .join("\n");
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY as string,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL_SCORING ?? "claude-sonnet-5",
        max_tokens: 800,
        system: `You evaluate peer tutor teaching simulations. The tutor taught: ${scenarioLabel}.
Score strictly on this rubric out of 100:
- knowledge (out of 20): accuracy and depth of the subject
- quality (out of 40): fluency, pacing, clarity — did the explanation land?
- teaching (out of 20): checking for understanding, adapting, patience, encouragement
- organization (out of 20): clear lesson structure, agenda, recap
Passing is 70. Return ONLY JSON: {"scores": {"knowledge": n, "quality": n, "teaching": n, "organization": n, "total": n}, "feedback": {"strengths": [..2-3], "improvements": [..2-3]}}`,
        messages: [{ role: "user", content: transcript || "(no messages)" }],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.content?.[0]?.text;
    if (typeof text !== "string") return null;
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    const parsed = JSON.parse(text.slice(start, end + 1)) as {
      scores: RubricScores;
      feedback: AssessmentFeedback;
    };
    if (
      parsed.scores &&
      typeof parsed.scores.total === "number" &&
      parsed.feedback
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

/** Deterministic keyword-based scoring used when no AI key is configured. */
function heuristicScores(history: SimulationTurn[]): {
  scores: RubricScores;
  feedback: AssessmentFeedback;
} {
  const tutorTurns = history.filter((m) => m.role === "tutor");
  const joined = tutorTurns.map((m) => m.content).join(" ").toLowerCase();
  const words = joined.split(/\s+/).filter(Boolean).length;
  const questions = (joined.match(/\?/g) ?? []).length;
  const checkIns = [
    "can you explain",
    "does that make",
    "tell me",
    "what do you think",
    "try one",
    "your own words",
    "explain back",
  ].filter((k) => joined.includes(k)).length;
  const encouragement = [
    "great", "good job", "well done", "almost", "nice", "you got it", "proud",
  ].filter((k) => joined.includes(k)).length;
  const examples = [
    "for example", "imagine", "think of", "like when", "real life", "picture",
  ].filter((k) => joined.includes(k)).length;
  const structure = [
    "today", "first", "then", "next", "step", "plan", "start with", "after that",
  ].filter((k) => joined.includes(k)).length;
  const recap = [
    "recap", "summary", "to sum up", "next time", "homework", "practice",
  ].filter((k) => joined.includes(k)).length;

  const knowledge = Math.min(20, 8 + Math.min(8, Math.floor(words / 40)) + examples * 2);
  const quality = Math.min(
    40,
    14 + Math.min(14, Math.floor(words / 30)) + examples * 3 + (words > 200 ? 4 : 0),
  );
  const teaching = Math.min(20, 5 + questions * 2 + checkIns * 3 + encouragement * 2);
  const organization = Math.min(20, 6 + structure * 2 + recap * 4);
  const total = Math.min(
    100,
    knowledge + quality + teaching + organization,
  );

  const strengths: string[] = [];
  const improvements: string[] = [];
  if (examples > 0)
    strengths.push("Used examples and comparisons that make ideas concrete");
  else improvements.push("Add a real-life example for every new idea you explain");
  if (questions + checkIns >= 2)
    strengths.push("Checked for understanding instead of only explaining");
  else improvements.push("Ask the student to explain it back to you — this is the strongest teaching move");
  if (encouragement > 0) strengths.push("Encouraged the student and kept a friendly tone");
  else improvements.push("Add a little encouragement — nervous students open up when they feel safe");
  if (structure + recap >= 3) strengths.push("Had a clear structure with a beginning, middle and recap");
  else improvements.push("Open with a quick plan ('Today we will...') and end with a one-line recap");

  return {
    scores: { knowledge, quality, teaching, organization, total },
    feedback: {
      strengths: strengths.length ? strengths : ["You completed the full simulation"],
      improvements: improvements.length ? improvements : ["Keep practicing — every session helps"],
    },
  };
}

export async function startSimulation(
  tutorId: string,
  subject: string,
  topic: string | null,
): Promise<TutorAssessment> {
  const scenario = pickScenario(subject);
  const opener = `hi um... i'm supposed to learn about ${topic || "the thing you're teaching"} today but honestly i don't get it at all. like AT ALL. can you help?`;
  const assessment: TutorAssessment = {
    id: nextId("ta"),
    tutor_id: tutorId,
    subject,
    scenario: scenario.label,
    messages: [{ role: "ai_student", content: opener }],
    scores: null,
    feedback: null,
    passed: null,
    created_at: new Date().toISOString(),
    completed_at: null,
  };
  if (isDemoMode()) {
    demoStore().tutorAssessments.push(assessment);
    return assessment;
  }
  const { data, error } = await (await import("@/lib/supabase/server")).supabaseAdmin()
    .from("tutor_assessments")
    .insert({ ...assessment, persona: scenario.persona, topic: topic ?? null })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as unknown as TutorAssessment;
}

export async function getSimulation(
  id: string,
): Promise<(TutorAssessment & { persona?: string }) | null> {
  if (isDemoMode()) {
    return demoStore().tutorAssessments.find((t) => t.id === id) ?? null;
  }
  const { data } = await (await import("@/lib/supabase/server")).supabaseAdmin()
    .from("tutor_assessments")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  return (data as unknown as TutorAssessment & { persona?: string }) ?? null;
}

export async function respondSimulation(
  id: string,
  tutorMessage: string,
): Promise<TutorAssessment> {
  const sim = await getSimulation(id);
  if (!sim) throw new Error("Simulation not found");
  if (sim.completed_at) throw new Error("Simulation already finished");
  const tutorTurns = sim.messages.filter((m) => m.role === "tutor").length;
  if (tutorTurns >= MAX_TURNS) throw new Error("Simulation turn limit reached");

  const history: SimulationTurn[] = [...sim.messages, { role: "tutor", content: tutorMessage }];
  const persona = (sim as { persona?: string }).persona ??
    "A confused grade 7 student. Reply in 1-2 short sentences with a question. Never break character.";
  const aiReply =
    (await claudeReply(persona, history)) ??
    SCRIPTED_REPLIES[Math.min(tutorTurns, SCRIPTED_REPLIES.length - 1)];
  const messages: SimulationTurn[] = [
    ...history,
    { role: "ai_student", content: aiReply },
  ];

  if (isDemoMode()) {
    const store = demoStore();
    const target = store.tutorAssessments.find((t) => t.id === id);
    if (!target) throw new Error("Simulation not found");
    target.messages = messages;
    return target;
  }
  const { data, error } = await (await import("@/lib/supabase/server")).supabaseAdmin()
    .from("tutor_assessments")
    .update({ messages })
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as unknown as TutorAssessment;
}

export async function finishSimulation(id: string): Promise<TutorAssessment> {
  const sim = await getSimulation(id);
  if (!sim) throw new Error("Simulation not found");
  if (sim.completed_at) return sim;

  const aiResult = await claudeScores(sim.messages, sim.scenario);
  const result =
    aiResult ?? heuristicScores(sim.messages);
  const passed = result.scores.total >= PASSING_SCORE;
  const patch = {
    messages: sim.messages,
    scores: result.scores,
    feedback: result.feedback,
    passed,
    completed_at: new Date().toISOString(),
  };

  if (isDemoMode()) {
    const store = demoStore();
    const target = store.tutorAssessments.find((t) => t.id === id);
    if (!target) throw new Error("Simulation not found");
    Object.assign(target, patch);
    return target;
  }
  const { data, error } = await (await import("@/lib/supabase/server")).supabaseAdmin()
    .from("tutor_assessments")
    .update(patch)
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as unknown as TutorAssessment;
}

export async function listSimulationsForTutor(
  tutorId: string,
): Promise<TutorAssessment[]> {
  if (isDemoMode()) {
    return demoStore().tutorAssessments.filter((t) => t.tutor_id === tutorId);
  }
  const { data, error } = await (await import("@/lib/supabase/server")).supabaseAdmin()
    .from("tutor_assessments")
    .select("*")
    .eq("tutor_id", tutorId);
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as TutorAssessment[];
}

export async function listAllSimulations(): Promise<TutorAssessment[]> {
  if (isDemoMode()) {
    return [...demoStore().tutorAssessments];
  }
  const { data, error } = await (await import("@/lib/supabase/server")).supabaseAdmin()
    .from("tutor_assessments")
    .select("*");
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as TutorAssessment[];
}
