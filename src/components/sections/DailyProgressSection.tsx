"use client";

import { useState } from "react";
import { CalendarPlus, Trash2 } from "lucide-react";
import { DailyProgressEntry, PatientCase } from "@/types/clinical";
import {
  computeNetIO,
  createNewDayRollover,
  formatShortThaiDate,
} from "@/lib/clinical-utils";

interface DailyProgressSectionProps {
  patient: PatientCase;
  nickname: string;
  onUpdate: (updated: PatientCase) => void;
}

export function DailyProgressSection({
  patient,
  nickname,
  onUpdate,
}: DailyProgressSectionProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  const entries = patient.dailyProgress;
  const activeEntry = entries[selectedIdx] || entries[0];

  function handleRollover() {
    const newEntry = createNewDayRollover(patient, nickname);
    onUpdate({
      ...patient,
      dailyProgress: [newEntry, ...entries],
    });
    setSelectedIdx(0);
  }

  function updateEntry(id: string, patch: Partial<DailyProgressEntry>) {
    onUpdate({
      ...patient,
      dailyProgress: entries.map((e) =>
        e.id === id
          ? { ...e, ...patch, updatedAt: new Date().toISOString() }
          : e
      ),
    });
  }

  function updateVital(
    id: string,
    field: keyof DailyProgressEntry["vitals"],
    value: string
  ) {
    const target = entries.find((e) => e.id === id);
    if (!target) return;
    updateEntry(id, { vitals: { ...target.vitals, [field]: value } });
  }

  function updateIO(
    id: string,
    field: "intake" | "output",
    value: string
  ) {
    const target = entries.find((e) => e.id === id);
    if (!target) return;
    const nextIO = { ...target.io, [field]: value };
    nextIO.net = computeNetIO(nextIO.intake, nextIO.output) || target.io.net;
    updateEntry(id, { io: nextIO });
  }

  function deleteEntry(id: string) {
    const next = entries.filter((e) => e.id !== id);
    onUpdate({ ...patient, dailyProgress: next });
    setSelectedIdx(0);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
          {entries.map((e, idx) => (
            <button
              key={e.id}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`nb-btn px-2.5 py-1 font-mono ${
                idx === selectedIdx ? "ink-on-color" : ""
              }`}
              style={{
                background:
                  idx === selectedIdx ? "var(--nb-yellow)" : "var(--nb-surface)",
              }}
            >
              {formatShortThaiDate(e.date)}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleRollover}
          className="nb-btn px-3 py-1.5 text-xs font-black inline-flex items-center gap-1.5 ink-on-color"
          style={{ background: "var(--nb-team-b)" }}
        >
          <CalendarPlus className="w-3.5 h-3.5" /> + ขึ้นวันใหม่ (Rollover)
        </button>
      </div>

      {!activeEntry ? (
        <div className="nb-box-sm p-6 text-center space-y-2 text-xs">
          <p className="font-bold">ยังไม่มีบันทึกไส้ราวด์รายวัน</p>
          <button
            type="button"
            onClick={handleRollover}
            className="nb-btn px-4 py-1.5 font-black ink-on-color"
            style={{ background: "var(--nb-yellow)" }}
          >
            สร้างไส้ราวด์วันนี้
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Vitals & I/O Bar */}
          <div className="nb-box p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-black uppercase">V/S &amp; I/O ประจำวันที่</span>
                <input
                  type="date"
                  className="nb-input w-auto py-0.5 font-mono font-bold"
                  value={activeEntry.date}
                  onChange={(e) =>
                    updateEntry(activeEntry.id, { date: e.target.value })
                  }
                />
              </div>
              <div className="flex items-center gap-2">
                <span style={{ color: "var(--nb-muted)" }}>
                  ผู้บันทึก: {activeEntry.author}
                </span>
                <button
                  type="button"
                  onClick={() => deleteEntry(activeEntry.id)}
                  className="nb-btn p-1"
                  style={{ background: "var(--nb-surface)" }}
                  title="ลบบันทึกวันนี้"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 text-xs">
              <div>
                <label className="block font-black text-[11px] mb-0.5">Temp (°C)</label>
                <input
                  className="nb-input font-mono font-bold tabular"
                  value={activeEntry.vitals.temp}
                  onChange={(e) => updateVital(activeEntry.id, "temp", e.target.value)}
                  placeholder="36.8"
                />
              </div>
              <div>
                <label className="block font-black text-[11px] mb-0.5">BP (mmHg)</label>
                <input
                  className="nb-input font-mono font-bold tabular"
                  value={activeEntry.vitals.bp}
                  onChange={(e) => updateVital(activeEntry.id, "bp", e.target.value)}
                  placeholder="120/76"
                />
              </div>
              <div>
                <label className="block font-black text-[11px] mb-0.5">PR (/min)</label>
                <input
                  className="nb-input font-mono font-bold tabular"
                  value={activeEntry.vitals.pr}
                  onChange={(e) => updateVital(activeEntry.id, "pr", e.target.value)}
                  placeholder="80"
                />
              </div>
              <div>
                <label className="block font-black text-[11px] mb-0.5">RR (/min)</label>
                <input
                  className="nb-input font-mono font-bold tabular"
                  value={activeEntry.vitals.rr}
                  onChange={(e) => updateVital(activeEntry.id, "rr", e.target.value)}
                  placeholder="18"
                />
              </div>
              <div>
                <label className="block font-black text-[11px] mb-0.5">SpO2</label>
                <input
                  className="nb-input font-mono font-bold tabular"
                  value={activeEntry.vitals.spo2}
                  onChange={(e) => updateVital(activeEntry.id, "spo2", e.target.value)}
                  placeholder="98%"
                />
              </div>
              <div>
                <label className="block font-black text-[11px] mb-0.5">O2 Support</label>
                <input
                  className="nb-input font-mono font-bold"
                  value={activeEntry.vitals.o2Support}
                  onChange={(e) =>
                    updateVital(activeEntry.id, "o2Support", e.target.value)
                  }
                  placeholder="RA / NC 2L"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs pt-1">
              <div>
                <label className="block font-black text-[11px] mb-0.5">Intake (mL)</label>
                <input
                  className="nb-input font-mono tabular"
                  value={activeEntry.io.intake}
                  onChange={(e) => updateIO(activeEntry.id, "intake", e.target.value)}
                  placeholder="2000"
                />
              </div>
              <div>
                <label className="block font-black text-[11px] mb-0.5">Output (mL)</label>
                <input
                  className="nb-input font-mono tabular"
                  value={activeEntry.io.output}
                  onChange={(e) => updateIO(activeEntry.id, "output", e.target.value)}
                  placeholder="1600"
                />
              </div>
              <div>
                <label className="block font-black text-[11px] mb-0.5">Net I/O (Auto)</label>
                <input
                  className="nb-input font-mono font-black tabular"
                  value={activeEntry.io.net}
                  onChange={(e) =>
                    updateEntry(activeEntry.id, {
                      io: { ...activeEntry.io, net: e.target.value },
                    })
                  }
                  placeholder="+400 mL"
                />
              </div>
            </div>
          </div>

          {/* SOAP Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="nb-box p-3.5 space-y-1.5">
              <div className="font-black uppercase">S — Subjective (อาการผู้ป่วยวันนี้)</div>
              <textarea
                rows={3}
                className="nb-input"
                value={activeEntry.subjective}
                onChange={(e) =>
                  updateEntry(activeEntry.id, { subjective: e.target.value })
                }
                placeholder="ไข้ลดลงไหม เหนื่อยไหม ทานได้ไหม ถ่าย/ปัสสาวะเป็นอย่างไร..."
              />
            </div>

            <div className="nb-box p-3.5 space-y-1.5">
              <div className="font-black uppercase">O — Objective / Daily PE</div>
              <textarea
                rows={3}
                className="nb-input"
                value={activeEntry.objective}
                onChange={(e) =>
                  updateEntry(activeEntry.id, { objective: e.target.value })
                }
                placeholder="GA, Heart, Lungs, Abdomen, Edema, Foley..."
              />
            </div>

            <div className="nb-box p-3.5 space-y-1.5">
              <div className="font-black uppercase">A — Assessment</div>
              <textarea
                rows={3}
                className="nb-input"
                value={activeEntry.assessment}
                onChange={(e) =>
                  updateEntry(activeEntry.id, { assessment: e.target.value })
                }
                placeholder="ประเมินแนวโน้มอาการวันนี้..."
              />
            </div>

            <div className="nb-box p-3.5 space-y-1.5">
              <div className="font-black uppercase">P — Plan (แผนวันนี้ / Order)</div>
              <textarea
                rows={3}
                className="nb-input"
                value={activeEntry.plan}
                onChange={(e) =>
                  updateEntry(activeEntry.id, { plan: e.target.value })
                }
                placeholder="แผนการรักษา Order ใหม่ Lab ที่ต้องส่ง..."
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
