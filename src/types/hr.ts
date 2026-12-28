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
  | "promotion"
  | "relieving"
  | "experience";

export type PdfAlignment = "left" | "center" | "right";

export type PdfTemplateId =
  | "blue-wave"
  | "corporate-angular"
  | "executive-gold"
  | "modern-blue-corner"
  | "classic-professional"
  | "custom";

export interface PdfLayoutSettings {
  marginTop: number;
  marginBottom: number;
  marginLeft: number;
  marginRight: number;
  sectionSpacing: number;
  lineSpacing: number;
  paragraphSpacing: number;
  logoAlign: PdfAlignment;
  titleAlign: PdfAlignment;
  recipientAlign: PdfAlignment;
  bodyAlign: PdfAlignment;
  signatureAlign: PdfAlignment;
  logoSize: number;
  logoOffsetX: number;
  logoOffsetY: number;
  signatureSize: number;
  signatureOffsetX: number;
  signatureOffsetY: number;
  customLogoDataUrl?: string | null;
  hideLogo?: boolean;
  customSignatureDataUrl?: string | null;
  templateId?: PdfTemplateId;
  customTemplateDataUrl?: string | null;
  headerAlign?: PdfAlignment;
  headerLineSpacing?: number;
}

export const DEFAULT_PDF_LAYOUT: PdfLayoutSettings = {
  marginTop: 56,
  marginBottom: 56,
  marginLeft: 50,
  marginRight: 50,
  sectionSpacing: 18,
  lineSpacing: 14,
  paragraphSpacing: 14,
  logoAlign: "left",
  titleAlign: "center",
  recipientAlign: "left",
  bodyAlign: "left",
  signatureAlign: "right",
  logoSize: 48,
  logoOffsetX: 0,
  logoOffsetY: 0,
  signatureSize: 95,
  signatureOffsetX: 0,
  signatureOffsetY: 0,
  customLogoDataUrl: null,
  hideLogo: false,
  customSignatureDataUrl: null,
  templateId: "blue-wave",
  customTemplateDataUrl: null,
  headerAlign: "left",
  headerLineSpacing: 12,
};

export interface DocumentFields {
  docType: DocumentType;
  companyName: string;
  companyAddress: string;
  companyWebsite: string;
  companyPhone: string;
  companyEmail: string;
  brandColor: string;
  issueDate: string;
  candidateName: string;
  candidateEmail: string;
  candidateAddress: string;
  jobTitle: string;
  previousJobTitle: string;
  department: string;
  workLocation: string;
  joiningDate: string;
  lastWorkingDate: string;
  offerDeadline: string;
  employmentType: string;
  probationPeriod: string;
  confirmationDate: string;
  handoverDetails: string;
  salutationText: string;
  openingParagraph: string;
  sectionHeading: string;
  detailsSummary: string;
  salary: string;
  managerName: string;
  signatoryName: string;
  signatoryTitle: string;
  customNotes: string;
  layout?: PdfLayoutSettings;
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
