import {
  bandForGrade,
  getDiagnosticItems,
} from "@/lib/diagnostics/banks";
import type {
  AssessmentAttempt,
  AttendanceRecord,
  AvailabilityWindow,
  Class,
  ClassEnrollment,
  DiagnosticSubject,
  FeedbackEntry,
  HomeworkSubmission,
  Profile,
  SafeguardingReport,
  Session,
  SessionMessage,
  StudentProfile,
  TutorAssessment,
  TutorProfile,
} from "@/lib/types";

function at(dayOffset: number, hour: number, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

const HOUR = 60;

interface AttemptSpec {
  studentId: string;
  subject: DiagnosticSubject;
  kind: "initial" | "followup";
  grade: number;
  day: number;
  hour: number;
  /** Item indexes answered correctly (others wrong). */
  correct: number[];
}

const ATTEMPT_SPECS: AttemptSpec[] = [
  { studentId: "u-stud-2", subject: "math", kind: "initial", grade: 9, day: -40, hour: 16, correct: [0, 1, 4, 5] },
  { studentId: "u-stud-2", subject: "math", kind: "followup", grade: 9, day: -18, hour: 17, correct: [0, 1, 2, 3, 4, 5, 7] },
  { studentId: "u-stud-2", subject: "english", kind: "initial", grade: 9, day: -40, hour: 16, correct: [0, 1, 3, 5, 6, 7] },
  { studentId: "u-stud-1", subject: "english", kind: "initial", grade: 5, day: -28, hour: 14, correct: [0, 2, 4] },
  { studentId: "u-stud-1", subject: "english", kind: "followup", grade: 5, day: -5, hour: 15, correct: [0, 1, 2, 3, 4, 5, 6] },
  { studentId: "u-stud-1", subject: "math", kind: "initial", grade: 5, day: -26, hour: 14, correct: [1, 2, 4, 6] },
  { studentId: "u-stud-3", subject: "math", kind: "initial", grade: 8, day: -24, hour: 18, correct: [0, 1, 2, 4, 5, 7] },
  { studentId: "u-stud-4", subject: "math", kind: "initial", grade: 6, day: -22, hour: 16, correct: [0, 2, 4] },
];

function buildAttempt(spec: AttemptSpec): AssessmentAttempt {
  const band = bandForGrade(spec.grade);
  const items = getDiagnosticItems(spec.subject, band.key);
  const answers = items.map((item, i) =>
    spec.correct.includes(i) ? item.answer : (item.answer + 1) % item.choices.length,
  );
  const correct = items.map((_, i) => spec.correct.includes(i));
  const total = items.length;
  const correctCount = correct.filter(Boolean).length;
  const skill_scores: Record<string, { correct: number; total: number }> = {};
  items.forEach((item, i) => {
    const entry = skill_scores[item.skill] ?? { correct: 0, total: 0 };
    entry.total += 1;
    if (correct[i]) entry.correct += 1;
    skill_scores[item.skill] = entry;
  });
  return {
    id: `att-${spec.studentId}-${spec.subject}-${spec.kind}`,
    student_id: spec.studentId,
    subject: spec.subject,
    grade_band: band.key,
    kind: spec.kind,
    item_ids: items.map((i) => i.id),
    answers,
    correct,
    score_pct: Math.round((correctCount / total) * 100),
    skill_scores,
    started_at: at(spec.day, spec.hour),
    submitted_at: at(spec.day, spec.hour),
  };
}

export interface DemoData {
  profiles: Profile[];
  students: StudentProfile[];
  tutors: TutorProfile[];
  availability: AvailabilityWindow[];
  classes: Class[];
  enrollments: ClassEnrollment[];
  sessions: Session[];
  attendance: AttendanceRecord[];
  assessments: AssessmentAttempt[];
  resources: ResourceSeedRow[];
  homeworkSubmissions: HomeworkSubmission[];
  feedback: FeedbackEntry[];
  reports: SafeguardingReport[];
  tutorAssessments: TutorAssessment[];
  sessionMessages: SessionMessage[];
}

type ResourceSeedRow = Omit<
  import("@/lib/types").Resource,
  "created_at"
> & { created_at: string };

export function buildSeed(): DemoData {
  const profiles: Profile[] = [
    { id: "u-admin", role: "admin", full_name: "Priya Shah", email: "priya@bridgeedu.org", phone: "+1 905 555 0100", avatar_seed: "PS", created_at: at(-120, 9) },
    { id: "u-tutor-1", role: "tutor", full_name: "Daniel Kim", email: "daniel.kim@student.yrdsb.ca", phone: "+1 905 555 0131", avatar_seed: "DK", created_at: at(-90, 10) },
    { id: "u-tutor-2", role: "tutor", full_name: "Jackson Lee", email: "jackson.lee@student.tdsb.ca", phone: "+1 416 555 0144", avatar_seed: "JL", created_at: at(-85, 11) },
    { id: "u-tutor-3", role: "tutor", full_name: "Sofia Rossi", email: "sofia.rossi@student.yrdsb.ca", phone: null, avatar_seed: "SR", created_at: at(-3, 15) },
    { id: "u-stud-1", role: "student", full_name: "Amina Hailé", email: "amina.h@example.org", phone: "+251 91 555 0234", avatar_seed: "AH", created_at: at(-30, 9) },
    { id: "u-stud-2", role: "student", full_name: "Tyler Chen", email: "tyler.chen@example.org", phone: "+1 905 555 0192", avatar_seed: "TC", created_at: at(-45, 9) },
    { id: "u-stud-3", role: "student", full_name: "Maya Osman", email: "maya.osman@example.org", phone: null, avatar_seed: "MO", created_at: at(-28, 9) },
    { id: "u-stud-4", role: "student", full_name: "Jordan Wright", email: "jordan.wright@example.org", phone: null, avatar_seed: "JW", created_at: at(-25, 9) },
  ];

  const students: StudentProfile[] = [
    {
      user_id: "u-stud-1", grade_level: 5, school: "Addis Ababa Community School", school_board: null,
      region: "Ethiopia cohort", subjects_needed: ["English"], languages: ["Amharic", "English"],
      weekly_minutes_target: 90, connection_quality: "limited", learning_needs: "Reading fluency and pronunciation practice.",
      guardian_name: "Selam Hailé", guardian_email: "selam@example.org", guardian_phone: "+251 91 555 0235",
      consent_status: "granted", consent_signed_at: at(-30, 9),
    },
    {
      user_id: "u-stud-2", grade_level: 9, school: "Richmond Green S.S.", school_board: "YRDSB",
      region: "York Region", subjects_needed: ["Math"], languages: ["English"],
      weekly_minutes_target: 60, connection_quality: "good", learning_needs: "Struggles with slope and graphing.",
      guardian_name: "Wei Chen", guardian_email: "wei.chen@example.org", guardian_phone: "+1 905 555 0193",
      consent_status: "granted", consent_signed_at: at(-45, 9),
    },
    {
      user_id: "u-stud-3", grade_level: 8, school: "Milliken Mills H.S.", school_board: "YRDSB",
      region: "York Region", subjects_needed: ["Math", "English"], languages: ["English", "Somali"],
      weekly_minutes_target: 60, connection_quality: "limited", learning_needs: null,
      guardian_name: "Hodan Osman", guardian_email: "hodan.osman@example.org", guardian_phone: null,
      consent_status: "granted", consent_signed_at: at(-28, 9),
    },
    {
      user_id: "u-stud-4", grade_level: 6, school: "Sharon P.S.", school_board: "YRDSB",
      region: "York Region", subjects_needed: ["Math"], languages: ["English"],
      weekly_minutes_target: 45, connection_quality: "low_data", learning_needs: "Building confidence with fractions.",
      guardian_name: "Dana Wright", guardian_email: "dana.wright@example.org", guardian_phone: null,
      consent_status: "pending", consent_signed_at: null,
    },
  ];

  const tutors: TutorProfile[] = [
    {
      user_id: "u-tutor-1", school: "Richmond Green S.S.", grade_level: 12,
      bio: "Peer tutor for two years. I love making math feel less scary — graphs and slopes are my specialty.",
      subjects: ["Math"], teach_grade_levels: [7, 8, 9, 10], languages: ["English", "Korean"],
      timezone: "America/Toronto", daily_cap_minutes: 120, weekly_cap_minutes: 300,
      status: "active", review_notes: "Strong teaching simulation. Approved.", approved_at: at(-80, 10),
    },
    {
      user_id: "u-tutor-2", school: "Northview Heights S.S.", grade_level: 11,
      bio: "Debate club member. Patient with younger readers and happy to slow down.",
      subjects: ["English"], teach_grade_levels: [3, 4, 5, 6], languages: ["English", "French"],
      timezone: "America/Toronto", daily_cap_minutes: 90, weekly_cap_minutes: 240,
      status: "active", review_notes: "Simulation 85/100. Approved.", approved_at: at(-60, 10),
    },
    {
      user_id: "u-tutor-3", school: "Pierre Elliott Trudeau H.S.", grade_level: 11,
      bio: "Applied to help with elementary reading and math.",
      subjects: ["English", "Math"], teach_grade_levels: [1, 2, 3, 4], languages: ["English", "Italian"],
      timezone: "America/Toronto", daily_cap_minutes: 60, weekly_cap_minutes: 180,
      status: "pending_review", review_notes: null, approved_at: null,
    },
  ];

  const availability: AvailabilityWindow[] = [
    { id: "av-1", tutor_id: "u-tutor-1", weekday: 1, start_minute: 17 * HOUR, end_minute: 20 * HOUR },
    { id: "av-2", tutor_id: "u-tutor-1", weekday: 3, start_minute: 17 * HOUR, end_minute: 20 * HOUR },
    { id: "av-3", tutor_id: "u-tutor-1", weekday: 6, start_minute: 10 * HOUR, end_minute: 13 * HOUR },
    { id: "av-4", tutor_id: "u-tutor-2", weekday: 2, start_minute: 16 * HOUR, end_minute: 19 * HOUR },
    { id: "av-5", tutor_id: "u-tutor-2", weekday: 4, start_minute: 16 * HOUR, end_minute: 18 * HOUR },
  ];

  const classes: Class[] = [
    {
      id: "c-eth-4", name: "Ethiopia cohort — Level 4 English", subject: "English", level: "Level 4",
      curriculum_tag: "Ethiopia Curriculum", description: "Small-group English for the Ethiopia cohort. Focus: reading fluency, vocabulary, pronunciation.",
      tutor_id: "u-tutor-2", supervisor_id: "u-admin", status: "active", created_at: at(-35, 9),
    },
    {
      id: "c-math-9", name: "Grade 9 Math circle", subject: "Math", level: "Grade 9",
      curriculum_tag: "Ontario Curriculum", description: "Weekly drop-in style circle for Grade 9 math: linear relations, algebra, and problem solving.",
      tutor_id: "u-tutor-1", supervisor_id: "u-admin", status: "active", created_at: at(-42, 9),
    },
  ];

  const enrollments: ClassEnrollment[] = [
    { id: "en-1", class_id: "c-eth-4", student_id: "u-stud-1", joined_at: at(-34, 9) },
    { id: "en-2", class_id: "c-eth-4", student_id: "u-stud-3", joined_at: at(-27, 9) },
    { id: "en-3", class_id: "c-math-9", student_id: "u-stud-2", joined_at: at(-41, 9) },
    { id: "en-4", class_id: "c-math-9", student_id: "u-stud-4", joined_at: at(-24, 9) },
  ];

  const sessions: Session[] = [
    { id: "s-1", title: "Linear relations review", subject: "Math", tutor_id: "u-tutor-1", student_id: "u-stud-2", class_id: null, starts_at: at(-40, 17), ends_at: at(-40, 18), status: "completed", series_id: null, daily_room_name: "bridge-edu-s-1", notes: "Worked on slope from two points.", created_at: at(-44, 9) },
    { id: "s-2", title: "Slope practice — follow-up", subject: "Math", tutor_id: "u-tutor-1", student_id: "u-stud-2", class_id: null, starts_at: at(-18, 17), ends_at: at(-18, 18), status: "completed", series_id: "series-tyler", daily_room_name: "bridge-edu-s-2", notes: null, created_at: at(-22, 9) },
    { id: "s-3", title: "Level 4 English — reading circle", subject: "English", tutor_id: "u-tutor-2", student_id: null, class_id: "c-eth-4", starts_at: at(-9, 16), ends_at: at(-9, 17), status: "completed", series_id: null, daily_room_name: "bridge-edu-s-3", notes: "Read 'The Lion and the Mouse' aloud.", created_at: at(-14, 9) },
    { id: "s-4", title: "One-on-one math help", subject: "Math", tutor_id: "u-tutor-1", student_id: "u-stud-2", class_id: null, starts_at: at(1, 17), ends_at: at(1, 18), status: "scheduled", series_id: "series-tyler", daily_room_name: null, notes: null, created_at: at(-6, 9) },
    { id: "s-5", title: "Level 4 English — vocabulary games", subject: "English", tutor_id: "u-tutor-2", student_id: null, class_id: "c-eth-4", starts_at: at(3, 16), ends_at: at(3, 17), status: "scheduled", series_id: null, daily_room_name: null, notes: null, created_at: at(-6, 9) },
    { id: "s-6", title: "Fractions confidence boost", subject: "Math", tutor_id: "u-tutor-1", student_id: "u-stud-4", class_id: null, starts_at: at(-15, 10, 30), ends_at: at(-15, 11, 15), status: "no_show", series_id: null, daily_room_name: "bridge-edu-s-6", notes: null, created_at: at(-20, 9) },
    { id: "s-7", title: "Grade 9 Math circle — week 6", subject: "Math", tutor_id: "u-tutor-1", student_id: null, class_id: "c-math-9", starts_at: at(2, 17), ends_at: at(2, 18), status: "scheduled", series_id: null, daily_room_name: null, notes: null, created_at: at(-10, 9) },
  ];

  const attendance: AttendanceRecord[] = [
    { id: "ad-1", session_id: "s-1", student_id: "u-stud-2", status: "present", minutes: 60, participation: 5, recorded_by: "u-tutor-1" },
    { id: "ad-2", session_id: "s-2", student_id: "u-stud-2", status: "present", minutes: 60, participation: 4, recorded_by: "u-tutor-1" },
    { id: "ad-3", session_id: "s-3", student_id: "u-stud-1", status: "present", minutes: 60, participation: 5, recorded_by: "u-tutor-2" },
    { id: "ad-4", session_id: "s-3", student_id: "u-stud-3", status: "late", minutes: 45, participation: 3, recorded_by: "u-tutor-2" },
    { id: "ad-5", session_id: "s-6", student_id: "u-stud-4", status: "absent", minutes: 0, participation: null, recorded_by: "u-tutor-1" },
  ];

  const assessments = ATTEMPT_SPECS.map(buildAttempt);

  const resources: ResourceSeedRow[] = [
    { id: "r-1", title: "Ethiopia Curriculum — Level 4 English: term 1 lesson pack", description: "Full lesson pack for Level 4 English: reading passages, vocabulary lists and exercises.", type: "lesson_material", subject: "English", level: "Level 4", curriculum_tag: "Ethiopia Curriculum", class_id: "c-eth-4", url: null, content: "Lesson pack contents:\n1. Reading: 'The Clever Hare'\n2. Vocabulary: 20 words with pictures\n3. Grammar: present simple vs. present continuous\n4. Writing: describing your family", low_data: true, size_kb: 220, due_at: null, created_by: "u-tutor-2", created_at: at(-33, 9) },
    { id: "r-2", title: "Pronunciation guide: tricky English sounds", description: "Audio guide for th, r/l and short/long vowels. Works offline once downloaded.", type: "pronunciation_guide", subject: "English", level: "Level 4", curriculum_tag: "Ethiopia Curriculum", class_id: "c-eth-4", url: "https://example.org/audio/pronunciation-l4.mp3", content: null, low_data: true, size_kb: 1200, due_at: null, created_by: "u-tutor-2", created_at: at(-31, 9) },
    { id: "r-3", title: "Level 4 English — class notes, week 8", description: "What we covered this week, plus words to review.", type: "class_note", subject: "English", level: "Level 4", curriculum_tag: "Ethiopia Curriculum", class_id: "c-eth-4", url: null, content: "Week 8 notes:\n- Read 'The Lion and the Mouse' aloud in pairs\n- New words: generous, frightened, promise, Grateful\n- Homework: read one page at home every day", low_data: true, size_kb: 40, due_at: null, created_by: "u-tutor-2", created_at: at(-9, 20) },
    { id: "r-4", title: "Homework: reading comprehension — 'The Lion and the Mouse'", description: "Answer 5 questions about the story we read in class.", type: "homework", subject: "English", level: "Level 4", curriculum_tag: "Ethiopia Curriculum", class_id: "c-eth-4", url: null, content: "1. Why did the lion let the mouse go?\n2. What promise did the mouse make?\n3. How did the mouse help the lion later?\n4. What does this story teach us?\n5. Write your favourite sentence from the story.", low_data: true, size_kb: 15, due_at: at(2, 20), created_by: "u-tutor-2", created_at: at(-9, 20) },
    { id: "r-5", title: "Flashcards: animals vocabulary (12 cards)", description: "Flip-style cards for the animal unit. Print or read on any phone.", type: "flashcards", subject: "English", level: "Level 4", curriculum_tag: "Ethiopia Curriculum", class_id: "c-eth-4", url: null, content: "front: lion | back: a big wild cat\nfront: mouse | back: a very small animal with a long tail\nfront: nest | back: where birds lay eggs\nfront: hunt | back: to look for animals to eat", low_data: true, size_kb: 10, due_at: null, created_by: "u-tutor-2", created_at: at(-30, 9) },
    { id: "r-6", title: "Recording: session Oct 12 — reading practice", description: "Recording of last reading circle. Listen and read along.", type: "recording", subject: "English", level: "Level 4", curriculum_tag: "Ethiopia Curriculum", class_id: "c-eth-4", url: "https://example.org/recordings/eth-reading-oct12.mp4", content: null, low_data: false, size_kb: 48000, due_at: null, created_by: "u-tutor-2", created_at: at(-12, 9) },
    { id: "r-7", title: "Grade 9 math: linear relations summary sheet", description: "One-page summary: slope, intercepts, and graphing lines.", type: "lesson_material", subject: "Math", level: "Grade 9", curriculum_tag: "Ontario Curriculum", class_id: "c-math-9", url: null, content: "Linear relations cheat sheet:\n- slope = rise / run = (y2 − y1) / (x2 − x1)\n- y = mx + b (m = slope, b = y-intercept)\n- horizontal line: y = c (slope 0)\n- vertical line: x = c (undefined slope)", low_data: true, size_kb: 90, due_at: null, created_by: "u-tutor-1", created_at: at(-38, 9) },
    { id: "r-8", title: "Homework: slope practice set", description: "8 practice questions on finding slope from two points.", type: "homework", subject: "Math", level: "Grade 9", curriculum_tag: "Ontario Curriculum", class_id: "c-math-9", url: null, content: "Find the slope through each pair:\n1. (1, 2) and (3, 10)\n2. (0, 5) and (2, 1)\n3. (−2, 3) and (2, 3)\n4. (4, 4) and (6, 8)\n5. Graph y = 2x + 1\n6. Graph y = −x + 4\n7. Where does y = 3x − 6 cross the x-axis?\n8. Where does y = −2x + 5 cross the y-axis?", low_data: true, size_kb: 25, due_at: at(4, 20), created_by: "u-tutor-1", created_at: at(-16, 9) },
    { id: "r-9", title: "Worksheet: one-step equations", description: "Extra practice for solving equations with one variable.", type: "worksheet", subject: "Math", level: "Grade 7–8", curriculum_tag: "Ontario Curriculum", class_id: null, url: "https://example.org/worksheets/one-step-equations.pdf", content: null, low_data: true, size_kb: 180, due_at: null, created_by: "u-tutor-1", created_at: at(-20, 9) },
    { id: "r-10", title: "Recording: math circle week 4 — whiteboard walkthrough", description: "Recording of the week 4 circle: graphing lines together.", type: "recording", subject: "Math", level: "Grade 9", curriculum_tag: "Ontario Curriculum", class_id: "c-math-9", url: "https://example.org/recordings/math-circle-w4.mp4", content: null, low_data: false, size_kb: 52000, due_at: null, created_by: "u-tutor-1", created_at: at(-28, 9) },
    { id: "r-11", title: "Pronunciation guide: science terms", description: "Common science words students ask about, with slow/fast audio.", type: "pronunciation_guide", subject: "Science", level: "Grade 8", curriculum_tag: "Ontario Curriculum", class_id: null, url: "https://example.org/audio/science-terms.mp3", content: null, low_data: true, size_kb: 800, due_at: null, created_by: "u-admin", created_at: at(-18, 9) },
    { id: "r-12", title: "Study plan template (printable)", description: "A one-page weekly study plan you can print and fill in.", type: "worksheet", subject: null, level: null, curriculum_tag: null, class_id: null, url: "https://example.org/templates/study-plan.pdf", content: null, low_data: true, size_kb: 60, due_at: null, created_by: "u-admin", created_at: at(-22, 9) },
  ];

  const homeworkSubmissions: HomeworkSubmission[] = [
    { id: "hs-1", homework_id: "r-4", student_id: "u-stud-3", note: "Answers 1-5 done. My favourite sentence: 'A friend in need is a friend indeed.'", submitted_at: at(-4, 18) },
  ];

  const feedback: FeedbackEntry[] = [
    { id: "fb-1", kind: "session", session_id: "s-1", from_user_id: "u-stud-2", from_role: "student", about_user_id: "u-tutor-1", rating: 5, comment: "She explained slope with a real-life example and never rushed me.", tags: ["patient", "clear explanations"], created_at: at(-39, 19) },
    { id: "fb-2", kind: "session", session_id: "s-1", from_user_id: "u-tutor-1", from_role: "tutor", about_user_id: "u-stud-2", rating: 4, comment: "Asked great questions once he got comfortable.", tags: ["asked good questions"], created_at: at(-39, 20) },
    { id: "fb-3", kind: "session", session_id: "s-3", from_user_id: "u-stud-1", from_role: "student", about_user_id: "u-tutor-2", rating: 5, comment: "I could read out loud without feeling shy.", tags: ["encouraging"], created_at: at(-8, 19) },
    { id: "fb-4", kind: "platform", session_id: null, from_user_id: "u-stud-3", from_role: "student", about_user_id: null, rating: 4, comment: "Easy to join my class. Sometimes the video freezes on my connection.", tags: ["easy to use", "video quality"], created_at: at(-7, 12) },
    { id: "fb-5", kind: "platform", session_id: null, from_user_id: "u-tutor-2", from_role: "tutor", about_user_id: null, rating: 5, comment: "The volunteer hour tracker is great for my co-op application.", tags: ["volunteer hours"], created_at: at(-5, 10) },
  ];

  const reports: SafeguardingReport[] = [
    { id: "rep-1", reporter_id: "u-stud-3", anonymous: false, session_id: "s-3", class_id: "c-eth-4", subject_user_id: null, category: "privacy_concern", severity: "medium", details: "A student in my class shared their phone number in the chat. I did not think we were supposed to do that.", status: "open", review_notes: null, reviewed_by: null, created_at: at(-8, 21), updated_at: at(-8, 21) },
    { id: "rep-2", reporter_id: null, anonymous: true, session_id: null, class_id: "c-math-9", subject_user_id: null, category: "inappropriate_conduct", severity: "high", details: "Someone was teasing another student in the chat during the session.", status: "under_review", review_notes: "Watching next session; reviewing chat log.", reviewed_by: "u-admin", created_at: at(-11, 21), updated_at: at(-10, 9) },
  ];

  const tutorAssessments: TutorAssessment[] = [
    {
      id: "ta-1", tutor_id: "u-tutor-1", subject: "Math",
      scenario: "A grade 9 student who cannot see how slope relates to steepness and gets the rise/run order backwards.",
      messages: [], scores: { knowledge: 19, quality: 36, teaching: 17, organization: 16, total: 88 },
      feedback: { strengths: ["Used a staircase analogy that made rise/run click", "Kept a steady pace and paused for questions"], improvements: ["One formula slip near the end", "Could set a clearer agenda at the start"] },
      passed: true, created_at: at(-88, 10), completed_at: at(-88, 11),
    },
    {
      id: "ta-2", tutor_id: "u-tutor-2", subject: "English",
      scenario: "A grade 4 student with a language barrier who is shy about reading out loud and confuses similar-sounding words.",
      messages: [], scores: { knowledge: 18, quality: 34, teaching: 17, organization: 16, total: 85 },
      feedback: { strengths: ["Explained with a good analogy and friendly tone", "Asked the learner to explain back", "Great pace — not too fast or slow"], improvements: ["A couple of grammar rules were not quite accurate", "Lesson ran slightly over time"] },
      passed: true, created_at: at(-70, 10), completed_at: at(-70, 11),
    },
  ];

  const sessionMessages: SessionMessage[] = [
    { id: "msg-1", session_id: "s-1", author_id: "u-stud-2", author_role: "student", author_name: "Tyler Chen", content: "hi! I'm here", created_at: at(-40, 17, 1) },
    { id: "msg-2", session_id: "s-1", author_id: "u-tutor-1", author_role: "tutor", author_name: "Daniel Kim", content: "Hey Tyler! Grab your notebook — we'll warm up with one quick graph.", created_at: at(-40, 17, 2) },
    { id: "msg-3", session_id: "s-1", author_id: "u-stud-2", author_role: "student", author_name: "Tyler Chen", content: "ok, so rise/run is the same as steepness?", created_at: at(-40, 17, 40) },
    { id: "msg-4", session_id: "s-1", author_id: "u-tutor-1", author_role: "tutor", author_name: "Daniel Kim", content: "Exactly. Think of a staircase: rise is how tall each step is, run is how deep.", created_at: at(-40, 17, 41) },
  ];

  return {
    profiles,
    students,
    tutors,
    availability,
    classes,
    enrollments,
    sessions,
    attendance,
    assessments,
    resources,
    homeworkSubmissions,
    feedback,
    reports,
    tutorAssessments,
    sessionMessages,
  };
}
