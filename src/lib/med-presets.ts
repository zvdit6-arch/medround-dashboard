import type { MedCategory } from "../types/clinical";

export interface MedPreset {
  name: string;
  aliases?: string[];
  category: MedCategory;
  dose: string;
  route: string;
  frequency: string;
  plannedDays?: number;
  note?: string;
}

export const COMMON_MED_PRESETS: MedPreset[] = [
  // Antibiotics
  {
    name: "Ceftriaxone",
    aliases: ["ctx", "rocephin"],
    category: "antibiotic",
    dose: "2 g",
    route: "IV",
    frequency: "OD",
    plannedDays: 7,
  },
  {
    name: "Tazocin (Pip/Tazo)",
    aliases: ["piperacillin", "tazobactam", "piptazo"],
    category: "antibiotic",
    dose: "4.5 g",
    route: "IV",
    frequency: "q6h",
    plannedDays: 7,
  },
  {
    name: "Meropenem",
    aliases: ["mero"],
    category: "antibiotic",
    dose: "1 g",
    route: "IV",
    frequency: "q8h",
    plannedDays: 7,
  },
  {
    name: "Ceftazidime",
    aliases: ["ftz", "fortum"],
    category: "antibiotic",
    dose: "2 g",
    route: "IV",
    frequency: "q8h",
    plannedDays: 7,
  },
  {
    name: "Cefepime",
    aliases: ["maxipime"],
    category: "antibiotic",
    dose: "2 g",
    route: "IV",
    frequency: "q8h",
    plannedDays: 7,
  },
  {
    name: "Augmentin (Amox/Clav)",
    aliases: ["amoxi", "co-amoxiclav"],
    category: "antibiotic",
    dose: "1.2 g",
    route: "IV",
    frequency: "q8h",
    plannedDays: 7,
  },
  {
    name: "Azithromycin",
    aliases: ["azithro", "zithromax"],
    category: "antibiotic",
    dose: "500 mg",
    route: "PO",
    frequency: "OD",
    plannedDays: 3,
  },
  {
    name: "Levofloxacin",
    aliases: ["levo", "cravit"],
    category: "antibiotic",
    dose: "750 mg",
    route: "IV",
    frequency: "OD",
    plannedDays: 5,
  },
  {
    name: "Vancomycin",
    aliases: ["vanco"],
    category: "antibiotic",
    dose: "1 g",
    route: "IV",
    frequency: "q12h",
    plannedDays: 7,
    note: "Check trough level",
  },
  {
    name: "Metronidazole",
    aliases: ["flagyl", "metro"],
    category: "antibiotic",
    dose: "500 mg",
    route: "IV",
    frequency: "q8h",
    plannedDays: 7,
  },
  {
    name: "Clindamycin",
    aliases: ["clinda"],
    category: "antibiotic",
    dose: "600 mg",
    route: "IV",
    frequency: "q8h",
    plannedDays: 7,
  },
  {
    name: "Doxycycline",
    aliases: ["doxy"],
    category: "antibiotic",
    dose: "100 mg",
    route: "PO",
    frequency: "bid",
    plannedDays: 7,
  },
  {
    name: "Bactrim (TMP/SMX)",
    aliases: ["cotrimoxazole", "smx"],
    category: "antibiotic",
    dose: "2 tabs",
    route: "PO",
    frequency: "bid",
    plannedDays: 7,
  },
  {
    name: "Colistin",
    aliases: ["colistimethate"],
    category: "antibiotic",
    dose: "150 mg",
    route: "IV",
    frequency: "q12h",
    plannedDays: 7,
    note: "Adjust by CrCl",
  },
  // Vasopressors & Drips
  {
    name: "Norepinephrine (4:250)",
    aliases: ["ne", "levophed"],
    category: "vasopressor",
    dose: "5 mL/hr",
    route: "IV drip",
    frequency: "titrate",
    note: "Keep MAP >= 65",
  },
  {
    name: "Octreotide",
    aliases: ["sandostatin"],
    category: "other",
    dose: "50 mcg/hr",
    route: "IV drip",
    frequency: "cont",
    plannedDays: 3,
  },
  {
    name: "Pantoprazole drip",
    aliases: ["ppi", "controloc"],
    category: "other",
    dose: "8 mg/hr",
    route: "IV drip",
    frequency: "cont",
    plannedDays: 3,
  },
  // Diuretics
  {
    name: "Furosemide (Lasix)",
    aliases: ["lasix", "furo"],
    category: "diuretic",
    dose: "40 mg",
    route: "IV",
    frequency: "q12h",
  },
  // Steroids
  {
    name: "Dexamethasone",
    aliases: ["dexa"],
    category: "steroid",
    dose: "4 mg",
    route: "IV",
    frequency: "q6h",
  },
  {
    name: "Hydrocortisone",
    aliases: ["hydro"],
    category: "steroid",
    dose: "50 mg",
    route: "IV",
    frequency: "q6h",
  },
  {
    name: "Prednisolone",
    aliases: ["pred"],
    category: "steroid",
    dose: "30 mg",
    route: "PO",
    frequency: "OD",
  },
  // Anticoagulants
  {
    name: "Enoxaparin (Clexane)",
    aliases: ["clexane", "lmwh"],
    category: "anticoagulant",
    dose: "0.6 mL",
    route: "SC",
    frequency: "q12h",
  },
  {
    name: "Warfarin",
    aliases: ["coumadin"],
    category: "anticoagulant",
    dose: "3 mg",
    route: "PO",
    frequency: "OD",
  },
  // Insulin
  {
    name: "Mixtard",
    aliases: ["insulin"],
    category: "insulin",
    dose: "14-0-10 U",
    route: "SC",
    frequency: "AC",
  },
  {
    name: "RI sliding scale",
    aliases: ["ri", "regular insulin"],
    category: "insulin",
    dose: "per DTX",
    route: "SC",
    frequency: "q6h",
  },
];

export const DOSE_SUGGESTIONS: Record<MedCategory, string[]> = {
  antibiotic: ["500 mg", "750 mg", "1 g", "1.2 g", "2 g", "4.5 g", "600 mg", "100 mg"],
  vasopressor: ["4 mL/hr", "8 mL/hr", "12 mL/hr", "0.1 mcg/kg/min"],
  steroid: ["4 mg", "5 mg", "30 mg", "50 mg", "100 mg"],
  anticoagulant: ["0.4 mL", "0.6 mL", "2 mg", "3 mg", "5 mg"],
  diuretic: ["20 mg", "40 mg", "80 mg", "10 mg/hr"],
  insulin: ["10-0-6 U", "14-0-10 U", "10 U", "per DTX"],
  other: ["20 mg", "40 mg", "500 mg", "1 tab", "30 mL"],
};

export const ROUTE_SUGGESTIONS = ["IV", "IV drip", "PO", "SC", "NB"];

export const FREQ_SUGGESTIONS = ["OD", "q12h", "q8h", "q6h", "bid", "tid", "PRN", "cont"];

export const PLAN_DAY_SUGGESTIONS = ["3", "5", "7", "10", "14"];

export function searchMedPresets(query: string): MedPreset[] {
  const q = query.trim().toLowerCase();
  if (!q) return COMMON_MED_PRESETS.slice(0, 6);
  return COMMON_MED_PRESETS.filter(
    (m) =>
      m.name.toLowerCase().includes(q) ||
      m.aliases?.some((a) => a.toLowerCase().includes(q))
  ).slice(0, 6);
}
