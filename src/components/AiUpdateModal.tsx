"use client";

import { useState } from "react";
import { Check, ShieldAlert, Sparkles, X } from "lucide-react";
import {
  DailyProgressEntry,
  LabEntry,
  MedCategory,
  MedicationItem,
  PatientCase,
  ProblemItem,
  ProblemStatus,
  TodoCategory,
  TodoItem,
} from "@/types/clinical";
import { computeNetIO, createId, todayISO } from "@/lib/clinical-utils";

interface AiParsedResult {
  dailyProgress?: {
    vitals?: Partial<DailyProgressEntry["vitals"]>;
    io?: Partial<DailyProgressEntry["io"]>;
    subjective?: string;
    objective?: string;
    assessment?: string;
    plan?: string;
  };
  newProblems?: {
    title: string;
    status?: ProblemStatus;
    assessment?: string;
    plan?: string;
  }[];
  newMeds?: {
    name: string;
    dose?: string;
    route?: string;
    frequency?: string;
    category?: MedCategory;
    plannedDays?: number;
    note?: string;
  }[];
  newLab?: Partial<Omit<LabEntry, "id" | "date">>;
  newTodos?: {
    text: string;
    category?: TodoCategory;
    dueTime?: string;
    urgent?: boolean;
  }[];
  notesAppend?: string;
}

interface AiUpdateModalProps {
  patient: PatientCase;
  nickname: string;
  onApply: (updated: PatientCase) => void;
  onClose: () => void;
}

export function AiUpdateModal({
  patient,
  nickname,
  onApply,
  onClose,
}: AiUpdateModalProps) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [parsed, setParsed] = useState<AiParsedResult | null>(null);

  const [applySoap, setApplySoap] = useState(true);
  const [applyProblems, setApplyProblems] = useState(true);
  const [applyMeds, setApplyMeds] = useState(true);
  const [applyLab, setApplyLab] = useState(true);
  const [applyTodos, setApplyTodos] = useState(true);
  const [applyNotes, setApplyNotes] = useState(true);

  async function handleAnalyze() {
    if (!text.trim()) return;
    setLoading(true);
    setError("");
    setParsed(null);

    try {
      const res = await fetch("/api/ai-parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "ไม่สามารถวิเคราะห์ข้อความได้");
        return;
      }
      setParsed(data.parsed as AiParsedResult);
    } catch {
      setError("เชื่อมต่อ AI ไม่สำเร็จ กรุณาลองใหม่");
    } finally {
      setLoading(false);
    }
  }

  function hasSoapData(p: AiParsedResult | null): boolean {
    if (!p?.dailyProgress) return false;
    const d = p.dailyProgress;
    return Boolean(
      d.subjective ||
        d.objective ||
        d.assessment ||
        d.plan ||
        (d.vitals && Object.values(d.vitals).some(Boolean)) ||
        (d.io && Object.values(d.io).some(Boolean))
    );
  }

  function hasLabData(p: AiParsedResult | null): boolean {
    if (!p?.newLab) return false;
    return Object.values(p.newLab).some(Boolean);
  }

  function handleConfirmApply() {
    if (!parsed) return;
    const next: PatientCase = { ...patient };
    const today = todayISO();

    // 1. Daily Progress (merge into today's entry or prepend new entry)
    if (applySoap && hasSoapData(parsed) && parsed.dailyProgress) {
      const d = parsed.dailyProgress;
      const existingToday = next.dailyProgress[0]?.date === today;
      const base: DailyProgressEntry = existingToday
        ? { ...next.dailyProgress[0] }
        : {
            id: createId("soap"),
            date: today,
            vitals: {
              temp: "",
              bp: "",
              pr: "",
              rr: "",
              spo2: "",
              o2Support: "RA",
            },
            io: { intake: "", output: "", net: "" },
            subjective: "",
            objective: "",
            assessment: "",
            plan: "",
            author: nickname,
            updatedAt: new Date().toISOString(),
          };

      const nextVitals = {
        temp: d.vitals?.temp || base.vitals.temp,
        bp: d.vitals?.bp || base.vitals.bp,
        pr: d.vitals?.pr || base.vitals.pr,
        rr: d.vitals?.rr || base.vitals.rr,
        spo2: d.vitals?.spo2 || base.vitals.spo2,
        o2Support: d.vitals?.o2Support || base.vitals.o2Support,
      };
      const nextIntake = d.io?.intake || base.io.intake;
      const nextOutput = d.io?.output || base.io.output;
      const nextIO = {
        intake: nextIntake,
        output: nextOutput,
        net: d.io?.net || computeNetIO(nextIntake, nextOutput) || base.io.net,
      };

      const mergedEntry: DailyProgressEntry = {
        ...base,
        vitals: nextVitals,
        io: nextIO,
        subjective: d.subjective || base.subjective,
        objective: d.objective || base.objective,
        assessment: d.assessment || base.assessment,
        plan: d.plan || base.plan,
        author: nickname,
        updatedAt: new Date().toISOString(),
      };

      next.dailyProgress = existingToday
        ? [mergedEntry, ...next.dailyProgress.slice(1)]
        : [mergedEntry, ...next.dailyProgress];
    }

    // 2. Problems
    if (applyProblems && parsed.newProblems?.length) {
      const added: ProblemItem[] = parsed.newProblems
        .filter((pr) => pr.title?.trim())
        .map((pr) => ({
          id: createId("prob"),
          title: pr.title.trim(),
          status: pr.status || "active",
          assessment: pr.assessment || "",
          plan: pr.plan || "",
        }));
      next.problems = [...next.problems, ...added];
    }

    // 3. Meds
    if (applyMeds && parsed.newMeds?.length) {
      const added: MedicationItem[] = parsed.newMeds
        .filter((m) => m.name?.trim())
        .map((m) => ({
          id: createId("med"),
          name: m.name.trim(),
          dose: m.dose || "",
          route: m.route || "IV",
          frequency: m.frequency || "",
          category: m.category || "other",
          startDate: today,
          plannedDays: m.plannedDays,
          isActive: true,
          note: m.note,
        }));
      next.medications = [...added, ...next.medications];
    }

    // 4. Lab
    if (applyLab && hasLabData(parsed) && parsed.newLab) {
      const entry: LabEntry = {
        id: createId("lab"),
        date: today,
        ...parsed.newLab,
      };
      next.labs = [entry, ...next.labs];
    }

    // 5. To-do
    if (applyTodos && parsed.newTodos?.length) {
      const added: TodoItem[] = parsed.newTodos
        .filter((t) => t.text?.trim())
        .map((t) => ({
          id: createId("todo"),
          text: t.text.trim(),
          category: t.category || "other",
          dueTime: t.dueTime,
          assignee: nickname,
          completed: false,
          urgent: Boolean(t.urgent),
        }));
      next.todos = [...added, ...next.todos];
    }

    // 6. Notes
    if (applyNotes && parsed.notesAppend?.trim()) {
      const prevNotes = next.notes?.trim() ? `${next.notes.trimEnd()}\n\n` : "";
      next.notes = `${prevNotes}${parsed.notesAppend.trim()}`;
    }

    onApply(next);
    onClose();
  }

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
      <div className="nb-box max-w-2xl w-full my-8 overflow-hidden">
        <div
          className="px-4 py-3 flex items-center justify-between ink-on-color"
          style={{
            background: "var(--nb-team-c)",
            borderBottom: "2px solid var(--nb-border)",
          }}
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            <h2 className="font-black text-sm uppercase">
              AI อัปเดตเคส — BED {patient.bedNumber} ({patient.alias})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="nb-btn p-1 bg-white text-black"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3 text-xs">
          {/* PDPA Warning */}
          <div
            className="p-2.5 flex items-start gap-2 font-semibold"
            style={{
              background: "var(--nb-bg)",
              border: "2px dashed var(--nb-border)",
              color: "var(--nb-muted)",
            }}
          >
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              <strong>PDPA:</strong> แปะเฉพาะข้อมูลคลินิก (อาการ, V/S, ผล Lab, ยา, Plan) —{" "}
              <strong>ไม่ต้องใส่ชื่อ-นามสกุลจริง หรือ HN เต็ม</strong> ลงในช่องนี้
            </span>
          </div>

          <textarea
            rows={5}
            className="nb-input leading-relaxed"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="แปะโน้ตจดลวกๆ หรือผล Lab ยาวๆ เช่น: วันนี้ไข้ลง T 37.0 BP 110/70 กินได้ ผล lab Hb 10.5 WBC 11.2k Cr 1.6 K 3.8 อาจารย์ให้เริ่ม Meropenem 1g IV q8h 7 วัน อย่าลืมตาม H/C 14:00"
          />

          <div className="flex justify-end">
            <button
              type="button"
              disabled={loading || !text.trim()}
              onClick={handleAnalyze}
              className="nb-btn px-4 py-2 font-black inline-flex items-center gap-1.5 ink-on-color disabled:opacity-50"
              style={{ background: "var(--nb-yellow)" }}
            >
              <Sparkles className="w-4 h-4" />
              {loading ? "กำลังให้ Gemini แยกข้อมูล..." : "ให้ AI แยกข้อมูล"}
            </button>
          </div>

          {error && (
            <div
              className="p-3 font-bold ink-on-color"
              style={{
                background: "var(--nb-red)",
                border: "2px solid #111",
              }}
            >
              {error}
            </div>
          )}

          {/* Reviewable Preview */}
          {parsed && (
            <div
              className="p-3.5 space-y-2.5"
              style={{
                background: "var(--nb-bg)",
                border: "2px solid var(--nb-border)",
              }}
            >
              <div className="font-black uppercase">
                ตรวจสอบข้อมูลที่ AI แยกได้ (ติ๊กเลือกเฉพาะส่วนที่ต้องการนำเข้า):
              </div>

              {hasSoapData(parsed) && (
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applySoap}
                    onChange={(e) => setApplySoap(e.target.checked)}
                    className="w-4 h-4 mt-0.5 accent-black"
                  />
                  <div>
                    <div className="font-black">ไส้ราวด์วันนี้ (V/S · I/O · SOAP)</div>
                    <div style={{ color: "var(--nb-muted)" }}>
                      {JSON.stringify(parsed.dailyProgress)}
                    </div>
                  </div>
                </label>
              )}

              {hasLabData(parsed) && (
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyLab}
                    onChange={(e) => setApplyLab(e.target.checked)}
                    className="w-4 h-4 mt-0.5 accent-black"
                  />
                  <div>
                    <div className="font-black">ผล Lab วันนี้</div>
                    <div className="font-mono" style={{ color: "var(--nb-muted)" }}>
                      {Object.entries(parsed.newLab || {})
                        .filter(([, v]) => Boolean(v))
                        .map(([k, v]) => `${k.toUpperCase()}: ${v}`)
                        .join(" · ")}
                    </div>
                  </div>
                </label>
              )}

              {parsed.newMeds && parsed.newMeds.length > 0 && (
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyMeds}
                    onChange={(e) => setApplyMeds(e.target.checked)}
                    className="w-4 h-4 mt-0.5 accent-black"
                  />
                  <div>
                    <div className="font-black">
                      ยา / ATB ใหม่ ({parsed.newMeds.length} รายการ)
                    </div>
                    {parsed.newMeds.map((m, i) => (
                      <div key={i} className="font-mono" style={{ color: "var(--nb-muted)" }}>
                        • {m.name} {m.dose} {m.route} {m.frequency}
                        {m.plannedDays ? ` (${m.plannedDays} วัน)` : ""}
                      </div>
                    ))}
                  </div>
                </label>
              )}

              {parsed.newProblems && parsed.newProblems.length > 0 && (
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyProblems}
                    onChange={(e) => setApplyProblems(e.target.checked)}
                    className="w-4 h-4 mt-0.5 accent-black"
                  />
                  <div>
                    <div className="font-black">
                      Problems ใหม่ ({parsed.newProblems.length} ข้อ)
                    </div>
                    {parsed.newProblems.map((pr, i) => (
                      <div key={i} style={{ color: "var(--nb-muted)" }}>
                        • {pr.title}: {pr.plan || pr.assessment}
                      </div>
                    ))}
                  </div>
                </label>
              )}

              {parsed.newTodos && parsed.newTodos.length > 0 && (
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyTodos}
                    onChange={(e) => setApplyTodos(e.target.checked)}
                    className="w-4 h-4 mt-0.5 accent-black"
                  />
                  <div>
                    <div className="font-black">
                      Pending To-do ({parsed.newTodos.length} งาน)
                    </div>
                    {parsed.newTodos.map((t, i) => (
                      <div key={i} style={{ color: "var(--nb-muted)" }}>
                        • [ ] {t.urgent ? "🔴 " : ""}
                        {t.text}
                        {t.dueTime ? ` (${t.dueTime})` : ""}
                      </div>
                    ))}
                  </div>
                </label>
              )}

              {parsed.notesAppend?.trim() && (
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyNotes}
                    onChange={(e) => setApplyNotes(e.target.checked)}
                    className="w-4 h-4 mt-0.5 accent-black"
                  />
                  <div>
                    <div className="font-black">Note เพิ่มเติม</div>
                    <div style={{ color: "var(--nb-muted)" }}>
                      {parsed.notesAppend}
                    </div>
                  </div>
                </label>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="nb-btn px-3.5 py-1.5 font-bold"
                  style={{ background: "var(--nb-surface)" }}
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={handleConfirmApply}
                  className="nb-btn px-4 py-1.5 font-black inline-flex items-center gap-1 ink-on-color"
                  style={{ background: "var(--nb-green)" }}
                >
                  <Check className="w-4 h-4" /> ยืนยันนำเข้าเคส
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
