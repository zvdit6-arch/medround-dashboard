"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { LabEntry, PatientCase } from "@/types/clinical";
import { createId, formatShortThaiDate, todayISO } from "@/lib/clinical-utils";
import { evaluateLabFlag } from "@/lib/lab-flags";

interface LabsSectionProps {
  patient: PatientCase;
  onUpdate: (updated: PatientCase) => void;
}

export function LabsSection({ patient, onUpdate }: LabsSectionProps) {
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState<Omit<LabEntry, "id">>({
    date: todayISO(),
    time: "06:00",
    hb: "",
    wbc: "",
    plt: "",
    bun: "",
    cr: "",
    na: "",
    k: "",
    hco3: "",
    inr: "",
    lactate: "",
    culture: "",
    imaging: "",
    other: "",
  });

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const entry: LabEntry = { id: createId("lab"), ...form };
    onUpdate({
      ...patient,
      labs: [entry, ...patient.labs],
    });
    setForm({
      date: todayISO(),
      time: "06:00",
      hb: "",
      wbc: "",
      plt: "",
      bun: "",
      cr: "",
      na: "",
      k: "",
      hco3: "",
      inr: "",
      lactate: "",
      culture: "",
      imaging: "",
      other: "",
    });
    setAdding(false);
  }

  function removeLab(id: string) {
    onUpdate({
      ...patient,
      labs: patient.labs.filter((l) => l.id !== id),
    });
  }

  function renderLabCell(
    field: "hb" | "wbc" | "plt" | "cr" | "na" | "k" | "hco3",
    value?: string
  ) {
    if (!value) return <td className="p-2.5">—</td>;
    const flag = evaluateLabFlag(field, value);
    const arrow = flag.dir === "high" ? "↑" : flag.dir === "low" ? "↓" : "";
    if (flag.severity === "critical") {
      return (
        <td className="p-2">
          <span
            className="inline-block px-1.5 py-0.5 font-black ink-on-color"
            style={{
              background: "var(--nb-red)",
              border: "1.5px solid #111",
            }}
          >
            {value}
            {arrow}
          </span>
        </td>
      );
    }
    if (flag.severity === "abnormal") {
      return (
        <td className="p-2">
          <span
            className="inline-block px-1.5 py-0.5 font-black ink-on-color"
            style={{
              background: "var(--nb-amber)",
              border: "1.5px solid #111",
            }}
          >
            {value}
            {arrow}
          </span>
        </td>
      );
    }
    return <td className="p-2.5">{value}</td>;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-black text-sm uppercase">
          Labs &amp; Imaging Trend ({patient.labs.length})
        </h3>
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="nb-btn px-3 py-1.5 text-xs font-black inline-flex items-center gap-1 ink-on-color"
          style={{ background: "var(--nb-yellow)" }}
        >
          <Plus className="w-3.5 h-3.5" /> บันทึกผล Lab
        </button>
      </div>

      {adding && (
        <form onSubmit={handleAdd} className="nb-box p-4 space-y-3 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
            <div>
              <label className="block font-black mb-0.5">วันที่</label>
              <input
                type="date"
                className="nb-input font-mono"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div>
              <label className="block font-black mb-0.5">เวลา</label>
              <input
                className="nb-input font-mono"
                value={form.time || ""}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                placeholder="06:00"
              />
            </div>
            <div>
              <label className="block font-black mb-0.5">Hb</label>
              <input
                className="nb-input font-mono"
                value={form.hb || ""}
                onChange={(e) => setForm({ ...form, hb: e.target.value })}
                placeholder="10.5"
              />
            </div>
            <div>
              <label className="block font-black mb-0.5">WBC</label>
              <input
                className="nb-input font-mono"
                value={form.wbc || ""}
                onChange={(e) => setForm({ ...form, wbc: e.target.value })}
                placeholder="12.4k"
              />
            </div>
            <div>
              <label className="block font-black mb-0.5">Plt</label>
              <input
                className="nb-input font-mono"
                value={form.plt || ""}
                onChange={(e) => setForm({ ...form, plt: e.target.value })}
                placeholder="190k"
              />
            </div>
            <div>
              <label className="block font-black mb-0.5">BUN / Cr</label>
              <input
                className="nb-input font-mono"
                value={form.cr || ""}
                onChange={(e) => setForm({ ...form, cr: e.target.value })}
                placeholder="Cr เช่น 1.8"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <div>
              <label className="block font-black mb-0.5">Na</label>
              <input
                className="nb-input font-mono"
                value={form.na || ""}
                onChange={(e) => setForm({ ...form, na: e.target.value })}
                placeholder="138"
              />
            </div>
            <div>
              <label className="block font-black mb-0.5">K+</label>
              <input
                className="nb-input font-mono"
                value={form.k || ""}
                onChange={(e) => setForm({ ...form, k: e.target.value })}
                placeholder="4.0"
              />
            </div>
            <div>
              <label className="block font-black mb-0.5">HCO3</label>
              <input
                className="nb-input font-mono"
                value={form.hco3 || ""}
                onChange={(e) => setForm({ ...form, hco3: e.target.value })}
                placeholder="22"
              />
            </div>
            <div>
              <label className="block font-black mb-0.5">INR</label>
              <input
                className="nb-input font-mono"
                value={form.inr || ""}
                onChange={(e) => setForm({ ...form, inr: e.target.value })}
                placeholder="1.1"
              />
            </div>
            <div>
              <label className="block font-black mb-0.5">Lactate</label>
              <input
                className="nb-input font-mono"
                value={form.lactate || ""}
                onChange={(e) => setForm({ ...form, lactate: e.target.value })}
                placeholder="2.1"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label className="block font-black mb-0.5">Culture (H/C, U/C, Sputum)</label>
              <input
                className="nb-input"
                value={form.culture || ""}
                onChange={(e) => setForm({ ...form, culture: e.target.value })}
                placeholder="เช่น U/C: E.coli ESBL"
              />
            </div>
            <div>
              <label className="block font-black mb-0.5">Imaging (CXR / CT / Echo)</label>
              <input
                className="nb-input"
                value={form.imaging || ""}
                onChange={(e) => setForm({ ...form, imaging: e.target.value })}
                placeholder="เช่น CXR: improving RLL"
              />
            </div>
            <div>
              <label className="block font-black mb-0.5">Lab อื่นๆ (LFT / DTX / Trop-I)</label>
              <input
                className="nb-input"
                value={form.other || ""}
                onChange={(e) => setForm({ ...form, other: e.target.value })}
                placeholder="เช่น DTX 165"
              />
            </div>
          </div>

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
              บันทึกผล Lab
            </button>
          </div>
        </form>
      )}

      {patient.labs.length === 0 ? (
        <div className="nb-box-sm p-5 text-xs text-center font-semibold" style={{ color: "var(--nb-muted)" }}>
          ยังไม่มีผล Lab — กด &quot;+ บันทึกผล Lab&quot; เพื่อเก็บเทรนด์ย้อนหลัง
        </div>
      ) : (
        <div className="nb-box overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-mono tabular min-w-[680px]">
            <thead>
              <tr
                className="ink-on-color font-black"
                style={{
                  background: "var(--nb-yellow)",
                  borderBottom: "2px solid var(--nb-border)",
                }}
              >
                <th className="p-2.5 font-sans">วันที่</th>
                <th className="p-2.5">Hb</th>
                <th className="p-2.5">WBC</th>
                <th className="p-2.5">Plt</th>
                <th className="p-2.5">Cr</th>
                <th className="p-2.5">Na</th>
                <th className="p-2.5">K+</th>
                <th className="p-2.5">HCO3</th>
                <th className="p-2.5 font-sans">Culture / Imaging / Note</th>
                <th className="p-2.5 w-8"></th>
              </tr>
            </thead>
            <tbody>
              {patient.labs.map((l) => {
                const notes = [
                  l.lactate ? `Lactate ${l.lactate}` : null,
                  l.inr ? `INR ${l.inr}` : null,
                  l.culture,
                  l.imaging,
                  l.other,
                ]
                  .filter(Boolean)
                  .join(" · ");

                function renderLabCell(
    field: "hb" | "wbc" | "plt" | "cr" | "na" | "k" | "hco3",
    value?: string
  ) {
    if (!value) return <td className="p-2.5">—</td>;
    const flag = evaluateLabFlag(field, value);
    const arrow = flag.dir === "high" ? "↑" : flag.dir === "low" ? "↓" : "";
    if (flag.severity === "critical") {
      return (
        <td className="p-2">
          <span
            className="inline-block px-1.5 py-0.5 font-black ink-on-color"
            style={{
              background: "var(--nb-red)",
              border: "1.5px solid #111",
            }}
          >
            {value}
            {arrow}
          </span>
        </td>
      );
    }
    if (flag.severity === "abnormal") {
      return (
        <td className="p-2">
          <span
            className="inline-block px-1.5 py-0.5 font-black ink-on-color"
            style={{
              background: "var(--nb-amber)",
              border: "1.5px solid #111",
            }}
          >
            {value}
            {arrow}
          </span>
        </td>
      );
    }
    return <td className="p-2.5">{value}</td>;
  }

  return (
                  <tr
                    key={l.id}
                    style={{ borderTop: "1.5px solid var(--nb-border)" }}
                  >
                    <td className="p-2.5 font-sans font-bold whitespace-nowrap">
                      {formatShortThaiDate(l.date)}
                      {l.time ? (
                        <span
                          className="block text-[10px] font-mono"
                          style={{ color: "var(--nb-muted)" }}
                        >
                          {l.time}
                        </span>
                      ) : null}
                    </td>
                    {renderLabCell("hb", l.hb)}
                    {renderLabCell("wbc", l.wbc)}
                    {renderLabCell("plt", l.plt)}
                    {renderLabCell("cr", l.cr)}
                    {renderLabCell("na", l.na)}
                    {renderLabCell("k", l.k)}
                    {renderLabCell("hco3", l.hco3)}
                    <td className="p-2.5 font-sans">{notes || "—"}</td>
                    <td className="p-2">
                      <button
                        type="button"
                        onClick={() => removeLab(l.id)}
                        className="p-1 opacity-60 hover:opacity-100 cursor-pointer"
                        title="ลบแถวนี้"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
