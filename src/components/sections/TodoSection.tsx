"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { PatientCase, TodoCategory, TodoItem } from "@/types/clinical";
import { createId, TODO_CATEGORY_LABELS } from "@/lib/clinical-utils";

interface TodoSectionProps {
  patient: PatientCase;
  nickname: string;
  onUpdate: (updated: PatientCase) => void;
}

export function TodoSection({
  patient,
  nickname,
  onUpdate,
}: TodoSectionProps) {
  const [text, setText] = useState("");
  const [category, setCategory] = useState<TodoCategory>("lab");
  const [dueTime, setDueTime] = useState("");
  const [urgent, setUrgent] = useState(false);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    const item: TodoItem = {
      id: createId("todo"),
      text: text.trim(),
      category,
      dueTime: dueTime.trim() || undefined,
      assignee: nickname,
      completed: false,
      urgent,
    };
    onUpdate({
      ...patient,
      todos: [item, ...patient.todos],
    });
    setText("");
    setDueTime("");
    setUrgent(false);
  }

  function toggleTodo(id: string) {
    onUpdate({
      ...patient,
      todos: patient.todos.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      ),
    });
  }

  function removeTodo(id: string) {
    onUpdate({
      ...patient,
      todos: patient.todos.filter((t) => t.id !== id),
    });
  }

  const pending = patient.todos.filter((t) => !t.completed).length;

  return (
    <div className="space-y-3">
      <h3 className="font-black text-sm uppercase">
        Pending / To-do Checklist (ค้าง {pending} งาน)
      </h3>

      {/* Quick Add Bar */}
      <form onSubmit={handleAdd} className="nb-box p-3 flex flex-wrap gap-2 text-xs items-center">
        <input
          className="nb-input flex-1 min-w-[200px] font-medium"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="เพิ่มงานค้าง เช่น F/U K+ 18:00, Consult Cardio, เตรียมใบ D/C..."
        />
        <select
          className="nb-input w-auto font-bold"
          value={category}
          onChange={(e) => setCategory(e.target.value as TodoCategory)}
        >
          <option value="lab">LAB</option>
          <option value="imaging">IMAGING</option>
          <option value="consult">CONSULT</option>
          <option value="order">ORDER</option>
          <option value="procedure">PROC</option>
          <option value="dc">D/C</option>
          <option value="other">OTHER</option>
        </select>
        <input
          className="nb-input w-24 font-mono"
          value={dueTime}
          onChange={(e) => setDueTime(e.target.value)}
          placeholder="เวลา (18:00)"
        />
        <label className="inline-flex items-center gap-1.5 font-black cursor-pointer px-1">
          <input
            type="checkbox"
            checked={urgent}
            onChange={(e) => setUrgent(e.target.checked)}
            className="w-4 h-4 accent-black"
          />
          ด่วน
        </label>
        <button
          type="submit"
          className="nb-btn px-3 py-1.5 font-black inline-flex items-center gap-1 ink-on-color"
          style={{ background: "var(--nb-yellow)" }}
        >
          <Plus className="w-3.5 h-3.5" /> เพิ่ม
        </button>
      </form>

      {/* Todo Items */}
      {patient.todos.length === 0 ? (
        <div className="nb-box-sm p-5 text-xs text-center font-semibold" style={{ color: "var(--nb-muted)" }}>
          ไม่มีงานค้างสำหรับเตียงนี้
        </div>
      ) : (
        <div className="space-y-2 text-xs">
          {patient.todos.map((t) => (
            <div
              key={t.id}
              className="nb-box-sm p-3 flex flex-wrap items-center justify-between gap-2"
            >
              <label className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0">
                <input
                  type="checkbox"
                  checked={t.completed}
                  onChange={() => toggleTodo(t.id)}
                  className="w-4 h-4 accent-black shrink-0"
                />
                <span
                  className={
                    t.completed
                      ? "line-through opacity-55"
                      : "font-bold"
                  }
                >
                  {t.text}
                </span>
              </label>

              <div className="flex items-center gap-1.5">
                {t.dueTime && (
                  <span className="font-mono font-bold px-1.5 py-0.5 border border-current">
                    {t.dueTime}
                  </span>
                )}
                {t.urgent && !t.completed && (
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
                  className="font-mono font-black px-2 py-0.5 ink-on-color"
                  style={{
                    background: "var(--nb-yellow)",
                    border: "1.5px solid #111",
                  }}
                >
                  {TODO_CATEGORY_LABELS[t.category]}
                </span>
                <button
                  type="button"
                  onClick={() => removeTodo(t.id)}
                  className="nb-btn p-1"
                  style={{ background: "var(--nb-surface)" }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
