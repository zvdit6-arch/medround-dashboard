"use client";

import { useState } from "react";
import { Archive, ExternalLink, RotateCcw, Search, Trash2, X } from "lucide-react";
import { PatientCase, TeamConfig } from "@/types/clinical";
import { calculateAdmitDay, getTeamConfig } from "@/lib/clinical-utils";

interface ArchivedModalProps {
  archivedCases: PatientCase[];
  teams: TeamConfig[];
  onInspect: (id: string) => void;
  onRestore: (id: string) => void;
  onMoveToTrash: (id: string) => void;
  onClose: () => void;
}

export function ArchivedModal({
  archivedCases,
  teams,
  onInspect,
  onRestore,
  onMoveToTrash,
  onClose,
}: ArchivedModalProps) {
  const [query, setQuery] = useState("");

  const filtered = archivedCases.filter((c) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return `${c.bedNumber} ${c.alias} ${c.hn || ""} ${c.diagnosis} ${c.ownerName}`
      .toLowerCase()
      .includes(q);
  });

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
      <div className="nb-box max-w-xl w-full my-8 overflow-hidden">
        <div
          className="px-4 py-3 flex items-center justify-between ink-on-color"
          style={{
            background: "var(--nb-amber)",
            borderBottom: "2px solid var(--nb-border)",
          }}
        >
          <div className="flex items-center gap-2">
            <Archive className="w-4 h-4" />
            <h2 className="font-black text-sm uppercase">
              เคสที่ D/C แล้ว ({archivedCases.length})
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
          <p style={{ color: "var(--nb-muted)" }}>
            เคสที่จำหน่าย (D/C) จะถูกแยกเก็บไว้ที่นี่เพื่อไม่ให้รกหน้าไส้ราวด์ สามารถค้นหา เปิดดูประวัติย้อนหลัง หรือกู้คืนกลับเข้าวอร์ดได้ทุกเมื่อ
          </p>

          {archivedCases.length > 0 && (
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-60" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ค้นหาเคส D/C ด้วยเตียง, ชื่อ, HN, Dx..."
                className="nb-input pl-8 font-medium"
              />
            </div>
          )}

          {filtered.length === 0 ? (
            <div
              className="p-6 text-center font-bold"
              style={{
                border: "2px dashed var(--nb-border)",
                color: "var(--nb-muted)",
              }}
            >
              {archivedCases.length === 0
                ? "ยังไม่มีเคสที่ D/C"
                : "ไม่พบเคสที่ตรงกับคำค้นหา"}
            </div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {filtered.map((c) => {
                const tm = getTeamConfig(teams, c.team);
                return (
                  <div
                    key={c.id}
                    className="nb-box-sm p-3 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="space-y-0.5 min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono font-black">
                          BED {c.bedNumber}
                        </span>
                        <span
                          className="px-1.5 font-black ink-on-color"
                          style={{
                            background: tm.color,
                            border: "1.5px solid #111",
                          }}
                        >
                          {tm.label}
                        </span>
                        <span className="font-bold">
                          {c.alias} ({c.age}
                          {c.sex})
                        </span>
                        <span className="font-mono opacity-75">
                          {calculateAdmitDay(c.admitDate)}
                        </span>
                        {c.hn && (
                          <span className="font-mono opacity-75">
                            HN {c.hn}
                          </span>
                        )}
                      </div>
                      <div className="font-semibold truncate">
                        {c.diagnosis}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onInspect(c.id);
                          onClose();
                        }}
                        className="nb-btn px-2 py-1.5 font-bold inline-flex items-center gap-1"
                        style={{ background: "var(--nb-surface)" }}
                        title="เปิดดูประวัติ/ไส้ราวด์ย้อนหลัง"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> ดู
                      </button>
                      <button
                        type="button"
                        onClick={() => onRestore(c.id)}
                        className="nb-btn px-2.5 py-1.5 font-black inline-flex items-center gap-1 ink-on-color"
                        style={{ background: "var(--nb-green)" }}
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> กู้คืน
                      </button>
                      <button
                        type="button"
                        onClick={() => onMoveToTrash(c.id)}
                        className="nb-btn p-1.5"
                        style={{ background: "var(--nb-surface)" }}
                        title="ย้ายลงถังขยะ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={onClose}
              className="nb-btn px-4 py-1.5 font-black ink-on-color"
              style={{ background: "var(--nb-yellow)" }}
            >
              ปิด
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
