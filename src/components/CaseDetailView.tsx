"use client";

import { useState } from "react";
import {
  Archive,
  ArrowLeft,
  Copy,
  Pencil,
  Printer,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  AcuityLevel,
  CodeStatus,
  PatientCase,
  TeamConfig,
} from "@/types/clinical";
import {
  ACUITY_META,
  calculateAdmitDay,
  CODE_STATUS_LABELS,
  getTeamConfig,
} from "@/lib/clinical-utils";
import { AdmissionHistorySection } from "@/components/sections/AdmissionHistorySection";
import { ProblemListSection } from "@/components/sections/ProblemListSection";
import { DailyProgressSection } from "@/components/sections/DailyProgressSection";
import { MedicationsSection } from "@/components/sections/MedicationsSection";
import { LabsSection } from "@/components/sections/LabsSection";
import { TodoSection } from "@/components/sections/TodoSection";
import { NotesSection } from "@/components/sections/NotesSection";
import { EditCaseModal } from "@/components/EditCaseModal";
import { AiUpdateModal } from "@/components/AiUpdateModal";

export type DetailTab =
  | "history"
  | "problems"
  | "soap"
  | "meds"
  | "labs"
  | "todo"
  | "notes";

interface CaseDetailViewProps {
  patient: PatientCase | null;
  allCases: PatientCase[];
  teams: TeamConfig[];
  nickname: string;
  activeTab: DetailTab;
  onChangeTab: (tab: DetailTab) => void;
  onSelectCase: (id: string) => void;
  onBackToOverview: () => void;
  onUpdate: (updated: PatientCase) => void;
  onDelete: (id: string) => void;
  onCopyCase: (patient: PatientCase) => void;
  onPrintCase: (patient: PatientCase) => void;
}

export function CaseDetailView({
  patient,
  allCases,
  teams,
  nickname,
  activeTab,
  onChangeTab,
  onSelectCase,
  onBackToOverview,
  onUpdate,
  onDelete,
  onCopyCase,
  onPrintCase,
}: CaseDetailViewProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editingPatient, setEditingPatient] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);

  if (!patient) {
    return (
      <section className="no-print lg:col-span-9 p-8 flex items-center justify-center">
        <div className="nb-box p-6 text-center space-y-2 text-xs">
          <p className="font-black text-sm">เลือกเตียงจากแถบด้านซ้ายเพื่อดูไส้ราวด์</p>
          <p style={{ color: "var(--nb-muted)" }}>
            หรือกดปุ่ม &quot;+ เคสใหม่&quot; ด้านบนเพื่อรับเคสเข้าวอร์ด
          </p>
        </div>
      </section>
    );
  }

  const tm = getTeamConfig(teams, patient.team);
  const pendingCount = patient.todos.filter((t) => !t.completed).length;

  const tabs: { key: DetailTab; label: string }[] = [
    { key: "history", label: "ประวัติเต็ม (CC/PI/PE)" },
    { key: "problems", label: `Problems (${patient.problems.length})` },
    { key: "soap", label: "ไส้ราวด์ (SOAP)" },
    { key: "meds", label: `ยา & ATB (${patient.medications.length})` },
    { key: "labs", label: `Labs (${patient.labs.length})` },
    { key: "todo", label: `To-do (${pendingCount})` },
    { key: "notes", label: patient.notes?.trim() ? "Note ●" : "Note" },
  ];

  return (
    <section className="no-print lg:col-span-9 p-3 sm:p-5 space-y-3 sm:space-y-4 min-w-0">
      {/* Mobile Quick Bed Switcher (replaces stacked sidebar on phones) */}
      <div className="flex lg:hidden items-center gap-2">
        <button
          type="button"
          onClick={onBackToOverview}
          className="nb-btn px-2.5 py-2 text-xs font-black inline-flex items-center gap-1 shrink-0"
          style={{ background: "var(--nb-surface)" }}
        >
          <ArrowLeft className="w-4 h-4" /> วอร์ด
        </button>
        <select
          value={patient.id}
          onChange={(e) => onSelectCase(e.target.value)}
          className="nb-input py-1.5 font-bold flex-1 min-w-0"
          aria-label="เลือกเตียง"
        >
          {patient.isArchived && (
            <option value={patient.id}>
              BED {patient.bedNumber} · {getTeamConfig(teams, patient.team).label} · {patient.alias} (D/C)
            </option>
          )}
          {allCases
            .filter((c) => !c.isArchived)
            .map((c) => (
              <option key={c.id} value={c.id}>
                BED {c.bedNumber} · {getTeamConfig(teams, c.team).label} · {c.alias}
              </option>
            ))}
        </select>
      </div>

      {/* Neo-Brutalist Patient Header */}
      <div className="nb-box overflow-hidden">
        {/* Colored Team Bar */}
        <div
          className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 ink-on-color"
          style={{
            background: tm.color,
            borderBottom: "2px solid var(--nb-border)",
          }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono font-black text-lg tabular">
              BED {patient.bedNumber}
            </span>
            <select
              value={patient.team}
              onChange={(e) =>
                onUpdate({ ...patient, team: e.target.value })
              }
              className="text-xs font-black px-1.5 py-0.5 bg-white text-black cursor-pointer"
              style={{ border: "2px solid #111" }}
              title="เปลี่ยนสาย"
            >
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>

            <span className="font-black text-sm">
              {patient.alias} ({patient.age}
              {patient.sex})
            </span>

            {patient.hn && (
              <span
                className="font-mono text-xs font-black px-2 py-0.5 bg-white text-black tabular"
                style={{ border: "2px solid #111" }}
              >
                HN {patient.hn}
              </span>
            )}

            <span
              className="font-mono text-xs font-black px-2 py-0.5 bg-white text-black tabular"
              style={{ border: "2px solid #111" }}
            >
              ADMIT {calculateAdmitDay(patient.admitDate)}
            </span>

            <select
              value={patient.acuity}
              onChange={(e) =>
                onUpdate({ ...patient, acuity: e.target.value as AcuityLevel })
              }
              className="text-xs font-black px-2 py-0.5 cursor-pointer"
              style={{
                background: ACUITY_META[patient.acuity].bgVar,
                color: "#111",
                border: "2px solid #111",
              }}
              title="เปลี่ยนระดับความเร่งด่วน"
            >
              <option value="critical">CRITICAL</option>
              <option value="watch">WATCH</option>
              <option value="stable">STABLE</option>
              <option value="plan_dc">PLAN D/C</option>
            </select>

            {patient.allergies && patient.allergies !== "NKDA" && (
              <span
                className="text-xs font-black px-2 py-0.5 ink-on-color"
                style={{
                  background: "var(--nb-red)",
                  border: "2px solid #111",
                }}
              >
                ALLERGY: {patient.allergies}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => setShowAiModal(true)}
              className="nb-btn px-2.5 py-1 ink-on-color inline-flex items-center gap-1"
              style={{ background: "var(--nb-team-c)" }}
            >
              <Sparkles className="w-3.5 h-3.5" /> AI อัปเดต
            </button>
            <button
              type="button"
              onClick={() => setEditingPatient(true)}
              className="nb-btn px-2.5 py-1 ink-on-color inline-flex items-center gap-1"
              style={{ background: "var(--nb-yellow)" }}
            >
              <Pencil className="w-3.5 h-3.5" /> แก้ไขข้อมูลคนไข้
            </button>
            <button
              type="button"
              onClick={() => onCopyCase(patient)}
              className="nb-btn px-2.5 py-1 bg-white text-black inline-flex items-center gap-1"
            >
              <Copy className="w-3.5 h-3.5" /> COPY เคส
            </button>
            <button
              type="button"
              onClick={() => onPrintCase(patient)}
              className="nb-btn px-2.5 py-1 bg-white text-black inline-flex items-center gap-1"
            >
              <Printer className="w-3.5 h-3.5" /> PRINT
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdate({ ...patient, isArchived: !patient.isArchived })
              }
              className="nb-btn px-2.5 py-1 bg-white text-black inline-flex items-center gap-1"
              title={patient.isArchived ? "ดึงกลับเข้าวอร์ด" : "ย้ายไป D/C Archive"}
            >
              {patient.isArchived ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5" /> กู้คืน
                </>
              ) : (
                <>
                  <Archive className="w-3.5 h-3.5" /> D/C
                </>
              )}
            </button>
            {confirmDelete ? (
              <button
                type="button"
                onClick={() => {
                  setConfirmDelete(false);
                  onDelete(patient.id);
                }}
                className="nb-btn px-2.5 py-1 ink-on-color"
                style={{ background: "var(--nb-red)" }}
              >
                ยืนยันลบ?
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="nb-btn p-1 bg-white text-black"
                title="ลบเคสนี้"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Editable Snapshot & Section Tabs */}
        <div className="p-4 space-y-3">
          <div className="space-y-1">
            <div className="text-base font-black">{patient.diagnosis}</div>
            <div
              className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold"
              style={{ color: "var(--nb-muted)" }}
            >
              <span>U/D: {patient.underlying || "—"}</span>
              <span>·</span>
              <select
                value={patient.codeStatus}
                onChange={(e) =>
                  onUpdate({
                    ...patient,
                    codeStatus: e.target.value as CodeStatus,
                  })
                }
                className="bg-transparent font-bold underline cursor-pointer outline-none"
              >
                {Object.entries(CODE_STATUS_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
              <span>·</span>
              <span>Allergy: {patient.allergies || "NKDA"}</span>
              <span>·</span>
              <span>เจ้าของเคส: {patient.ownerName}</span>
            </div>
            {patient.advanceCarePlan && (
              <div
                className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 mt-1 ink-on-color"
                style={{
                  background: "var(--nb-amber)",
                  border: "1.5px solid #111",
                }}
              >
                <span className="font-mono font-black">ACP:</span>
                <span>{patient.advanceCarePlan}</span>
              </div>
            )}
          </div>

          {/* Section Tabs */}
          <div className="flex flex-wrap gap-2 text-xs font-bold pt-1">
            {tabs.map((t) => {
              const active = activeTab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => onChangeTab(t.key)}
                  className={`nb-btn px-3 py-1.5 ${active ? "ink-on-color font-black" : ""}`}
                  style={{
                    background: active ? "var(--nb-yellow)" : "var(--nb-bg)",
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active Section Content */}
      <div>
        {activeTab === "history" && (
          <AdmissionHistorySection patient={patient} onUpdate={onUpdate} />
        )}
        {activeTab === "problems" && (
          <ProblemListSection patient={patient} onUpdate={onUpdate} />
        )}
        {activeTab === "soap" && (
          <DailyProgressSection
            patient={patient}
            nickname={nickname}
            onUpdate={onUpdate}
          />
        )}
        {activeTab === "meds" && (
          <MedicationsSection patient={patient} onUpdate={onUpdate} />
        )}
        {activeTab === "labs" && (
          <LabsSection patient={patient} onUpdate={onUpdate} />
        )}
        {activeTab === "todo" && (
          <TodoSection
            patient={patient}
            nickname={nickname}
            onUpdate={onUpdate}
          />
        )}
        {activeTab === "notes" && (
          <NotesSection patient={patient} onUpdate={onUpdate} />
        )}
      </div>

      {editingPatient && (
        <EditCaseModal
          patient={patient}
          teams={teams}
          onClose={() => setEditingPatient(false)}
          onSave={onUpdate}
        />
      )}

      {showAiModal && (
        <AiUpdateModal
          patient={patient}
          nickname={nickname}
          onApply={onUpdate}
          onClose={() => setShowAiModal(false)}
        />
      )}
    </section>
  );
}
