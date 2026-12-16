"use client";

import { useState } from "react";
import { RotateCcw, Trash2, X } from "lucide-react";
import { PatientCase, TeamConfig } from "@/types/clinical";
import { getTeamConfig } from "@/lib/clinical-utils";

interface TrashModalProps {
  trashedCases: PatientCase[];
  teams: TeamConfig[];
  onRestore: (id: string) => void;
  onPermanentDelete: (id: string) => void;
  onEmptyTrash: () => void;
  onClose: () => void;
}

export function TrashModal({
  trashedCases,
  teams,
  onRestore,
  onPermanentDelete,
  onEmptyTrash,
  onClose,
}: TrashModalProps) {
  const [confirmEmpty, setConfirmEmpty] = useState(false);

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
      <div className="nb-box max-w-xl w-full my-8 overflow-hidden">
        <div
          className="px-4 py-3 flex items-center justify-between ink-on-color"
          style={{
            background: "var(--nb-red)",
            borderBottom: "2px solid var(--nb-border)",
          }}
        >
          <div className="flex items-center gap-2">
            <Trash2 className="w-4 h-4" />
            <h2 className="font-black text-sm uppercase">
              ถังขยะ — เคสที่ลบ ({trashedCases.length})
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
            เคสที่กดลบจะถูกย้ายมาเก็บไว้ที่นี่ก่อน เผื่อเผลอลบสามารถกด{" "}
            <strong>กู้คืน</strong> กลับเข้าวอร์ดได้ทันที (ข้อมูลประวัติ ยา Lab และ To-do อยู่ครบ)
          </p>

          {trashedCases.length === 0 ? (
            <div
              className="p-6 text-center font-bold"
              style={{
                border: "2px dashed var(--nb-border)",
                color: "var(--nb-muted)",
              }}
            >
              ถังขยะว่างเปล่า
            </div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {trashedCases.map((c) => {
                const tm = getTeamConfig(teams, c.team);
                const deletedTime = c.deletedAt
                  ? new Date(c.deletedAt).toLocaleString("th-TH", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "";

                return (
                  <div
                    key={c.id}
                    className="nb-box-sm p-3 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="space-y-0.5 min-w-0">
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
                        {c.hn && (
                          <span className="font-mono opacity-75">
                            HN {c.hn}
                          </span>
                        )}
                      </div>
                      <div className="font-semibold truncate max-w-[300px]">
                        {c.diagnosis}
                      </div>
                      {deletedTime && (
                        <div
                          className="text-[11px]"
                          style={{ color: "var(--nb-muted)" }}
                        >
                          ลบเมื่อ {deletedTime}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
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
                        onClick={() => onPermanentDelete(c.id)}
                        className="nb-btn px-2.5 py-1.5 font-bold"
                        style={{ background: "var(--nb-surface)" }}
                        title="ลบถาวรออกจากฐานข้อมูล"
                      >
                        ลบถาวร
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-2">
            {trashedCases.length > 0 ? (
              confirmEmpty ? (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmEmpty(false);
                    onEmptyTrash();
                  }}
                  className="nb-btn px-3 py-1.5 font-black ink-on-color"
                  style={{ background: "var(--nb-red)" }}
                >
                  ยืนยันล้างถังขยะถาวร?
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmEmpty(true)}
                  className="nb-btn px-3 py-1.5 font-bold"
                  style={{ background: "var(--nb-surface)" }}
                >
                  ล้างถังขยะทั้งหมด
                </button>
              )
            ) : (
              <div />
            )}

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
