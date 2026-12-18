"use client";

import { useState } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { MedCategory, MedicationItem, PatientCase } from "@/types/clinical";
import {
  calculateMedDay,
  createId,
  MED_CATEGORY_LABELS,
  todayISO,
} from "@/lib/clinical-utils";
import {
  DOSE_SUGGESTIONS,
  FREQ_SUGGESTIONS,
  MedPreset,
  PLAN_DAY_SUGGESTIONS,
  ROUTE_SUGGESTIONS,
  searchMedPresets,
} from "@/lib/med-presets";

interface MedicationsSectionProps {
  patient: PatientCase;
  onUpdate: (updated: PatientCase) => void;
}

interface MedFormState {
  name: string;
  dose: string;
  route: string;
  frequency: string;
  category: MedCategory;
  startDate: string;
  plannedDays: string;
  note: string;
}

const EMPTY_FORM: MedFormState = {
  name: "",
  dose: "",
  route: "IV",
  frequency: "q8h",
  category: "antibiotic",
  startDate: todayISO(),
  plannedDays: "7",
  note: "",
};

export function MedicationsSection({
  patient,
  onUpdate,
}: MedicationsSectionProps) {
  const [adding, setAdding] = useState(false);
  const [addForm, setAddForm] = useState<MedFormState>(EMPTY_FORM);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<MedFormState>(EMPTY_FORM);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!addForm.name.trim()) return;
    const parsedDays = addForm.plannedDays.trim()
      ? Number.parseInt(addForm.plannedDays, 10)
      : undefined;
    const item: MedicationItem = {
      id: createId("med"),
      name: addForm.name.trim(),
      dose: addForm.dose.trim(),
      route: addForm.route.trim(),
      frequency: addForm.frequency.trim(),
      category: addForm.category,
      startDate: addForm.startDate,
      plannedDays: parsedDays && parsedDays > 0 ? parsedDays : undefined,
      isActive: true,
      note: addForm.note.trim() || undefined,
    };
    onUpdate({
      ...patient,
      medications: [item, ...patient.medications],
    });
    setAddForm({ ...EMPTY_FORM, startDate: todayISO() });
    setAdding(false);
  }

  function startEdit(m: MedicationItem) {
    setEditingId(m.id);
    setEditForm({
      name: m.name,
      dose: m.dose,
      route: m.route,
      frequency: m.frequency,
      category: m.category,
      startDate: m.startDate,
      plannedDays: m.plannedDays ? String(m.plannedDays) : "",
      note: m.note || "",
    });
  }

  function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingId || !editForm.name.trim()) return;
    const parsedDays = editForm.plannedDays.trim()
      ? Number.parseInt(editForm.plannedDays, 10)
      : undefined;

    onUpdate({
      ...patient,
      medications: patient.medications.map((m) =>
        m.id === editingId
          ? {
              ...m,
              name: editForm.name.trim(),
              dose: editForm.dose.trim(),
              route: editForm.route.trim(),
              frequency: editForm.frequency.trim(),
              category: editForm.category,
              startDate: editForm.startDate,
              plannedDays: parsedDays && parsedDays > 0 ? parsedDays : undefined,
              note: editForm.note.trim() || undefined,
            }
          : m
      ),
    });
    setEditingId(null);
  }

  function toggleActive(id: string) {
    onUpdate({
      ...patient,
      medications: patient.medications.map((m) =>
        m.id === id ? { ...m, isActive: !m.isActive } : m
      ),
    });
  }

  function removeMed(id: string) {
    onUpdate({
      ...patient,
      medications: patient.medications.filter((m) => m.id !== id),
    });
  }

  function applyPreset(
    preset: MedPreset,
    form: MedFormState,
    setForm: (next: MedFormState) => void
  ) {
    setForm({
      ...form,
      name: preset.name,
      category: preset.category,
      dose: preset.dose,
      route: preset.route,
      frequency: preset.frequency,
      plannedDays: preset.plannedDays ? String(preset.plannedDays) : "",
      note: preset.note || form.note,
    });
  }

  function renderFormFields(
    form: MedFormState,
    setForm: (next: MedFormState) => void
  ) {
    const matchedPresets = searchMedPresets(form.name);
    const doseChips = DOSE_SUGGESTIONS[form.category] || DOSE_SUGGESTIONS.other;

    return (
      <>
        {/* Quick Drug Preset Suggestions */}
        <div className="space-y-1.5">
          <label className="block font-black">
            ชื่อยา *{" "}
            <span className="font-normal" style={{ color: "var(--nb-muted)" }}>
              (พิมพ์ชื่อย่อเช่น tazo, mero, ctx, lasix แล้วจิ้มเลือกได้เลย)
            </span>
          </label>
          <input
            className="nb-input font-bold"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="เช่น Tazocin, Meropenem, Ceftriaxone, Lasix"
            required
          />
          {matchedPresets.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {matchedPresets.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => applyPreset(p, form, setForm)}
                  className="px-2 py-1 text-[11px] font-bold cursor-pointer transition-opacity hover:opacity-85"
                  style={{
                    background: "var(--nb-bg)",
                    border: "1.5px solid var(--nb-border)",
                  }}
                >
                  {p.name}{" "}
                  <span className="font-mono opacity-75">
                    {p.dose} {p.route} {p.frequency}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block font-black mb-1">หมวดหมู่</label>
            <select
              className="nb-input font-bold"
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value as MedCategory })
              }
            >
              <option value="antibiotic">Antibiotic (ATB)</option>
              <option value="vasopressor">Vasopressor / Inotrope</option>
              <option value="steroid">Steroid</option>
              <option value="anticoagulant">Anticoagulant</option>
              <option value="diuretic">Diuretic</option>
              <option value="insulin">Insulin</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block font-black">ขนาดยา (Dose)</label>
            <input
              className="nb-input font-mono font-bold"
              value={form.dose}
              onChange={(e) => setForm({ ...form, dose: e.target.value })}
              placeholder="เช่น 1 g, 4.5 g, 40 mg"
            />
            <div className="flex flex-wrap gap-1">
              {doseChips.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setForm({ ...form, dose: d })}
                  className={`px-1.5 py-0.5 text-[11px] font-mono font-bold cursor-pointer ${
                    form.dose === d ? "ink-on-color" : ""
                  }`}
                  style={{
                    background:
                      form.dose === d ? "var(--nb-yellow)" : "var(--nb-bg)",
                    border: "1.5px solid var(--nb-border)",
                  }}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <label className="block font-black">Route</label>
            <input
              className="nb-input font-mono font-bold"
              value={form.route}
              onChange={(e) => setForm({ ...form, route: e.target.value })}
              placeholder="IV / PO / SC"
            />
            <div className="flex flex-wrap gap-1">
              {ROUTE_SUGGESTIONS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setForm({ ...form, route: r })}
                  className={`px-1.5 py-0.5 text-[11px] font-mono font-bold cursor-pointer ${
                    form.route === r ? "ink-on-color" : ""
                  }`}
                  style={{
                    background:
                      form.route === r ? "var(--nb-yellow)" : "var(--nb-bg)",
                    border: "1.5px solid var(--nb-border)",
                  }}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="block font-black">Frequency</label>
            <input
              className="nb-input font-mono font-bold"
              value={form.frequency}
              onChange={(e) => setForm({ ...form, frequency: e.target.value })}
              placeholder="q8h / OD / q12h"
            />
            <div className="flex flex-wrap gap-1">
              {FREQ_SUGGESTIONS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setForm({ ...form, frequency: f })}
                  className={`px-1.5 py-0.5 text-[11px] font-mono font-bold cursor-pointer ${
                    form.frequency === f ? "ink-on-color" : ""
                  }`}
                  style={{
                    background:
                      form.frequency === f ? "var(--nb-yellow)" : "var(--nb-bg)",
                    border: "1.5px solid var(--nb-border)",
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block font-black mb-1">วันเริ่มยา</label>
            <input
              type="date"
              className="nb-input font-mono"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="block font-black">Plan กี่วัน (ใส่ว่างได้)</label>
            <input
              type="number"
              min={1}
              className="nb-input font-mono font-bold"
              value={form.plannedDays}
              onChange={(e) =>
                setForm({ ...form, plannedDays: e.target.value })
              }
              placeholder="7"
            />
            <div className="flex flex-wrap gap-1">
              {PLAN_DAY_SUGGESTIONS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setForm({ ...form, plannedDays: d })}
                  className={`px-2 py-0.5 text-[11px] font-mono font-bold cursor-pointer ${
                    form.plannedDays === d ? "ink-on-color" : ""
                  }`}
                  style={{
                    background:
                      form.plannedDays === d
                        ? "var(--nb-yellow)"
                        : "var(--nb-bg)",
                    border: "1.5px solid var(--nb-border)",
                  }}
                >
                  {d} วัน
                </button>
              ))}
              <button
                type="button"
                onClick={() => setForm({ ...form, plannedDays: "" })}
                className="px-2 py-0.5 text-[11px] font-bold cursor-pointer"
                style={{
                  background: "var(--nb-bg)",
                  border: "1.5px solid var(--nb-border)",
                }}
              >
                ไม่กำหนด
              </button>
            </div>
          </div>
        </div>

        <div>
          <label className="block font-black mb-1">Plan / Note เพิ่มเติม</label>
          <input
            className="nb-input"
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            placeholder="เช่น ปรับตาม CrCl, พิจารณา step-down PO วันที่ 5"
          />
          <p className="text-[11px] mt-1" style={{ color: "var(--nb-muted)" }}>
            * ค่าเริ่มต้นเป็นขนาดยาทั่วไป อย่าลืมปรับตาม CrCl / น้ำหนักผู้ป่วยทุกครั้ง
          </p>
        </div>
      </>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-black text-sm uppercase">
            Medications &amp; ATB Day Tracker ({patient.medications.length})
          </h3>
          <p className="text-xs" style={{ color: "var(--nb-muted)" }}>
            นับวันยาฆ่าเชื้อ (D.../...) อัตโนมัติจากวันเริ่มยา กด &quot;แก้ไข&quot; เพื่อปรับขนาดยา วันเริ่ม หรือ Plan กี่วันได้ตลอด
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="nb-btn px-3 py-2 text-xs font-black inline-flex items-center gap-1 ink-on-color whitespace-nowrap shrink-0"
          style={{ background: "var(--nb-yellow)" }}
        >
          <Plus className="w-3.5 h-3.5" /> เพิ่มยา / ATB
        </button>
      </div>

      {adding && (
        <form onSubmit={handleAdd} className="nb-box p-4 space-y-3 text-xs">
          <div className="font-black uppercase">+ เพิ่มรายการยาใหม่</div>
          {renderFormFields(addForm, setAddForm)}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="nb-btn px-3 py-1.5 font-bold"
              style={{ background: "var(--nb-surface)" }}
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="nb-btn px-4 py-1.5 font-black ink-on-color"
              style={{ background: "var(--nb-team-b)" }}
            >
              บันทึกยา
            </button>
          </div>
        </form>
      )}

      {patient.medications.length === 0 ? (
        <div
          className="nb-box-sm p-5 text-xs text-center font-semibold"
          style={{ color: "var(--nb-muted)" }}
        >
          ยังไม่มีรายการยาสำคัญ — กด &quot;+ เพิ่มยา / ATB&quot;
        </div>
      ) : (
        <div className="space-y-2.5 text-xs">
          {patient.medications.map((m) => {
            if (editingId === m.id) {
              return (
                <form
                  key={m.id}
                  onSubmit={handleSaveEdit}
                  className="nb-box p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black uppercase">
                      แก้ไขยา &amp; Plan — {m.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="nb-btn p-1"
                      style={{ background: "var(--nb-surface)" }}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {renderFormFields(editForm, setEditForm)}
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="nb-btn px-3 py-1.5 font-bold"
                      style={{ background: "var(--nb-surface)" }}
                    >
                      ยกเลิก
                    </button>
                    <button
                      type="submit"
                      className="nb-btn px-4 py-1.5 font-black inline-flex items-center gap-1 ink-on-color"
                      style={{ background: "var(--nb-green)" }}
                    >
                      <Check className="w-3.5 h-3.5" /> บันทึกการแก้ไข
                    </button>
                  </div>
                </form>
              );
            }

            const dayInfo = calculateMedDay(m.startDate, m.plannedDays);
            const isCriticalCat =
              m.category === "antibiotic" || m.category === "vasopressor";

            return (
              <div
                key={m.id}
                className={`nb-box-sm p-3 flex flex-wrap items-center justify-between gap-2 ${
                  !m.isActive ? "opacity-55" : ""
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="font-mono font-black px-2 py-0.5 ink-on-color"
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
                    <span
                      className={`font-black text-sm ${
                        !m.isActive ? "line-through" : ""
                      }`}
                    >
                      {m.name} {m.dose} {m.route} {m.frequency}
                    </span>
                  </div>
                  <div className="text-xs" style={{ color: "var(--nb-muted)" }}>
                    เริ่ม: <span className="font-mono">{m.startDate}</span>
                    {m.plannedDays ? ` · Plan ${m.plannedDays} วัน` : ""}
                    {m.note ? ` · ${m.note}` : ""}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className="font-mono font-black px-2.5 py-1 tabular"
                    style={{
                      background:
                        dayInfo.isComplete || dayInfo.isNearEnd
                          ? "var(--nb-red)"
                          : isCriticalCat
                            ? "var(--nb-yellow)"
                            : "var(--nb-surface)",
                      color:
                        !isCriticalCat &&
                        !dayInfo.isComplete &&
                        !dayInfo.isNearEnd
                          ? "var(--nb-ink)"
                          : "#111",
                      border: "2px solid var(--nb-border)",
                    }}
                  >
                    {dayInfo.label}
                    {dayInfo.isNearEnd ? " (ครบวันนี้)" : ""}
                    {dayInfo.isComplete ? " (เกินแผน)" : ""}
                  </span>

                  <button
                    type="button"
                    onClick={() => startEdit(m)}
                    className="nb-btn px-2 py-1 font-bold inline-flex items-center gap-1"
                    style={{ background: "var(--nb-surface)" }}
                    title="แก้ไขยา / Plan วัน"
                  >
                    <Pencil className="w-3 h-3" /> แก้ไข
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleActive(m.id)}
                    className="nb-btn px-2 py-1 font-bold"
                    style={{ background: "var(--nb-surface)" }}
                  >
                    {m.isActive ? "Off ยา" : "เปิดใช้"}
                  </button>

                  <button
                    type="button"
                    onClick={() => removeMed(m.id)}
                    className="nb-btn p-1"
                    style={{ background: "var(--nb-surface)" }}
                    title="ลบยานี้"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
