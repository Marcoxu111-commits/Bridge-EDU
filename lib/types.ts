export type Role = "student" | "tutor" | "admin";

export interface Profile {
  id: string;
  role: Role;
  full_name: string;
  email: string;
  phone: string | null;
  avatar_seed: string;
  created_at: string;
}

export type ConsentStatus = "pending" | "granted" | "declined";
export type ConnectionQuality = "good" | "limited" | "low_data";

export interface StudentProfile {
  user_id: string;
  grade_level: number;
  school: string | null;
  school_board: string | null;
  region: string | null;
  subjects_needed: string[];
  languages: string[];
  weekly_minutes_target: number;
  connection_quality: ConnectionQuality;
  learning_needs: string | null;
  guardian_name: string | null;
  guardian_email: string | null;
  guardian_phone: string | null;
  consent_status: ConsentStatus;
  consent_signed_at: string | null;
}

export type TutorStatus = "pending_review" | "active" | "suspended";

export interface TutorProfile {
  user_id: string;
  school: string | null;
  grade_level: number | null;
  bio: string | null;
  subjects: string[];
  teach_grade_levels: number[];
  languages: string[];
  timezone: string;
  daily_cap_minutes: number;
  weekly_cap_minutes: number;
  status: TutorStatus;
  review_notes: string | null;
  approved_at: string | null;
}

export interface AvailabilityWindow {
  id: string;
  tutor_id: string;
  /** 0 = Sunday ... 6 = Saturday */
  weekday: number;
  /** Minutes from midnight in the tutor's timezone. */
  start_minute: number;
  end_minute: number;
}

export interface Class {
  id: string;
  name: string;
  subject: string;
  level: string;
  curriculum_tag: string | null;
  description: string | null;
  tutor_id: string | null;
  supervisor_id: string | null;
  status: "active" | "archived";
  created_at: string;
}

export interface ClassEnrollment {
  id: string;
  class_id: string;
  student_id: string;
  joined_at: string;
}

export type SessionStatus = "scheduled" | "completed" | "no_show" | "cancelled";

export interface Session {
  id: string;
  title: string;
  subject: string;
  tutor_id: string;
  student_id: string | null;
  class_id: string | null;
  starts_at: string;
  ends_at: string;
  status: SessionStatus;
  series_id: string | null;
  daily_room_name: string | null;
  notes: string | null;
  created_at: string;
}

export type AttendanceStatus = "present" | "late" | "absent" | "excused";

export interface AttendanceRecord {
  id: string;
  session_id: string;
  student_id: string;
  status: AttendanceStatus;
  minutes: number;
  participation: number | null;
  recorded_by: string | null;
}

export type DiagnosticSubject = "math" | "english";

export interface DiagnosticItem {
  id: string;
  skill: string;
  question: string;
  choices: string[];
  answer: number;
  explanation: string;
}

export type AssessmentKind = "initial" | "followup";

export interface AssessmentAttempt {
  id: string;
  student_id: string;
  subject: DiagnosticSubject;
  grade_band: string;
  kind: AssessmentKind;
  item_ids: string[];
  answers: number[];
  correct: boolean[];
  score_pct: number | null;
  skill_scores: Record<string, { correct: number; total: number }> | null;
  started_at: string;
  submitted_at: string | null;
}

export type ResourceType =
  | "lesson_material"
  | "homework"
  | "recording"
  | "pronunciation_guide"
  | "class_note"
  | "flashcards"
  | "worksheet";

export interface Resource {
  id: string;
  title: string;
  description: string | null;
  type: ResourceType;
  subject: string | null;
  level: string | null;
  curriculum_tag: string | null;
  class_id: string | null;
  url: string | null;
  content: string | null;
  low_data: boolean;
  size_kb: number | null;
  due_at: string | null;
  created_by: string | null;
  created_at: string;
}

export interface HomeworkSubmission {
  id: string;
  homework_id: string;
  student_id: string;
  note: string | null;
  submitted_at: string;
}

export type FeedbackKind = "platform" | "session";

export interface FeedbackEntry {
  id: string;
  kind: FeedbackKind;
  session_id: string | null;
  from_user_id: string;
  from_role: Role;
  about_user_id: string | null;
  rating: number;
  comment: string | null;
  tags: string[];
  created_at: string;
}

export type ReportCategory =
  | "inappropriate_conduct"
  | "safety_concern"
  | "privacy_concern"
  | "technical_issue"
  | "other";

export type ReportSeverity = "low" | "medium" | "high" | "critical";

export type ReportStatus =
  | "open"
  | "under_review"
  | "action_taken"
  | "escalated"
  | "closed";

export interface SafeguardingReport {
  id: string;
  reporter_id: string | null;
  anonymous: boolean;
  session_id: string | null;
  class_id: string | null;
  subject_user_id: string | null;
  category: ReportCategory;
  severity: ReportSeverity;
  details: string;
  status: ReportStatus;
  review_notes: string | null;
  reviewed_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface RubricScores {
  knowledge: number;
  quality: number;
  teaching: number;
  organization: number;
  total: number;
}

export interface AssessmentFeedback {
  strengths: string[];
  improvements: string[];
}

export type SimulationTurn = { role: "tutor" | "ai_student"; content: string };

export interface TutorAssessment {
  id: string;
  tutor_id: string;
  subject: string;
  scenario: string;
  messages: SimulationTurn[];
  scores: RubricScores | null;
  feedback: AssessmentFeedback | null;
  passed: boolean | null;
  created_at: string;
  completed_at: string | null;
}

export interface LessonPlan {
  objective: string;
  warm_up: string;
  lesson_steps: string[];
  practice: string[];
  check_for_understanding: string[];
  notes: string | null;
}

export interface OfflinePackage {
  title: string;
  summary: string;
  fill_in_notes: string[];
  flashcards: { front: string; back: string }[];
  practice: string[];
  next_steps: string[];
}

export interface SessionMessage {
  id: string;
  session_id: string;
  author_id: string;
  author_role: Role;
  author_name: string;
  content: string;
  created_at: string;
}

export interface SuggestedTutor {
  tutor: Profile & { tutor: TutorProfile };
  score: number;
  reasons: string[];
}

export interface VolunteerSummary {
  total_minutes: number;
  completed_sessions: number;
  students_helped: number;
  weekly_minutes: number;
  weekly_cap_minutes: number;
  recent_entries: { date: string; minutes: number; session_title: string }[];
}

export interface StudentProgress {
  initial_score: number | null;
  latest_score: number | null;
  delta_growth: number | null;
  attempts: {
    id: string;
    subject: DiagnosticSubject;
    kind: AssessmentKind;
    score_pct: number;
    submitted_at: string;
  }[];
  skill_trends: Record<
    string,
    { initial: number | null; latest: number | null }
  >;
  attendance_rate: number | null;
  participation_avg: number | null;
}

export interface OrgStats {
  students: number;
  tutors_active: number;
  tutors_pending: number;
  sessions_completed: number;
  sessions_upcoming: number;
  volunteer_hours: number;
  avg_delta_growth: number | null;
  open_reports: number;
  open_feedback: number;
}
