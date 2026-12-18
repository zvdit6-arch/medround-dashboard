"use client";

import { useState } from "react";
import { CheckSquare, ExternalLink, X } from "lucide-react";
import { PatientCase, TeamConfig, TodoItem } from "@/types/clinical";
import { getTeamConfig, TODO_CATEGORY_LABELS } from "@/lib/clinical-utils";

interface WardTodosModalProps {
  activeCases: PatientCase[];
  teams: TeamConfig[];
  nickname: string;
  initialTeam: string;
  onToggleTodo: (patient: PatientCase, todoId: string) => void;
  onOpenCase: (patientId: string) => void;
  onClose: () => void;
}

interface FlattenedTodo {
  patient: PatientCase;
  todo: TodoItem;
}

export function WardTodosModal({
  activeCases,
  teams,
  nickname,
  initialTeam,
  onToggleTodo,
  onOpenCase,
  onClose,
}: WardTodosModalProps) {
  const [teamFilter, setTeamFilter] = useState<string>(initialTeam);
  const [onlyUrgent, setOnlyUrgent] = useState(false);
  const [onlyMine, setOnlyMine] = useState(false);
  const [showCompleted, setShowCompleted] = useState(false);

  const allItems: FlattenedTodo[] = [];
  for (const pt of activeCases) {
    if (teamFilter !== "ALL" && pt.team !== teamFilter) continue;
    if (onlyMine && pt.ownerName !== nickname) continue;
    for (const todo of pt.todos) {
      if (!showCompleted && todo.completed) continue;
      if (onlyUrgent && !todo.urgent) continue;
      allItems.push({ patient: pt, todo });
    }
  }

  allItems.sort((a, b) => {
    if (a.todo.completed !== b.todo.completed) return a.todo.completed ? 1 : -1;
    if (a.todo.urgent !== b.todo.urgent) return a.todo.urgent ? -1 : 1;
    if (a.todo.dueTime && b.todo.dueTime) {
      return a.todo.dueTime.localeCompare(b.todo.dueTime);
    }
    if (a.todo.dueTime) return -1;
    if (b.todo.dueTime) return 1;
    return a.patient.bedNumber.localeCompare(b.patient.bedNumber, undefined, {
      numeric: true,
    });
  });

  const pendingTotal = activeCases.reduce(
    (sum, pt) => sum + pt.todos.filter((t) => !t.completed).length,
    0
  );

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
      <div className="nb-box max-w-2xl w-full my-8 overflow-hidden">
        <div
          className="px-4 py-3 flex items-center justify-between ink-on-color"
          style={{
            background: "var(--nb-yellow)",
            borderBottom: "2px solid var(--nb-border)",
          }}
        >
          <div className="flex items-center gap-2">
            <CheckSquare className="w-4 h-4" />
            <h2 className="font-black text-sm uppercase">
              งานค้างรวมทั้งวอร์ด (ค้าง {pendingTotal} งาน)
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
          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 font-black">
              <button
                type="button"
                onClick={() => setTeamFilter("ALL")}
                className={`nb-btn px-2.5 py-1 ${
                  teamFilter === "ALL" ? "ink-on-color" : ""
                }`}
                style={{
                  background:
                    teamFilter === "ALL"
                      ? "var(--nb-yellow)"
                      : "var(--nb-surface)",
                }}
              >
                ทุกสาย
              </button>
              {teams.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() =>
                    setTeamFilter(teamFilter === t.id ? "ALL" : t.id)
                  }
                  className={`nb-btn px-2.5 py-1 ${
                    teamFilter === t.id ? "ink-on-color" : ""
                  }`}
                  style={{
                    background:
                      teamFilter === t.id ? t.color : "var(--nb-surface)",
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 font-bold">
              <button
                type="button"
                onClick={() => setOnlyUrgent((v) => !v)}
                className={`nb-btn px-2 py-1 ${onlyUrgent ? "ink-on-color" : ""}`}
                style={{
                  background: onlyUrgent ? "var(--nb-red)" : "var(--nb-surface)",
                }}
              >
                ด่วนเท่านั้น
              </button>
              <button
                type="button"
                onClick={() => setOnlyMine((v) => !v)}
                className={`nb-btn px-2 py-1 ${onlyMine ? "ink-on-color" : ""}`}
                style={{
                  background: onlyMine ? "var(--nb-yellow)" : "var(--nb-surface)",
                }}
              >
                เคสของฉัน
              </button>
              <button
                type="button"
                onClick={() => setShowCompleted((v) => !v)}
                className="nb-btn px-2 py-1"
                style={{ background: "var(--nb-surface)" }}
              >
                {showCompleted ? "ซ่อนที่เสร็จแล้ว" : "ดูที่เสร็จแล้ว"}
              </button>
            </div>
          </div>

          {/* Task List */}
          {allItems.length === 0 ? (
            <div
              className="p-6 text-center font-bold"
              style={{
                border: "2px dashed var(--nb-border)",
                color: "var(--nb-muted)",
              }}
            >
              ✓ ไม่มีงานค้างในตัวกรองนี้
            </div>
          ) : (
            <div className="space-y-2 max-h-[60vh] overflow-y-auto">
              {allItems.map(({ patient, todo }) => {
                const tm = getTeamConfig(teams, patient.team);
                return (
                  <div
                    key={`${patient.id}-${todo.id}`}
                    className="nb-box-sm p-3 flex flex-wrap items-center justify-between gap-2"
                  >
                    <label className="flex items-start gap-2.5 cursor-pointer flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={todo.completed}
                        onChange={() => onToggleTodo(patient, todo.id)}
                        className="w-4 h-4 mt-0.5 accent-black shrink-0"
                      />
                      <div className="space-y-1 min-w-0">
                        <div
                          className={
                            todo.completed
                              ? "line-through opacity-55"
                              : "font-bold text-sm"
                          }
                        >
                          {todo.text}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span className="font-mono font-black">
                            BED {patient.bedNumber}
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
                          <span style={{ color: "var(--nb-muted)" }}>
                            {patient.alias} · {patient.ownerName}
                          </span>
                        </div>
                      </div>
                    </label>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {todo.dueTime && (
                        <span className="font-mono font-black px-1.5 py-0.5 border border-current">
                          {todo.dueTime}
                        </span>
                      )}
                      {todo.urgent && !todo.completed && (
                        <span
                          className="font-mono font-black px-1.5 py-0.5 ink-on-color"
                          style={{
                            background: "var(--nb-red)",
                            border: "1.5px solid #111",
                          }}
                        >
                          URGENT
                        </span>
                      )}
                      <span
                        className="font-mono font-black px-1.5 py-0.5 ink-on-color"
                        style={{
                          background: "var(--nb-yellow)",
                          border: "1.5px solid #111",
                        }}
                      >
                        {TODO_CATEGORY_LABELS[todo.category]}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onOpenCase(patient.id);
                          onClose();
                        }}
                        className="nb-btn p-1.5"
                        style={{ background: "var(--nb-surface)" }}
                        title="เปิดเคสนี้"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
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
