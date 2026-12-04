export type SectionId = 'aptitude' | 'reasoning' | 'mechanical';

export type TopicId =
  | 'General Aptitude'
  | 'Reasoning'
  | 'Strength of Materials'
  | 'Theory of Machines & Vibrations'
  | 'Machine Design'
  | 'Fluid Mechanics & Turbomachinery'
  | 'Thermodynamics & Power Cycles'
  | 'Heat Transfer'
  | 'Manufacturing & Metrology'
  | 'Engineering Materials'
  | 'Industrial Engineering & OR';

export type Difficulty = 'Easy' | 'Moderate' | 'Hard';

export interface Question {
  id: string;
  section: SectionId;
  questionNumber: number;
  text: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  topic: TopicId;
  subtopic: string;
  difficulty: Difficulty;
  explanation: string;
  sourceTag?: string;
}

export interface ExamSectionMeta {
  id: SectionId;
  name: string;
  shortName: string;
  questionCount: number;
}

export type YearGroup =
  | '2025'
  | '2024'
  | '2023'
  | '2020–2022'
  | '2017–2019'
  | '2014–2016'
  | 'Practice Sets';

export interface AuthUser {
  username: string;
  displayName: string;
}

export type ActivityEventType = 'login' | 'register' | 'exam_submitted';

export interface ActivityEvent {
  id: string;
  type: ActivityEventType;
  username: string;
  displayName: string;
  timestamp: string;
  paperTitle?: string;
  examYear?: string;
  netScore?: number;
  maxMarks?: number;
  accuracyPct?: number;
}

export interface AccountActivitySummary {
  username: string;
  displayName: string;
  createdAt: string;
  signInCount: number;
  lastSignInAt: string | null;
  attemptsCount: number;
  bestScore: number | null;
}

export interface MockTest {
  id: string;
  title: string;
  subtitle: string;
  category: 'Official PYQ' | 'Year-Wise PYQ Archive' | 'TCS Practice Set' | 'Internet & YT Marathon' | 'Custom Upload';
  examYear: string;
  yearGroup: YearGroup;
  examDate?: string;
  durationMinutes: number;
  positiveMarks: number;
  negativeMarks: number;
  difficultyScore10: number; // 1.0 to 10.0 scale
  difficultyLabel: string;
  sourceInfo: string;
  sections: ExamSectionMeta[];
  questions: Question[];
}

export type QuestionVisitStatus =
  | 'not_visited'
  | 'not_answered'
  | 'answered'
  | 'marked'
  | 'answered_marked';

export interface QuestionResponseState {
  selectedOption: number | null;
  status: QuestionVisitStatus;
  timeSpentSeconds: number;
}

export interface TopicStat {
  topic: TopicId;
  total: number;
  attempted: number;
  correct: number;
  wrong: number;
  skipped: number;
  score: number;
  maxScore: number;
  accuracyPct: number;
  scorePct: number;
  isWeak: boolean;
  priority: 'Critical' | 'High' | 'Moderate' | 'Strong';
  missedSubtopics: string[];
}

export interface SectionStat {
  id: SectionId;
  name: string;
  total: number;
  attempted: number;
  correct: number;
  wrong: number;
  skipped: number;
  score: number;
  maxScore: number;
  accuracyPct: number;
  timeSpentSeconds: number;
}

export interface ExamResult {
  testId: string;
  testTitle: string;
  submittedAt: string;
  totalQuestions: number;
  attempted: number;
  correct: number;
  wrong: number;
  skipped: number;
  rawPositive: number;
  negativePenalty: number;
  netScore: number;
  maxScore: number;
  percentage: number;
  accuracyPct: number;
  timeUsedSeconds: number;
  paperDifficulty10: number;
  paperDifficultyBreakdown: {
    Easy: { total: number; correct: number; wrong: number };
    Moderate: { total: number; correct: number; wrong: number };
    Hard: { total: number; correct: number; wrong: number };
  };
  sectionStats: SectionStat[];
  topicStats: TopicStat[];
  weakTopics: TopicStat[];
  studyPlanTopics: { topic: TopicId; subtopics: string[]; priority: string; reason: string }[];
  responses: Record<string, QuestionResponseState>;
}

export interface TopicExtraQuestion {
  q: string;
  options: [string, string, string, string];
  ans: 0 | 1 | 2 | 3;
  source: string;
  explanation: string;
}

export interface TopicShortNote {
  topic: TopicId;
  summary: string;
  keyFormulas: string[];
  highYieldTraps: string[];
  mustReviseSubtopics: string[];
  extraQuestions: TopicExtraQuestion[]; // Strictly 5 PYQ/Internet questions
}
