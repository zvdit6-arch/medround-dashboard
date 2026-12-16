"use client";

import { useState } from "react";
import { Check, Pencil, Sparkles, X } from "lucide-react";
import { AdmissionHistory, AdmissionPE, PatientCase } from "@/types/clinical";
import { parseClerkingText } from "@/lib/clerking-parser";

interface AdmissionHistorySectionProps {
  patient: PatientCase;
  onUpdate: (updated: PatientCase) => void;
}

const PE_FIELDS: { key: keyof AdmissionPE; label: string }[] = [
  { key: "ga", label: "GA" },
  { key: "vitals", label: "Initial V/S" },
  { key: "heent", label: "HEENT" },
  { key: "heart", label: "Heart" },
  { key: "lungs", label: "Lungs" },
  { key: "abdomen", label: "Abdomen" },
  { key: "extremities", label: "Extremities" },
  { key: "neuro", label: "Neuro" },
];

export function AdmissionHistorySection({
  patient,
  onUpdate,
}: AdmissionHistorySectionProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<AdmissionHistory>(patient.admissionHistory);

  const [showSmartPaste, setShowSmartPaste] = useState(false);
  const [rawPaste, setRawPaste] = useState("");
  const parsed = rawPaste.trim() ? parseClerkingText(rawPaste) : null;

  function startEdit() {
    setDraft(patient.admissionHistory);
    setEditing(true);
  }

  function saveEdit() {
    onUpdate({
      ...patient,
      admissionHistory: draft,
    });
    setEditing(false);
  }

  function applySmartPaste() {
    if (!parsed) return;
    const prevH = patient.admissionHistory;
    const nextH: AdmissionHistory = {
      cc: parsed.admissionHistory.cc || prevH.cc,
      pi: parsed.admissionHistory.pi || prevH.pi,
      pastHistory: parsed.admissionHistory.pastHistory || prevH.pastHistory,
      homeMeds: parsed.admissionHistory.homeMeds || prevH.homeMeds,
      socialHistory:
        parsed.admissionHistory.socialHistory || prevH.socialHistory,
      initialWorkup:
        parsed.admissionHistory.initialWorkup || prevH.initialWorkup,
      admissionPE: {
        ga: parsed.admissionHistory.admissionPE?.ga || prevH.admissionPE.ga,
        vitals:
          parsed.admissionHistory.admissionPE?.vitals ||
          prevH.admissionPE.vitals,
        heent:
          parsed.admissionHistory.admissionPE?.heent || prevH.admissionPE.heent,
        heart:
          parsed.admissionHistory.admissionPE?.heart || prevH.admissionPE.heart,
        lungs:
          parsed.admissionHistory.admissionPE?.lungs || prevH.admissionPE.lungs,
        abdomen:
          parsed.admissionHistory.admissionPE?.abdomen ||
          prevH.admissionPE.abdomen,
        extremities:
          parsed.admissionHistory.admissionPE?.extremities ||
          prevH.admissionPE.extremities,
        neuro:
          parsed.admissionHistory.admissionPE?.neuro || prevH.admissionPE.neuro,
      },
    };

    onUpdate({
      ...patient,
      bedNumber: parsed.bedNumber || patient.bedNumber,
      alias: parsed.alias || patient.alias,
      hn: parsed.hn || patient.hn,
      age: parsed.age ?? patient.age,
      sex: parsed.sex || patient.sex,
      underlying: parsed.underlying || patient.underlying,
      diagnosis: parsed.diagnosis || patient.diagnosis,
      allergies: parsed.allergies || patient.allergies,
      advanceCarePlan: parsed.advanceCarePlan || patient.advanceCarePlan,
      admissionHistory: nextH,
    });
    setDraft(nextH);
    setRawPaste("");
    setShowSmartPaste(false);
  }

  const h = editing ? draft : patient.admissionHistory;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-black text-sm uppercase">
            ประวัติเต็มแรกเข้า (Admission Clerking — CC / PI / PE)
          </h3>
          <p className="text-xs" style={{ color: "var(--nb-muted)" }}>
            เก็บประวัติแรกรับและตรวจร่างกายแยกตามระบบ หรือกด &quot;แปะแยกอัตโนมัติ&quot; เพื่อวางข้อความทั้งก้อน
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          {!editing && (
            <button
              type="button"
              onClick={() => setShowSmartPaste((v) => !v)}
              className="nb-btn px-3 py-1.5 inline-flex items-center gap-1.5 ink-on-color"
              style={{ background: "var(--nb-yellow)" }}
            >
              <Sparkles className="w-3.5 h-3.5" /> แปะข้อความแยกอัตโนมัติ
            </button>
          )}

          {editing ? (
            <>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="nb-btn px-3 py-1.5"
                style={{ background: "var(--nb-surface)" }}
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={saveEdit}
                className="nb-btn px-3.5 py-1.5 inline-flex items-center gap-1 ink-on-color"
                style={{ background: "var(--nb-green)" }}
              >
                <Check className="w-3.5 h-3.5" /> บันทึกประวัติ
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={startEdit}
              className="nb-btn px-3 py-1.5 inline-flex items-center gap-1.5"
              style={{ background: "var(--nb-surface)" }}
            >
              <Pencil className="w-3.5 h-3.5" /> แก้ไขทีละช่อง
            </button>
          )}
        </div>
      </div>

      {/* Smart Paste Panel */}
      {showSmartPaste && (
        <div className="nb-box p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <div className="font-black uppercase flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" /> แปะข้อความประวัติเต็ม (Smart Paste)
            </div>
            <button
              type="button"
              onClick={() => setShowSmartPaste(false)}
              className="nb-btn p-1"
              style={{ background: "var(--nb-surface)" }}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p style={{ color: "var(--nb-muted)" }}>
            วางข้อความจาก ER / LINE / โน้ต ที่มีหัวข้อเช่น{" "}
            <span className="font-mono font-bold">
              U/D:, CC:, PI:, PH:, Home med:, Allergy:, PE: (GA/V/S/HEENT/Heart/Lung/Abd/Ext/Neuro), Lab:, Dx:
            </span>{" "}
            ระบบจะแยกใส่แต่ละช่องให้อัตโนมัติ (ช่องไหนไม่มีในข้อความจะไม่ลบข้อมูลเดิม)
          </p>

          <textarea
            rows={7}
            className="nb-input font-mono text-xs leading-relaxed"
            value={rawPaste}
            onChange={(e) => setRawPaste(e.target.value)}
            placeholder={`ตัวอย่าง:\nHN 64-012345\nU/D: DM type 2, HTN\nCC: ไข้สูง หนาวสั่น 1 วัน\nPI: 3 วันก่อนมามีไข้ ปัสสาวะแสบขัด...\nPE:\nGA: drowsy\nV/S: T 39.2 BP 80/50 PR 118\nHeart: tachycardia\nLung: clear\nAbd: mild suprapubic tenderness\nDx: Septic shock from CAUTI`}
          />

          {parsed && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-black">ตรวจพบ:</span>
                {parsed.detectedFields.length > 0 ? (
                  parsed.detectedFields.map((f) => (
                    <span
                      key={f}
                      className="font-mono font-black px-2 py-0.5 ink-on-color"
                      style={{
                        background: "var(--nb-green)",
                        border: "1.5px solid #111",
                      }}
                    >
                      {f}
                    </span>
                  ))
                ) : (
                  <span style={{ color: "var(--nb-muted)" }}>
                    ยังไม่พบหัวข้อมาตรฐาน (ลองใส่ CC: / PI: / U/D: / PE:)
                  </span>
                )}
              </div>

              <button
                type="button"
                disabled={parsed.detectedFields.length === 0}
                onClick={applySmartPaste}
                className="nb-btn px-4 py-1.5 font-black inline-flex items-center gap-1.5 ink-on-color disabled:opacity-40"
                style={{ background: "var(--nb-team-b)" }}
              >
                <Check className="w-3.5 h-3.5" /> นำเข้าลงแต่ละช่องเลย
              </button>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left: CC / PI / PH / Home Meds / Initial Workup */}
        <div className="xl:col-span-7 space-y-3">
          <div className="nb-box p-3.5 space-y-1.5">
            <div
              className="text-xs font-black uppercase"
              style={{ color: "var(--nb-muted)" }}
            >
              Chief Complaint (CC)
            </div>
            {editing ? (
              <input
                className="nb-input font-bold"
                value={draft.cc}
                onChange={(e) => setDraft({ ...draft, cc: e.target.value })}
                placeholder="อาการสำคัญที่มาโรงพยาบาล..."
              />
            ) : (
              <div className="text-sm font-bold">{h.cc || "—"}</div>
            )}
          </div>

          <div className="nb-box p-3.5 space-y-1.5">
            <div
              className="text-xs font-black uppercase"
              style={{ color: "var(--nb-muted)" }}
            >
              Present Illness (PI)
            </div>
            {editing ? (
              <textarea
                rows={5}
                className="nb-input leading-relaxed"
                value={draft.pi}
                onChange={(e) => setDraft({ ...draft, pi: e.target.value })}
                placeholder="ประวัติการเจ็บป่วยปัจจุบัน การรักษาที่ ER ฯลฯ..."
              />
            ) : (
              <div className="text-xs leading-relaxed whitespace-pre-wrap">
                {h.pi || "—"}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="nb-box-sm p-3 space-y-1.5">
              <div
                className="text-xs font-black uppercase"
                style={{ color: "var(--nb-muted)" }}
              >
                Past History / U/D
              </div>
              {editing ? (
                <textarea
                  rows={3}
                  className="nb-input"
                  value={draft.pastHistory}
                  onChange={(e) =>
                    setDraft({ ...draft, pastHistory: e.target.value })
                  }
                />
              ) : (
                <div className="text-xs leading-relaxed whitespace-pre-wrap">
                  {h.pastHistory || "—"}
                </div>
              )}
            </div>

            <div className="nb-box-sm p-3 space-y-1.5">
              <div
                className="text-xs font-black uppercase"
                style={{ color: "var(--nb-muted)" }}
              >
                Current / Home Meds
              </div>
              {editing ? (
                <textarea
                  rows={3}
                  className="nb-input"
                  value={draft.homeMeds}
                  onChange={(e) =>
                    setDraft({ ...draft, homeMeds: e.target.value })
                  }
                />
              ) : (
                <div className="text-xs leading-relaxed whitespace-pre-wrap">
                  {h.homeMeds || "—"}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="nb-box-sm p-3 space-y-1.5">
              <div
                className="text-xs font-black uppercase"
                style={{ color: "var(--nb-muted)" }}
              >
                Personal / Social / Baseline ADL
              </div>
              {editing ? (
                <input
                  className="nb-input"
                  value={draft.socialHistory}
                  onChange={(e) =>
                    setDraft({ ...draft, socialHistory: e.target.value })
                  }
                />
              ) : (
                <div className="text-xs">{h.socialHistory || "—"}</div>
              )}
            </div>

            <div className="nb-box-sm p-3 space-y-1.5">
              <div
                className="text-xs font-black uppercase"
                style={{ color: "var(--nb-muted)" }}
              >
                Initial Workup / ER Summary
              </div>
              {editing ? (
                <input
                  className="nb-input font-mono"
                  value={draft.initialWorkup}
                  onChange={(e) =>
                    setDraft({ ...draft, initialWorkup: e.target.value })
                  }
                />
              ) : (
                <div className="text-xs font-mono font-semibold">
                  {h.initialWorkup || "—"}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Structured Admission PE */}
        <div className="xl:col-span-5">
          <div className="nb-box overflow-hidden">
            <div
              className="px-3.5 py-2 flex items-center justify-between ink-on-color"
              style={{
                background: "var(--nb-yellow)",
                borderBottom: "2px solid var(--nb-border)",
              }}
            >
              <span className="text-xs font-black uppercase">
                Admission Physical Exam (PE)
              </span>
            </div>

            <div className="text-xs">
              {PE_FIELDS.map(({ key, label }, i) => (
                <div
                  key={key}
                  className="grid grid-cols-12 px-3 py-2 gap-2 items-start"
                  style={
                    i > 0
                      ? { borderTop: "1.5px solid var(--nb-border)" }
                      : undefined
                  }
                >
                  <span className="col-span-4 font-black pt-1">{label}</span>
                  <div className="col-span-8">
                    {editing ? (
                      <input
                        className="nb-input py-1"
                        value={draft.admissionPE[key] || ""}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            admissionPE: {
                              ...draft.admissionPE,
                              [key]: e.target.value,
                            },
                          })
                        }
                      />
                    ) : (
                      <span className="leading-snug block py-0.5">
                        {h.admissionPE[key] || "—"}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
