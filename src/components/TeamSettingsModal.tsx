"use client";

import { useState } from "react";
import { Palette, Plus, Trash2, X } from "lucide-react";
import { PatientCase, TeamConfig } from "@/types/clinical";
import { TEAM_COLOR_SWATCHES } from "@/lib/clinical-utils";

interface TeamSettingsModalProps {
  teams: TeamConfig[];
  cases: PatientCase[];
  onSaveTeams: (nextTeams: TeamConfig[], deletedTeamId?: string) => void;
  onClose: () => void;
}

export function TeamSettingsModal({
  teams,
  cases,
  onSaveTeams,
  onClose,
}: TeamSettingsModalProps) {
  const [draft, setDraft] = useState<TeamConfig[]>(teams);
  const [newId, setNewId] = useState("");
  const [newColor, setNewColor] = useState("#FB923C");
  const [error, setError] = useState("");

  function countCasesInTeam(teamId: string) {
    return cases.filter((c) => !c.isArchived && c.team === teamId).length;
  }

  function updateTeamColor(id: string, color: string) {
    const next = draft.map((t) => (t.id === id ? { ...t, color } : t));
    setDraft(next);
    onSaveTeams(next);
  }

  function updateTeamLabel(id: string, label: string) {
    const next = draft.map((t) => (t.id === id ? { ...t, label } : t));
    setDraft(next);
    onSaveTeams(next);
  }

  function handleAddTeam(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const cleaned = newId.trim().toUpperCase();
    if (!cleaned) {
      setError("กรุณาใส่ชื่อรหัสสาย เช่น D, E หรือ 1");
      return;
    }
    if (draft.some((t) => t.id.toUpperCase() === cleaned)) {
      setError(`มีสาย "${cleaned}" อยู่แล้ว`);
      return;
    }
    const next: TeamConfig[] = [
      ...draft,
      { id: cleaned, label: `สาย ${cleaned}`, color: newColor },
    ];
    setDraft(next);
    onSaveTeams(next);
    setNewId("");
  }

  function handleDeleteTeam(id: string) {
    if (draft.length <= 1) {
      setError("ต้องเหลืออย่างน้อย 1 สายในวอร์ด");
      return;
    }
    const next = draft.filter((t) => t.id !== id);
    setDraft(next);
    onSaveTeams(next, id);
  }

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
      <div className="nb-box max-w-xl w-full my-8 overflow-hidden">
        <div
          className="px-4 py-3 flex items-center justify-between ink-on-color"
          style={{
            background: "var(--nb-yellow)",
            borderBottom: "2px solid var(--nb-border)",
          }}
        >
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4" />
            <h2 className="font-black text-sm uppercase">
              จัดการสาย &amp; สีประจำสาย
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

        <div className="p-4 space-y-4 text-xs">
          <p style={{ color: "var(--nb-muted)" }}>
            ปรับสีประจำสาย, ลบสายที่ไม่ได้ใช้ (เช่น เหลือแค่สาย A กับ B) หรือเพิ่มสายใหม่ได้ตามวอร์ดของคุณ — หากลบสายที่มีเคสอยู่ เคสจะถูกย้ายไปสายแรกโดยอัตโนมัติ
          </p>

          {/* Existing Teams */}
          <div className="space-y-2.5">
            {draft.map((t) => {
              const count = countCasesInTeam(t.id);
              return (
                <div key={t.id} className="nb-box-sm p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span
                        className="w-6 h-6 shrink-0 inline-block"
                        style={{
                          background: t.color,
                          border: "2px solid #111",
                        }}
                      />
                      <input
                        className="nb-input py-1 font-black max-w-[140px]"
                        value={t.label}
                        onChange={(e) => updateTeamLabel(t.id, e.target.value)}
                      />
                      <span
                        className="font-mono font-bold"
                        style={{ color: "var(--nb-muted)" }}
                      >
                        ({count} เคส)
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <label
                        className="inline-flex items-center gap-1 cursor-pointer font-bold px-2 py-1"
                        style={{
                          border: "1.5px solid var(--nb-border)",
                          background: "var(--nb-bg)",
                        }}
                        title="เลือกสีเอง"
                      >
                        <span>สีเอง</span>
                        <input
                          type="color"
                          value={t.color}
                          onChange={(e) => updateTeamColor(t.id, e.target.value)}
                          className="w-5 h-5 cursor-pointer border-0 bg-transparent p-0"
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() => handleDeleteTeam(t.id)}
                        disabled={draft.length <= 1}
                        className="nb-btn px-2 py-1 inline-flex items-center gap-1 font-bold disabled:opacity-40"
                        style={{ background: "var(--nb-surface)" }}
                        title="ลบสายนี้"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> ลบ
                      </button>
                    </div>
                  </div>

                  {/* Quick Color Swatches */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {TEAM_COLOR_SWATCHES.map((sw) => {
                      const isSelected =
                        t.color.toLowerCase() === sw.hex.toLowerCase();
                      return (
                        <button
                          key={sw.hex}
                          type="button"
                          onClick={() => updateTeamColor(t.id, sw.hex)}
                          title={sw.name}
                          className="w-6 h-6 cursor-pointer transition-transform hover:scale-110"
                          style={{
                            background: sw.hex,
                            border: isSelected
                              ? "3px solid #111"
                              : "1.5px solid #111",
                            boxShadow: isSelected ? "2px 2px 0 #111" : "none",
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add New Team */}
          <form
            onSubmit={handleAddTeam}
            className="p-3 space-y-2"
            style={{
              background: "var(--nb-bg)",
              border: "2px dashed var(--nb-border)",
            }}
          >
            <div className="font-black uppercase">+ เพิ่มสายใหม่</div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                className="nb-input flex-1 min-w-[140px] font-bold uppercase"
                value={newId}
                onChange={(e) => setNewId(e.target.value)}
                placeholder="รหัสสาย เช่น D, E, 1"
                maxLength={6}
              />
              <input
                type="color"
                value={newColor}
                onChange={(e) => setNewColor(e.target.value)}
                className="w-9 h-9 cursor-pointer"
                style={{ border: "2px solid var(--nb-border)" }}
                title="เลือกสีประจำสาย"
              />
              <button
                type="submit"
                className="nb-btn px-3.5 py-2 font-black inline-flex items-center gap-1 ink-on-color"
                style={{ background: "var(--nb-team-b)" }}
              >
                <Plus className="w-3.5 h-3.5" /> เพิ่มสาย
              </button>
            </div>
            {error && (
              <div
                className="p-2 font-bold ink-on-color"
                style={{
                  background: "var(--nb-red)",
                  border: "1.5px solid #111",
                }}
              >
                {error}
              </div>
            )}
          </form>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="nb-btn px-5 py-2 font-black ink-on-color"
              style={{ background: "var(--nb-yellow)" }}
            >
              เสร็จสิ้น
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
