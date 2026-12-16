"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { PatientCase, ProblemItem, ProblemStatus } from "@/types/clinical";
import { createId } from "@/lib/clinical-utils";

interface ProblemListSectionProps {
  patient: PatientCase;
  onUpdate: (updated: PatientCase) => void;
}

const STATUS_STYLE: Record<ProblemStatus, { label: string; bg: string }> = {
  active: { label: "ACTIVE", bg: "var(--nb-red)" },
  improving: { label: "IMPROVING", bg: "var(--nb-yellow)" },
  resolved: { label: "RESOLVED", bg: "var(--nb-green)" },
};

export function ProblemListSection({
  patient,
  onUpdate,
}: ProblemListSectionProps) {
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [assessment, setAssessment] = useState("");
  const [plan, setPlan] = useState("");

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const item: ProblemItem = {
      id: createId("prob"),
      title: title.trim(),
      status: "active",
      assessment: assessment.trim(),
      plan: plan.trim(),
    };
    onUpdate({
      ...patient,
      problems: [...patient.problems, item],
    });
    setTitle("");
    setAssessment("");
    setPlan("");
    setAdding(false);
  }

  function updateItem(id: string, patch: Partial<ProblemItem>) {
    onUpdate({
      ...patient,
      problems: patient.problems.map((p) =>
        p.id === id ? { ...p, ...patch } : p
      ),
    });
  }

  function removeItem(id: string) {
    onUpdate({
      ...patient,
      problems: patient.problems.filter((p) => p.id !== id),
    });
  }

  function cycleStatus(current: ProblemStatus): ProblemStatus {
    if (current === "active") return "improving";
    if (current === "improving") return "resolved";
    return "active";
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-black text-sm uppercase">
          Active Problem List &amp; Plan ({patient.problems.length})
        </h3>
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="nb-btn px-3 py-1.5 text-xs font-black inline-flex items-center gap-1 ink-on-color"
          style={{ background: "var(--nb-yellow)" }}
        >
          <Plus className="w-3.5 h-3.5" /> เพิ่ม Problem
        </button>
      </div>

      {adding && (
        <form onSubmit={handleAdd} className="nb-box p-4 space-y-2.5 text-xs">
          <div className="font-black uppercase">เพิ่มปัญหาใหม่ (#{patient.problems.length + 1})</div>
          <input
            className="nb-input font-bold"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="ชื่อปัญหา เช่น #2 Hypokalemia (K 2.9)"
            required
          />
          <input
            className="nb-input"
            value={assessment}
            onChange={(e) => setAssessment(e.target.value)}
            placeholder="Assessment / สาเหตุ / อาการล่าสุด"
          />
          <textarea
            rows={2}
            className="nb-input"
            value={plan}
            onChange={(e) => setPlan(e.target.value)}
            placeholder="Plan / Investigation / Treatment / Consult"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="nb-btn px-3 py-1 font-bold"
              style={{ background: "var(--nb-surface)" }}
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="nb-btn px-4 py-1 font-black ink-on-color"
              style={{ background: "var(--nb-team-b)" }}
            >
              บันทึก
            </button>
          </div>
        </form>
      )}

      {patient.problems.length === 0 ? (
        <div className="nb-box-sm p-5 text-xs text-center font-semibold" style={{ color: "var(--nb-muted)" }}>
          ยังไม่มี Problem List — กด &quot;+ เพิ่ม Problem&quot; เพื่อเริ่มจด
        </div>
      ) : (
        <div className="space-y-3">
          {patient.problems.map((p, idx) => {
            const st = STATUS_STYLE[p.status];
            return (
              <div key={p.id} className="nb-box p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <span
                      className="font-mono font-black text-xs px-2 py-0.5 ink-on-color shrink-0"
                      style={{
                        background: "var(--nb-yellow)",
                        border: "1.5px solid #111",
                      }}
                    >
                      #{idx + 1}
                    </span>
                    <input
                      className="font-black text-sm bg-transparent border-b border-transparent focus:border-current outline-none flex-1 min-w-0"
                      value={p.title}
                      onChange={(e) => updateItem(p.id, { title: e.target.value })}
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      title="คลิกเพื่อเปลี่ยนสถานะ"
                      onClick={() =>
                        updateItem(p.id, { status: cycleStatus(p.status) })
                      }
                      className="nb-btn px-2 py-0.5 text-[11px] font-mono font-black ink-on-color"
                      style={{ background: st.bg }}
                    >
                      {st.label}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(p.id)}
                      className="nb-btn p-1"
                      style={{ background: "var(--nb-surface)" }}
                      title="ลบปัญหานี้"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                  <div>
                    <label
                      className="block font-black uppercase text-[11px] mb-1"
                      style={{ color: "var(--nb-muted)" }}
                    >
                      Assessment
                    </label>
                    <textarea
                      rows={2}
                      className="nb-input"
                      value={p.assessment}
                      onChange={(e) =>
                        updateItem(p.id, { assessment: e.target.value })
                      }
                      placeholder="สรุปอาการ / ความคืบหน้า..."
                    />
                  </div>
                  <div>
                    <label
                      className="block font-black uppercase text-[11px] mb-1"
                      style={{ color: "var(--nb-muted)" }}
                    >
                      Plan
                    </label>
                    <textarea
                      rows={2}
                      className="nb-input font-medium"
                      value={p.plan}
                      onChange={(e) => updateItem(p.id, { plan: e.target.value })}
                      placeholder="แผนการรักษา / ยา / F/U..."
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
