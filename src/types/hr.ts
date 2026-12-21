export type NavRoute =
  | "/"
  | "/courses"
  | "/recruitment"
  | "/documents"
  | "/simulator"
  | "/quizzes"
  | "/certificates"
  | "/trainer"
  | "/settings";

export interface UserProfile {
  name: string;
  role: string;
  companyName: string;
  email: string;
  themePreference: "light" | "slate";
}

export interface Lesson {
  id: string;
  title: string;
  duration: string;
  summary: string;
  content: string[];
  keyTakeaways: string[];
}

export interface Course {
  id: string;
  title: string;
  category:
    | "Recruitment"
    | "Onboarding"
    | "Compliance"
    | "Performance"
    | "Compensation"
    | "Employee Relations";
  level: "Beginner" | "Intermediate" | "Advanced";
  duration: string;
  instructor: string;
  description: string;
  accentColor: string;
  lessons: Lesson[];
}

export type CandidateStage =
  | "Applied"
  | "Screening"
  | "Interview"
  | "Offer"
  | "Hired"
  | "Rejected";

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  department: string;
  stage: CandidateStage;
  experience: string;
  appliedDate: string;
  interviewDate?: string;
  interviewTime?: string;
  interviewer?: string;
  rating: number;
  notes: string;
}

export type DocumentType =
  | "offer"
  | "appointment"
  | "confirmation"
  | "relieving"
  | "experience";

export interface DocumentFields {
  docType: DocumentType;
  companyName: string;
  companyAddress: string;
  brandColor: string;
  issueDate: string;
  candidateName: string;
  candidateEmail: string;
  jobTitle: string;
  department: string;
  joiningDate: string;
  lastWorkingDate: string;
  salary: string;
  managerName: string;
  signatoryName: string;
  signatoryTitle: string;
  customNotes: string;
}

export interface ScenarioOption {
  id: string;
  label: string;
  isOptimal: boolean;
  feedback: string;
  impactScore: number;
}

export interface ScenarioStep {
  id: string;
  prompt: string;
  options: ScenarioOption[];
}

export interface SimulationScenario {
  id: string;
  category:
    | "Onboarding"
    | "Promotion"
    | "Department Transfer"
    | "Performance Discussion"
    | "Offboarding";
  title: string;
  employeeName: string;
  employeeRole: string;
  context: string;
  steps: ScenarioStep[];
}

export interface QuizQuestion {
  id: string;
  category:
    | "Recruitment"
    | "Compliance"
    | "Performance"
    | "Compensation"
    | "Employee Relations";
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  category: string;
  score: number;
  total: number;
  percentage: number;
  date: string;
}

export type CertificateTemplate = "classic" | "modern" | "executive";

export interface CertificateRecord {
  id: string;
  template: CertificateTemplate;
  learnerName: string;
  courseName: string;
  completionDate: string;
  issuedAt: string;
}

export interface LearnerRecord {
  id: string;
  name: string;
  email: string;
  department: string;
  assignedCourseIds: string[];
  completedCourseIds: string[];
  avgQuizScore: number;
  lastActive: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  category: "course" | "recruitment" | "document" | "quiz" | "simulator" | "certificate";
  timestamp: string;
}

export interface HRAppState {
  profile: UserProfile;
  completedLessonIds: string[];
  candidates: Candidate[];
  quizAttempts: QuizAttempt[];
  certificates: CertificateRecord[];
  completedScenarioIds: string[];
  learners: LearnerRecord[];
  activities: ActivityItem[];
}
