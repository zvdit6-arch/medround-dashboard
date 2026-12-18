export type AcuityLevel = "critical" | "watch" | "stable" | "plan_dc";

export type CodeStatus = "full_code" | "dnr" | "dnr_dni" | "comfort";

export type TeamCode = string;

export interface TeamConfig {
  id: string; // e.g., "A", "B", "C"
  label: string; // e.g., "สาย A"
  color: string; // hex color, e.g., "#60A5FA"
}

export type ProblemStatus = "active" | "improving" | "resolved";

export type MedCategory =
  | "antibiotic"
  | "vasopressor"
  | "steroid"
  | "anticoagulant"
  | "diuretic"
  | "insulin"
  | "other";

export type TodoCategory =
  | "lab"
  | "imaging"
  | "consult"
  | "procedure"
  | "order"
  | "dc"
  | "other";

export interface AdmissionPE {
  ga: string;
  vitals: string;
  heent: string;
  heart: string;
  lungs: string;
  abdomen: string;
  extremities: string;
  neuro: string;
  other?: string;
}

export interface AdmissionHistory {
  cc: string;
  pi: string;
  pastHistory: string;
  homeMeds: string;
  socialHistory: string;
  admissionPE: AdmissionPE;
  initialWorkup: string;
}

export interface ProblemItem {
  id: string;
  title: string;
  status: ProblemStatus;
  assessment: string;
  plan: string;
}

export interface MedicationItem {
  id: string;
  name: string;
  dose: string;
  route: string;
  frequency: string;
  category: MedCategory;
  startDate: string; // YYYY-MM-DD
  plannedDays?: number;
  isActive: boolean;
  note?: string;
}

export interface DailyVitals {
  temp: string;
  bp: string;
  pr: string;
  rr: string;
  spo2: string;
  o2Support: string;
}

export interface DailyIO {
  intake: string;
  output: string;
  net: string;
}

export interface DailyProgressEntry {
  id: string;
  date: string; // YYYY-MM-DD
  vitals: DailyVitals;
  io: DailyIO;
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
  author: string;
  updatedAt: string;
}

export interface LabEntry {
  id: string;
  date: string; // YYYY-MM-DD
  time?: string;
  hb?: string;
  hct?: string;
  wbc?: string;
  plt?: string;
  bun?: string;
  cr?: string;
  na?: string;
  k?: string;
  cl?: string;
  hco3?: string;
  ast?: string;
  alt?: string;
  tb?: string;
  inr?: string;
  lactate?: string;
  culture?: string;
  imaging?: string;
  other?: string;
}

export interface TodoItem {
  id: string;
  text: string;
  category: TodoCategory;
  dueTime?: string;
  assignee?: string;
  completed: boolean;
  urgent: boolean;
}

export interface PatientCase {
  id: string;
  roomId: string;
  bedNumber: string;
  ward: string;
  team: TeamCode;
  hn?: string;
  alias: string;
  age: number;
  sex: "M" | "F";
  admitDate: string; // YYYY-MM-DD
  underlying: string;
  diagnosis: string;
  codeStatus: CodeStatus;
  advanceCarePlan?: string;
  allergies: string;
  acuity: AcuityLevel;
  ownerName: string;
  isArchived: boolean;
  deletedAt?: string;
  admissionHistory: AdmissionHistory;
  problems: ProblemItem[];
  medications: MedicationItem[];
  dailyProgress: DailyProgressEntry[];
  labs: LabEntry[];
  todos: TodoItem[];
  notes?: string;
  updatedBy: string;
  updatedAt: string;
}

export interface WardRoom {
  id: string;
  code: string;
  name: string;
  mode: "cloud" | "local";
}
