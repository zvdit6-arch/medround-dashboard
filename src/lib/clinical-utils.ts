import type {
  AcuityLevel,
  CodeStatus,
  DailyProgressEntry,
  MedCategory,
  PatientCase,
  TeamConfig,
  TodoCategory,
} from "../types/clinical";

export const DEFAULT_TEAMS: TeamConfig[] = [
  { id: "A", label: "สาย A", color: "#60A5FA" },
  { id: "B", label: "สาย B", color: "#34D399" },
  { id: "C", label: "สาย C", color: "#C084FC" },
];

export const TEAM_COLOR_SWATCHES: { name: string; hex: string }[] = [
  { name: "ฟ้า", hex: "#60A5FA" },
  { name: "เขียวมิ้นต์", hex: "#34D399" },
  { name: "ม่วง", hex: "#C084FC" },
  { name: "ส้ม", hex: "#FB923C" },
  { name: "ชมพู", hex: "#F472B6" },
  { name: "เหลือง", hex: "#FDE047" },
  { name: "เขียวมะนาว", hex: "#A3E635" },
  { name: "แดงคอรัล", hex: "#F87171" },
  { name: "ฟ้าเทอร์ควอยซ์", hex: "#22D3EE" },
  { name: "เทาครีม", hex: "#CBD5E1" },
];

export function getTeamConfig(
  teams: TeamConfig[],
  teamId: string
): TeamConfig {
  const found = teams.find((t) => t.id === teamId);
  if (found) return found;
  return {
    id: teamId,
    label: `สาย ${teamId}`,
    color: "#CBD5E1",
  };
}

export function todayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function daysAgoISO(daysAgo: number): string {
  const dt = new Date();
  dt.setDate(dt.getDate() - daysAgo);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function diffDaysInclusive(startDate: string, endDate?: string): number {
  if (!startDate) return 1;
  const start = new Date(`${startDate}T00:00:00`);
  const end = endDate
    ? new Date(`${endDate}T00:00:00`)
    : new Date(`${todayISO()}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
  const diff = Math.floor(
    (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  );
  return Math.max(1, diff + 1);
}

export function calculateAdmitDay(admitDate: string): string {
  return `D${diffDaysInclusive(admitDate)}`;
}

export function calculateMedDay(
  startDate: string,
  plannedDays?: number
): { label: string; currentDay: number; isNearEnd: boolean; isComplete: boolean } {
  const currentDay = diffDaysInclusive(startDate);
  if (plannedDays && plannedDays > 0) {
    return {
      label: `D${currentDay}/${plannedDays}`,
      currentDay,
      isNearEnd: currentDay === plannedDays,
      isComplete: currentDay > plannedDays,
    };
  }
  return {
    label: `D${currentDay}`,
    currentDay,
    isNearEnd: false,
    isComplete: false,
  };
}

export function computeNetIO(intake: string, output: string): string {
  const i = Number.parseFloat(intake);
  const o = Number.parseFloat(output);
  if (Number.isNaN(i) || Number.isNaN(o)) return "";
  const net = Math.round(i - o);
  return net > 0 ? `+${net} mL` : `${net} mL`;
}

export function formatShortThaiDate(isoDate: string): string {
  if (!isoDate) return "";
  const dt = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return isoDate;
  return dt.toLocaleDateString("th-TH", { day: "numeric", month: "short" });
}

export function createId(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createUUID(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function createNewDayRollover(
  patient: PatientCase,
  author: string
): DailyProgressEntry {
  const latest = patient.dailyProgress[0];
  const activePlans = patient.problems
    .filter((p) => p.status !== "resolved")
    .map((p, idx) => `#${idx + 1} ${p.title}: ${p.plan}`)
    .join("\n");

  return {
    id: createId("soap"),
    date: todayISO(),
    vitals: latest
      ? { ...latest.vitals }
      : { temp: "", bp: "", pr: "", rr: "", spo2: "", o2Support: "RA" },
    io: { intake: "", output: "", net: "" },
    subjective: "",
    objective: latest?.objective || "",
    assessment: latest?.assessment || patient.diagnosis,
    plan: activePlans || latest?.plan || "",
    author,
    updatedAt: new Date().toISOString(),
  };
}

export const ACUITY_META: Record<
  AcuityLevel,
  { label: string; bgVar: string; order: number }
> = {
  critical: { label: "CRITICAL", bgVar: "var(--nb-red)", order: 0 },
  watch: { label: "WATCH", bgVar: "var(--nb-amber)", order: 1 },
  stable: { label: "STABLE", bgVar: "var(--nb-surface)", order: 2 },
  plan_dc: { label: "PLAN D/C", bgVar: "var(--nb-green)", order: 3 },
};

export const CODE_STATUS_LABELS: Record<CodeStatus, string> = {
  full_code: "Full Code",
  dnr: "DNR",
  dnr_dni: "DNR / DNI",
  comfort: "Comfort Care",
};

export const MED_CATEGORY_LABELS: Record<MedCategory, string> = {
  antibiotic: "ATB",
  vasopressor: "PRESSOR",
  steroid: "STEROID",
  anticoagulant: "ANTICOAG",
  diuretic: "DIURETIC",
  insulin: "INSULIN",
  other: "MED",
};

export const TODO_CATEGORY_LABELS: Record<TodoCategory, string> = {
  lab: "LAB",
  imaging: "IMAGING",
  consult: "CONSULT",
  procedure: "PROC",
  order: "ORDER",
  dc: "D/C",
  other: "OTHER",
};

export function sortCasesByBed(cases: PatientCase[]): PatientCase[] {
  return [...cases].sort((a, b) => {
    const na = Number.parseInt(a.bedNumber.replace(/\D/g, ""), 10);
    const nb = Number.parseInt(b.bedNumber.replace(/\D/g, ""), 10);
    if (!Number.isNaN(na) && !Number.isNaN(nb) && na !== nb) return na - nb;
    return a.bedNumber.localeCompare(b.bedNumber);
  });
}

export function formatCaseForLine(
  patient: PatientCase,
  options: { includeLabs?: boolean; includeHistory?: boolean } = {}
): string {
  const admitDay = calculateAdmitDay(patient.admitDate);
  const latestSoap = patient.dailyProgress[0];
  const latestLab = patient.labs[0];
  const activeMeds = patient.medications.filter((m) => m.isActive);
  const pendingTodos = patient.todos.filter((t) => !t.completed);
  const hnPart = patient.hn ? ` | HN ${patient.hn}` : "";

  const lines: string[] = [
    `🛏️ Bed ${patient.bedNumber} [สาย ${patient.team}] ${patient.alias}${hnPart} (${patient.age}${patient.sex}, ${admitDay}) — ${ACUITY_META[patient.acuity].label}`,
    `• Dx: ${patient.diagnosis}`,
    `• U/D: ${patient.underlying || "-"} | ${CODE_STATUS_LABELS[patient.codeStatus]} | Allergy: ${patient.allergies || "NKDA"}`,
  ];

  if (patient.advanceCarePlan) {
    lines.push(`• ACP: ${patient.advanceCarePlan}`);
  }

  if (options.includeHistory && patient.admissionHistory.cc) {
    lines.push(`• CC: ${patient.admissionHistory.cc}`);
  }

  if (patient.problems.length > 0) {
    lines.push("📌 Active Problems & Plan:");
    patient.problems.forEach((p, idx) => {
      lines.push(`  #${idx + 1} ${p.title} [${p.status}]`);
      if (p.plan) lines.push(`     Plan: ${p.plan}`);
    });
  }

  if (activeMeds.length > 0) {
    const medStr = activeMeds
      .map((m) => {
        const day = calculateMedDay(m.startDate, m.plannedDays).label;
        return `${m.name} ${m.dose} ${m.route} ${m.frequency} (${day})`.trim();
      })
      .join(", ");
    lines.push(`💊 Meds/ATB: ${medStr}`);
  }

  if (latestSoap) {
    const v = latestSoap.vitals;
    lines.push(
      `📈 V/S (${formatShortThaiDate(latestSoap.date)}): T ${v.temp || "-"} BP ${v.bp || "-"} PR ${v.pr || "-"} SpO2 ${v.spo2 || "-"} (${v.o2Support || "RA"}) | I/O ${latestSoap.io.net || "-"}`
    );
  }

  if (options.includeLabs && latestLab) {
    const labBits = [
      latestLab.hb ? `Hb ${latestLab.hb}` : null,
      latestLab.wbc ? `WBC ${latestLab.wbc}` : null,
      latestLab.plt ? `Plt ${latestLab.plt}` : null,
      latestLab.cr ? `Cr ${latestLab.cr}` : null,
      latestLab.k ? `K ${latestLab.k}` : null,
      latestLab.hco3 ? `HCO3 ${latestLab.hco3}` : null,
    ].filter(Boolean);
    if (labBits.length > 0) {
      lines.push(`🧪 Labs (${formatShortThaiDate(latestLab.date)}): ${labBits.join(" · ")}`);
    }
  }

  if (pendingTodos.length > 0) {
    lines.push("⏳ Pending / To-do:");
    pendingTodos.forEach((t) => {
      lines.push(`  - [ ] ${t.urgent ? "🔴 " : ""}${t.text}${t.dueTime ? ` (${t.dueTime})` : ""}`);
    });
  } else {
    lines.push("✅ Pending: ไม่มีงานค้าง");
  }

  return lines.join("\n");
}

export function formatTeamHandoverForLine(
  cases: PatientCase[],
  roomName: string,
  teamLabel: string,
  options: { includeLabs?: boolean } = {}
): string {
  const active = sortCasesByBed(cases.filter((c) => !c.isArchived));
  const header = [
    `📋 สรุปส่งเวร ${roomName} (${teamLabel})`,
    `วันที่ ${formatShortThaiDate(todayISO())} · Active ${active.length} เคส`,
    "════════════════════════",
  ].join("\n");

  if (active.length === 0) {
    return `${header}\nไม่มีเคสที่กำลังดูแล`;
  }

  const body = active
    .map((c) => formatCaseForLine(c, { includeLabs: options.includeLabs }))
    .join("\n\n────────────────────────\n\n");

  return `${header}\n\n${body}`;
}
