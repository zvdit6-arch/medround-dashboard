import type { AdmissionHistory, AdmissionPE } from "../types/clinical";

export interface ParsedClerkingResult {
  bedNumber?: string;
  alias?: string;
  hn?: string;
  age?: number;
  sex?: "M" | "F";
  underlying?: string;
  diagnosis?: string;
  allergies?: string;
  advanceCarePlan?: string;
  admissionHistory: Omit<Partial<AdmissionHistory>, "admissionPE"> & {
    admissionPE?: Partial<AdmissionPE>;
  };
  detectedFields: string[];
}

type SectionKey =
  | "cc"
  | "pi"
  | "ud"
  | "ph"
  | "homeMeds"
  | "socialHistory"
  | "pe"
  | "initialWorkup"
  | "diagnosis"
  | "allergies"
  | "acp"
  | "plan";

const SECTION_PATTERNS: { key: SectionKey; regex: RegExp }[] = [
  {
    key: "cc",
    regex:
      /^(?:[-*•]\s*)?(?:c\.?c\.?|chief\s*complaint|อาการสำคัญ)\s*[:：\-]?\s*(.*)$/i,
  },
  {
    key: "pi",
    regex:
      /^(?:[-*•]\s*)?(?:p\.?i\.?|present\s*illness|hpi|ประวัติปัจจุบัน|ประวัติการเจ็บป่วยปัจจุบัน)\s*[:：\-]?\s*(.*)$/i,
  },
  {
    key: "ud",
    regex:
      /^(?:[-*•]\s*)?(?:u\/d|u\.?d\.?|underlying(?:\s*diseases?)?|โรคประจำตัว)\s*[:：\-]?\s*(.*)$/i,
  },
  {
    key: "ph",
    regex:
      /^(?:[-*•]\s*)?(?:p\.?h\.?|pmh|past\s*(?:medical\s*)?history|ประวัติอดีต)\s*[:：\-]?\s*(.*)$/i,
  },
  {
    key: "homeMeds",
    regex:
      /^(?:[-*•]\s*)?(?:home\s*meds?|current\s*meds?|medications?|ยาเดิม|ยาประจำ)\s*[:：\-]?\s*(.*)$/i,
  },
  {
    key: "socialHistory",
    regex:
      /^(?:[-*•]\s*)?(?:s\.?h\.?|personal(?:\s*history)?|social(?:\s*history)?|ประวัติส่วนตัว)\s*[:：\-]?\s*(.*)$/i,
  },
  {
    key: "allergies",
    regex:
      /^(?:[-*•]\s*)?(?:allergy|allergies|drug\s*allergy|แพ้ยา|ประวัติแพ้ยา)\s*[:：\-]?\s*(.*)$/i,
  },
  {
    key: "acp",
    regex:
      /^(?:[-*•]\s*)?(?:acp|advance[d]?\s*care\s*plan(?:ning)?)\s*[:：\-]?\s*(.*)$/i,
  },
  {
    key: "pe",
    regex:
      /^(?:[-*•]\s*)?(?:p\.?e\.?|physical\s*exam(?:ination)?|ตรวจร่างกาย)\s*[:：\-]?\s*(.*)$/i,
  },
  {
    key: "initialWorkup",
    regex:
      /^(?:[-*•]\s*)?(?:initial\s*workup|workup|labs?|inv(?:estigations?)?|er\s*lab|ผล\s*lab|cxr|imaging)\s*[:：\-]?\s*(.*)$/i,
  },
  {
    key: "diagnosis",
    regex:
      /^(?:[-*•]\s*)?(?:imp(?:ression)?|dx|diagnosis|provisional\s*dx|assessment|วินิจฉัย)\s*[:：\-]?\s*(.*)$/i,
  },
  {
    key: "plan",
    regex: /^(?:[-*•]\s*)?(?:plan|management|order|แผนการรักษา)\s*[:：\-]?\s*(.*)$/i,
  },
];

const PE_SUB_PATTERNS: { key: keyof AdmissionPE; regex: RegExp }[] = [
  {
    key: "ga",
    regex: /^(?:[-*•]\s*)?(?:g\.?a\.?|general(?:\s*appearance)?)\s*[:：\-]\s*(.*)$/i,
  },
  {
    key: "vitals",
    regex: /^(?:[-*•]\s*)?(?:v\/s|v\.?s\.?|vital\s*signs?)\s*[:：\-]\s*(.*)$/i,
  },
  {
    key: "heent",
    regex: /^(?:[-*•]\s*)?(?:heent)\s*[:：\-]\s*(.*)$/i,
  },
  {
    key: "heart",
    regex: /^(?:[-*•]\s*)?(?:heart|cvs|cv|cardio(?:vascular)?)\s*[:：\-]\s*(.*)$/i,
  },
  {
    key: "lungs",
    regex: /^(?:[-*•]\s*)?(?:lungs?|rs|chest|resp(?:iratory)?)\s*[:：\-]\s*(.*)$/i,
  },
  {
    key: "abdomen",
    regex: /^(?:[-*•]\s*)?(?:abd(?:omen)?|gi)\s*[:：\-]\s*(.*)$/i,
  },
  {
    key: "extremities",
    regex: /^(?:[-*•]\s*)?(?:ext(?:remities)?)\s*[:：\-]\s*(.*)$/i,
  },
  {
    key: "neuro",
    regex: /^(?:[-*•]\s*)?(?:neuro(?:logical)?|ns|cns)\s*[:：\-]\s*(.*)$/i,
  },
];

function extractInlinePESubsystems(peBlock: string): Partial<AdmissionPE> {
  const pe: Partial<AdmissionPE> = {};
  const lines = peBlock.split(/\r?\n/);
  const leftover: string[] = [];
  let currentSub: keyof AdmissionPE | null = null;

  const inlineRegex =
    /\b(GA|V\/S|VS|HEENT|Heart|CVS|Lungs?|RS|Abd(?:omen)?|Ext(?:remities)?|Neuro)\s*[:：]\s*/gi;

  function applyInlineMatches(text: string): boolean {
    const matches = [...text.matchAll(inlineRegex)];
    if (matches.length < 2) return false;
    for (let i = 0; i < matches.length; i++) {
      const label = matches[i][1].toLowerCase();
      const start = (matches[i].index ?? 0) + matches[i][0].length;
      const end =
        i + 1 < matches.length ? (matches[i + 1].index ?? text.length) : text.length;
      const value = text.slice(start, end).replace(/[|,;]\s*$/, "").trim();
      if (!value) continue;

      if (label === "ga") pe.ga = value;
      else if (label === "v/s" || label === "vs") pe.vitals = value;
      else if (label === "heent") pe.heent = value;
      else if (label === "heart" || label === "cvs") pe.heart = value;
      else if (label.startsWith("lung") || label === "rs") pe.lungs = value;
      else if (label.startsWith("abd")) pe.abdomen = value;
      else if (label.startsWith("ext")) pe.extremities = value;
      else if (label === "neuro") pe.neuro = value;
    }
    return true;
  }

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Handle single-line multi-system PE like "GA: ... | Heart: ... | Lungs: ..."
    if (applyInlineMatches(line)) {
      currentSub = null;
      continue;
    }

    let matched = false;
    for (const { key, regex } of PE_SUB_PATTERNS) {
      const m = line.match(regex);
      if (m) {
        currentSub = key;
        const val = m[1].trim();
        pe[key] = pe[key] ? `${pe[key]} ${val}` : val;
        matched = true;
        break;
      }
    }

    if (!matched) {
      if (currentSub) {
        pe[currentSub] = `${pe[currentSub] || ""} ${line}`.trim();
      } else {
        leftover.push(line);
      }
    }
  }

  if (Object.keys(pe).length === 0 && leftover.length > 0) {
    const joined = leftover.join(" ");
    if (!applyInlineMatches(joined)) {
      pe.ga = joined;
    }
  }

  return pe;
}

export function parseClerkingText(rawText: string): ParsedClerkingResult {
  const result: ParsedClerkingResult = {
    admissionHistory: {},
    detectedFields: [],
  };

  if (!rawText.trim()) return result;

  // 1. Extract metadata from anywhere in the top/text
  const bedMatch = rawText.match(/(?:bed|เตียง)\s*[:：#]?\s*([A-Za-z0-9-]+)/i);
  if (bedMatch) {
    result.bedNumber = bedMatch[1].trim();
    result.detectedFields.push("Bed");
  }

  // Name / Alias extraction:
  // (a) Explicit label: "ชื่อ: ...", "Name: ...", "Pt: ..."
  const explicitNameMatch = rawText.match(
    /^(?:[-*•]\s*)?(?:ชื่อ(?:-?นามสกุล)?|name|pt\.?|patient)\s*[:：\-]\s*([^\n,|]+)/im
  );
  if (explicitNameMatch) {
    const cleaned = explicitNameMatch[1]
      .replace(/\bHN\b.*$/i, "")
      .replace(/(?:อายุ|ชายไทย|หญิงไทย|\d{1,3}\s*(?:ปี|yo|y\/o|[MF]\b)).*$/i, "")
      .trim();
    if (cleaned) {
      result.alias = cleaned;
      result.detectedFields.push("ชื่อ");
    }
  } else {
    // (b) Inline Thai/English title in first 3 lines: นาย..., นาง..., น.ส...., คุณ..., Mr./Mrs./Ms. ...
    const topBlock = rawText.split(/\r?\n/).slice(0, 3).join("\n");
    const titleNameMatch = topBlock.match(
      /((?:นาย|นางสาว|นาง|น\.ส\.|คุณ|Mr\.?|Mrs\.?|Ms\.?)\s*[ก-๙A-Za-z.]+(?:\s+[ก-๙A-Za-z.]+)?)/
    );
    if (titleNameMatch) {
      const cleaned = titleNameMatch[1]
        .replace(/\b(?:HN|Bed|เตียง|อายุ|ชายไทย|หญิงไทย)\b.*$/i, "")
        .trim();
      if (cleaned) {
        result.alias = cleaned;
        result.detectedFields.push("ชื่อ");
      }
    }
  }

  const hnMatch = rawText.match(/\bHN\s*[:：#]?\s*([0-9-]{4,15})/i);
  if (hnMatch) {
    result.hn = hnMatch[1].trim();
    result.detectedFields.push("HN");
  }

  // Age & Sex patterns: "68M", "74F", "ชายไทย 68 ปี", "หญิง 74 ปี", "อายุ 65 ปี"
  const compactAgeSex = rawText.match(/\b(\d{1,3})\s*([MF])\b/);
  if (compactAgeSex) {
    result.age = Number.parseInt(compactAgeSex[1], 10);
    result.sex = compactAgeSex[2] as "M" | "F";
  } else {
    const thaiAge = rawText.match(/(?:อายุ\s*)?(\d{1,3})\s*(?:ปี|yo|y\/o)/i);
    if (thaiAge) result.age = Number.parseInt(thaiAge[1], 10);
    if (/หญิง|นางสาว|นาง|น\.ส\.|female|mrs\.?|ms\.?/i.test(rawText)) {
      result.sex = "F";
    } else if (/ชาย|นาย|male|mr\.?/i.test(rawText)) {
      result.sex = "M";
    }
  }
  if (result.age || result.sex) {
    result.detectedFields.push(
      `อายุ/เพศ (${result.age ?? "?"}${result.sex ?? ""})`
    );
  }

  // 2. Split lines into clinical sections
  const buckets: Partial<Record<SectionKey, string[]>> = {};
  let currentSection: SectionKey | null = null;
  const lines = rawText.split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // If we are inside PE, check if line is a PE subsystem before checking top-level sections
    if (currentSection === "pe") {
      const isPeSub = PE_SUB_PATTERNS.some((p) => p.regex.test(line));
      if (isPeSub) {
        buckets.pe = buckets.pe || [];
        buckets.pe.push(line);
        continue;
      }
    }

    let matchedSection: SectionKey | null = null;
    let firstContent = "";
    for (const { key, regex } of SECTION_PATTERNS) {
      const m = line.match(regex);
      if (m) {
        matchedSection = key;
        firstContent = (m[1] || "").trim();
        break;
      }
    }

    if (matchedSection) {
      currentSection = matchedSection;
      buckets[currentSection] = buckets[currentSection] || [];
      if (firstContent) buckets[currentSection]!.push(firstContent);
    } else if (currentSection) {
      buckets[currentSection] = buckets[currentSection] || [];
      buckets[currentSection]!.push(line);
    } else {
      // Check if a standalone PE subsystem appeared even without "PE:" header
      const isPeSub = PE_SUB_PATTERNS.some((p) => p.regex.test(line));
      if (isPeSub) {
        currentSection = "pe";
        buckets.pe = buckets.pe || [];
        buckets.pe.push(line);
      }
    }
  }

  const joinBucket = (k: SectionKey) =>
    buckets[k]?.filter(Boolean).join("\n").trim() || "";

  const cc = joinBucket("cc");
  if (cc) {
    result.admissionHistory.cc = cc;
    result.detectedFields.push("CC");
  }

  const pi = joinBucket("pi");
  if (pi) {
    result.admissionHistory.pi = pi;
    result.detectedFields.push("PI");
  }

  const ud = joinBucket("ud");
  const ph = joinBucket("ph");
  if (ud) {
    result.underlying = ud.replace(/\n+/g, ", ");
    result.detectedFields.push("U/D");
  }
  if (ph || ud) {
    result.admissionHistory.pastHistory = [ud, ph].filter(Boolean).join("\n");
    if (ph) result.detectedFields.push("PH");
  }

  const homeMeds = joinBucket("homeMeds");
  if (homeMeds) {
    result.admissionHistory.homeMeds = homeMeds;
    result.detectedFields.push("Home Meds");
  }

  const social = joinBucket("socialHistory");
  if (social) {
    result.admissionHistory.socialHistory = social;
    result.detectedFields.push("Social");
  }

  const allergies = joinBucket("allergies");
  if (allergies) {
    result.allergies = allergies.replace(/\n+/g, ", ");
    result.detectedFields.push("Allergy");
  }

  const acp = joinBucket("acp");
  if (acp) {
    result.advanceCarePlan = acp.replace(/\n+/g, ", ");
    result.detectedFields.push("ACP");
  }

  const peRaw = joinBucket("pe");
  if (peRaw) {
    const peObj = extractInlinePESubsystems(peRaw);
    if (Object.keys(peObj).length > 0) {
      result.admissionHistory.admissionPE = peObj;
      result.detectedFields.push(`PE (${Object.keys(peObj).length} ระบบ)`);
    }
  }

  const workup = joinBucket("initialWorkup");
  if (workup) {
    result.admissionHistory.initialWorkup = workup.replace(/\n+/g, " | ");
    result.detectedFields.push("Workup/Lab");
  }

  const dx = joinBucket("diagnosis");
  if (dx) {
    result.diagnosis = dx.replace(/\n+/g, ", ");
    result.detectedFields.push("Dx");
  }

  return result;
}
