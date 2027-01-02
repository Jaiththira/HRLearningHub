export interface WorkspaceDetails {
  companyEmail: string;
  companyPhone: string;
  companyWebsite: string;
  companyAddress: string;
  departmentName: string;
  departmentCode: string;
  departmentHead: string;
  designation: string;
  branchName: string;
  branchCode: string;
  branchLocation: string;
  branchManager: string;
  branchContact: string;
  workspaceName: string;
  workspaceId: string;
  workspaceOwner: string;
  country: string;
  region: string;
  timezone: string;
  currency: string;
  dateFormat: string;
  workspaceLanguage: string;
  portalName: string;
  brandColor: string;
  logoDataUrl: string;
}

export interface UserProfile {
  name: string;
  role: string;
  companyName: string;
  email: string;
  mobileNumber?: string;
  employeeId?: string;
  department?: string;
  joiningDate?: string;
  languagePreference?: string;
  photoDataUrl?: string;
  workspaceDetails?: Partial<WorkspaceDetails>;
  workspaceDefaultsVersion?: number;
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
  interviewMode?: "In Person" | "Online" | "";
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
  | "navy-gold"
  | "corporate-angular"
  | "executive-gold"
  | "modern-blue-corner"
  | "classic-professional"
  | "custom";

export type HeaderElementKey = "companyName" | "companyWebsite" | "companyPhone" | "companyEmail" | "companyAddress";

export interface HeaderElementStyle {
  align: PdfAlignment;
  size: number;
  line: number;
  x: number;
  y: number;
}

export const DEFAULT_HEADER_ELEMENT_STYLES: Record<HeaderElementKey, HeaderElementStyle> = {
  companyName: { align: "left", size: 14, line: 16, x: 0, y: 0 },
  companyWebsite: { align: "left", size: 10, line: 14, x: 0, y: 0 },
  companyPhone: { align: "right", size: 9, line: 12, x: 0, y: 0 },
  companyEmail: { align: "right", size: 9, line: 12, x: 0, y: 0 },
  companyAddress: { align: "right", size: 9, line: 12, x: 0, y: 0 },
};

export interface PdfLayoutSettings {
  headerElementStyles?: Record<HeaderElementKey, HeaderElementStyle>;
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
  headerOffsetX?: number;
  headerOffsetY?: number;
  headerFontSize?: number;
  dividerOffsetX?: number;
  dividerWidth?: number;
  recipientOffsetX?: number;
  recipientOffsetY?: number;
  bodyOffsetX?: number;
  bodyOffsetY?: number;
  titleOffsetX?: number;
  titleOffsetY?: number;
  dividerOffsetY?: number;
  dividerThickness?: number;
  dividerColor?: string;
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
  headerOffsetX: 0,
  headerOffsetY: 0,
  headerFontSize: 16,
  dividerOffsetX: 0,
  dividerWidth: 495,
  recipientOffsetX: 0,
  recipientOffsetY: 0,
  bodyOffsetX: 0,
  bodyOffsetY: 0,
  titleOffsetX: 0,
  titleOffsetY: 0,
  dividerOffsetY: 0,
  dividerThickness: 1.5,
  dividerColor: "",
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
