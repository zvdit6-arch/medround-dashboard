"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Pill, Plus, Search, X } from "lucide-react";
import { MedCategory, PatientCase } from "@/types/clinical";
import { COMMON_MED_PRESETS, MedPreset } from "@/lib/med-presets";
import { MED_CATEGORY_LABELS } from "@/lib/clinical-utils";

interface DrugGuideModalProps {
  selectedCase: PatientCase | null;
  onAddToCase: (preset: MedPreset) => void;
  onClose: () => void;
}

const CATEGORY_FILTERS: { key: "ALL" | MedCategory; label: string }[] = [
  { key: "ALL", label: "ทั้งหมด" },
  { key: "antibiotic", label: "ATB" },
  { key: "vasopressor", label: "PRESSOR" },
  { key: "diuretic", label: "DIURETIC" },
  { key: "steroid", label: "STEROID" },
  { key: "anticoagulant", label: "ANTICOAG" },
  { key: "insulin", label: "INSULIN" },
  { key: "other", label: "E'lyte / GI / Neuro / อื่นๆ" },
];

export function DrugGuideModal({
  selectedCase,
  onAddToCase,
  onClose,
}: DrugGuideModalProps) {
  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState<"ALL" | MedCategory>("ALL");
  const [copiedName, setCopiedName] = useState<string | null>(null);
  const [addedName, setAddedName] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMMON_MED_PRESETS.filter((m) => {
      if (catFilter !== "ALL" && m.category !== catFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.dose.toLowerCase().includes(q) ||
        m.aliases?.some((a) => a.toLowerCase().includes(q)) ||
        (m.note && m.note.toLowerCase().includes(q))
      );
    });
  }, [query, catFilter]);

  async function handleCopy(m: MedPreset) {
    const line = `${m.name} ${m.dose} ${m.route} ${m.frequency}${m.plannedDays ? ` x ${m.plannedDays}d` : ""}`.trim();
    try {
      await navigator.clipboard.writeText(line);
      setCopiedName(m.name);
      setTimeout(() => setCopiedName((c) => (c === m.name ? null : c)), 1600);
    } catch {
      // ignore
    }
  }

  function handleAdd(m: MedPreset) {
    onAddToCase(m);
    setAddedName(m.name);
    setTimeout(() => setAddedName((c) => (c === m.name ? null : c)), 1600);
  }

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="nb-box max-w-3xl w-full my-4 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div
          className="px-4 py-3 flex items-center justify-between ink-on-color shrink-0"
          style={{
            background: "var(--nb-team-a)",
            borderBottom: "2px solid var(--nb-border)",
          }}
        >
          <div className="flex items-center gap-2">
            <Pill className="w-4 h-4" />
            <h2 className="font-black text-sm uppercase">
              คู่มือยาเมด &amp; Dose ({COMMON_MED_PRESETS.length} รายการ)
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

        {/* Search & Category Filters */}
        <div
          className="p-3 sm:p-4 space-y-2.5 shrink-0"
          style={{
            background: "var(--nb-bg)",
            borderBottom: "2px solid var(--nb-border)",
          }}
        >
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-60" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาชื่อยา, ชื่อย่อ (ftz, sulper, ekcl, hadol), หรือภาวะ (hyperk, delirium, ugib, shock)..."
              className="nb-input pl-9 font-bold"
              autoFocus
            />
          </div>

          <div className="flex flex-wrap gap-1.5 text-xs font-black">
            {CATEGORY_FILTERS.map((f) => {
              const active = catFilter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setCatFilter(f.key)}
                  className={`nb-btn px-2.5 py-1 ${active ? "ink-on-color" : ""}`}
                  style={{
                    background: active ? "var(--nb-yellow)" : "var(--nb-surface)",
                  }}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Drug List */}
        <div className="p-3 sm:p-4 space-y-2.5 overflow-y-auto flex-1 text-xs">
          {filtered.length === 0 ? (
            <div
              className="p-6 text-center font-bold"
              style={{
                border: "2px dashed var(--nb-border)",
                color: "var(--nb-muted)",
              }}
            >
              ไม่พบยาที่ตรงกับ &quot;{query}&quot;
            </div>
          ) : (
            filtered.map((m) => (
              <div
                key={m.name}
                className="nb-box-sm p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="font-mono text-[10px] font-black px-1.5 py-0.5 ink-on-color"
                      style={{
                        background:
                          m.category === "vasopressor"
                            ? "var(--nb-red)"
                            : m.category === "antibiotic"
                              ? "var(--nb-team-a)"
                              : "var(--nb-yellow)",
                        border: "1.5px solid #111",
                      }}
                    >
                      {MED_CATEGORY_LABELS[m.category]}
                    </span>
                    <span className="font-black text-sm">{m.name}</span>
                  </div>

                  <div className="font-mono font-bold text-xs">
                    {m.dose} · {m.route} · {m.frequency}
                    {m.plannedDays ? ` (Plan ${m.plannedDays} วัน)` : ""}
                  </div>

                  {m.note && (
                    <div
                      className="text-xs font-semibold px-2 py-1 inline-block"
                      style={{
                        background: "var(--nb-bg)",
                        borderLeft: "3px solid var(--nb-amber)",
                      }}
                    >
                      {m.note}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(m)}
                    className="nb-btn px-2.5 py-1.5 font-bold inline-flex items-center gap-1"
                    style={{
                      background:
                        copiedName === m.name
                          ? "var(--nb-green)"
                          : "var(--nb-surface)",
                      color: copiedName === m.name ? "#111" : "var(--nb-ink)",
                    }}
                  >
                    {copiedName === m.name ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> ก๊อปแล้ว
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy
                      </>
                    )}
                  </button>

                  {selectedCase && (
                    <button
                      type="button"
                      onClick={() => handleAdd(m)}
                      className="nb-btn px-2.5 py-1.5 font-black inline-flex items-center gap-1 ink-on-color whitespace-nowrap"
                      style={{
                        background:
                          addedName === m.name
                            ? "var(--nb-green)"
                            : "var(--nb-yellow)",
                      }}
                      title={`เพิ่มเข้าเตียง ${selectedCase.bedNumber}`}
                    >
                      {addedName === m.name ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> เพิ่มแล้ว
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" /> ใส่ B{selectedCase.bedNumber}
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Safety Note */}
        <div
          className="px-4 py-2 text-[11px] font-semibold flex items-center justify-between gap-2 shrink-0"
          style={{
            background: "var(--nb-bg)",
            borderTop: "2px solid var(--nb-border)",
            color: "var(--nb-muted)",
          }}
        >
          <span>
            * คู่มือยาผู้ใหญ่เบื้องต้นเท่านั้น — ตรวจสอบขนาดยาตาม CrCl / น้ำหนักผู้ป่วยทุกครั้ง
          </span>
          <span className="font-mono font-bold shrink-0">
            {filtered.length} / {COMMON_MED_PRESETS.length}
          </span>
        </div>
      </div>
    </div>
  );
}
