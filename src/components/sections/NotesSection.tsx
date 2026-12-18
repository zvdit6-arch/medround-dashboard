"use client";

import { StickyNote } from "lucide-react";
import { PatientCase } from "@/types/clinical";
import { formatShortThaiDate, todayISO } from "@/lib/clinical-utils";

interface NotesSectionProps {
  patient: PatientCase;
  onUpdate: (updated: PatientCase) => void;
}

export function NotesSection({ patient, onUpdate }: NotesSectionProps) {
  const value = patient.notes || "";

  function appendTemplate(snippet: string) {
    const prefix = value.trim() ? `${value.trimEnd()}\n\n` : "";
    onUpdate({
      ...patient,
      notes: `${prefix}${snippet}`,
    });
  }

  const today = formatShortThaiDate(todayISO());

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-black text-sm uppercase flex items-center gap-1.5">
            <StickyNote className="w-4 h-4" /> Note เพิ่มเติม (Free-form)
          </h3>
          <p className="text-xs" style={{ color: "var(--nb-muted)" }}>
            จดอะไรก็ได้ที่ไม่อยู่ในช่องหลัก เช่น ญาติที่ติดต่อได้, ประเด็นที่อาจารย์สอน/ถามตอนราวด์, หรือโน้ตช่วยจำ (บันทึกอัตโนมัติ)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
          <button
            type="button"
            onClick={() => appendTemplate(`[${today}] `)}
            className="nb-btn px-2.5 py-1"
            style={{ background: "var(--nb-surface)" }}
          >
            + วันที่วันนี้
          </button>
          <button
            type="button"
            onClick={() => appendTemplate(`[ประชุมญาติ ${today}]\n- ผู้ตัดสินใจ: \n- สรุป: `)}
            className="nb-btn px-2.5 py-1"
            style={{ background: "var(--nb-surface)" }}
          >
            + ประชุมญาติ
          </button>
          <button
            type="button"
            onClick={() => appendTemplate(`[Pearl / อ.สอน ${today}]\n- `)}
            className="nb-btn px-2.5 py-1 ink-on-color"
            style={{ background: "var(--nb-yellow)" }}
          >
            + Teaching Pearl
          </button>
        </div>
      </div>

      <div className="nb-box p-3.5">
        <textarea
          rows={10}
          className="nb-input leading-relaxed"
          value={value}
          onChange={(e) =>
            onUpdate({
              ...patient,
              notes: e.target.value,
            })
          }
          placeholder="พิมพ์โน้ตเพิ่มเติมสำหรับเตียงนี้ได้เลย เช่น เบอร์ญาติ, ชื่อ Fellow/Staff ที่ Consult, ข้อควรระวัง, Teaching point..."
        />
      </div>
    </div>
  );
}
