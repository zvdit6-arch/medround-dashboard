"use client";

import { Palette, Printer } from "lucide-react";
import { PatientCase, TeamConfig } from "@/types/clinical";
import {
  ACUITY_META,
  calculateAdmitDay,
  calculateMedDay,
  getTeamConfig,
} from "@/lib/clinical-utils";

interface WardTableViewProps {
  cases: PatientCase[];
  teams: TeamConfig[];
  teamFilter: string;
  onChangeTeamFilter: (t: string) => void;
  onSelectCase: (id: string) => void;
  onPrintTable: () => void;
  onOpenTeamSettings: () => void;
}

export function WardTableView({
  cases,
  teams,
  teamFilter,
  onChangeTeamFilter,
  onSelectCase,
  onPrintTable,
  onOpenTeamSettings,
}: WardTableViewProps) {
  const activeCases = cases.filter(
    (c) => !c.isArchived && (teamFilter === "ALL" || c.team === teamFilter)
  );

  return (
    <main className="no-print flex-1 p-4 sm:p-5 space-y-4 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-black text-sm uppercase">
            ตารางแดชบอร์ดรวมทั้งวอร์ด ({activeCases.length} เคส)
          </h2>
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-black">
            <button
              type="button"
              onClick={() => onChangeTeamFilter("ALL")}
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

            {teams.map((t) => {
              const active = teamFilter === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onChangeTeamFilter(active ? "ALL" : t.id)}
                  className={`nb-btn px-2.5 py-1 ${active ? "ink-on-color" : ""}`}
                  style={{
                    background: active ? t.color : "var(--nb-surface)",
                  }}
                >
                  {t.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={onOpenTeamSettings}
              className="nb-btn px-2 py-1 inline-flex items-center gap-1"
              style={{ background: "var(--nb-surface)" }}
            >
              <Palette className="w-3.5 h-3.5" /> สีสาย
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onPrintTable}
          className="nb-btn px-3.5 py-1.5 text-xs font-black inline-flex items-center gap-1.5 ink-on-color"
          style={{ background: "var(--nb-yellow)" }}
        >
          <Printer className="w-3.5 h-3.5" /> PRINT / EXPORT PDF (A4 แนวนอน)
        </button>
      </div>

      <div className="nb-box overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs min-w-[920px]">
          <thead>
            <tr
              className="ink-on-color font-black uppercase"
              style={{
                background: "var(--nb-yellow)",
                borderBottom: "2px solid var(--nb-border)",
              }}
            >
              <th
                className="p-2.5 w-[13%]"
                style={{ borderRight: "2px solid var(--nb-border)" }}
              >
                Bed / สาย / HN
              </th>
              <th
                className="p-2.5 w-[16%]"
                style={{ borderRight: "2px solid var(--nb-border)" }}
              >
                U/D &amp; Diagnosis
              </th>
              <th
                className="p-2.5 w-[25%]"
                style={{ borderRight: "2px solid var(--nb-border)" }}
              >
                Active Problems &amp; Plan
              </th>
              <th
                className="p-2.5 w-[15%]"
                style={{ borderRight: "2px solid var(--nb-border)" }}
              >
                Meds / ATB Day
              </th>
              <th
                className="p-2.5 w-[15%]"
                style={{ borderRight: "2px solid var(--nb-border)" }}
              >
                Latest V/S &amp; Labs
              </th>
              <th className="p-2.5 w-[16%]">Pending / To-do</th>
            </tr>
          </thead>
          <tbody>
            {activeCases.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center font-semibold">
                  ไม่มีเคสในสายที่เลือก
                </td>
              </tr>
            ) : (
              activeCases.map((c) => {
                const tm = getTeamConfig(teams, c.team);
                const ac = ACUITY_META[c.acuity];
                const latestSoap = c.dailyProgress[0];
                const latestLab = c.labs[0];
                const activeMeds = c.medications.filter((m) => m.isActive);
                const pendingTodos = c.todos.filter((t) => !t.completed);

                return (
                  <tr
                    key={c.id}
                    onClick={() => onSelectCase(c.id)}
                    className="cursor-pointer align-top hover:opacity-90"
                    style={{ borderBottom: "2px solid var(--nb-border)" }}
                  >
                    <td
                      className="p-2.5 space-y-1"
                      style={{ borderRight: "2px solid var(--nb-border)" }}
                    >
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono font-black tabular">
                          B{c.bedNumber}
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
                      </div>
                      <div className="font-bold">
                        {c.alias} ({c.age}
                        {c.sex})
                      </div>
                      {c.hn && (
                        <div className="font-mono text-[11px] font-bold">
                          HN {c.hn}
                        </div>
                      )}
                      <div
                        className="font-mono font-semibold"
                        style={{ color: "var(--nb-muted)" }}
                      >
                        {calculateAdmitDay(c.admitDate)} · {c.ownerName}
                      </div>
                      <span
                        className={`inline-block text-[10px] font-black px-1.5 py-0 ${
                          c.acuity !== "stable" ? "ink-on-color" : ""
                        }`}
                        style={{
                          background: ac.bgVar,
                          border: "1.5px solid #111",
                        }}
                      >
                        {ac.label}
                      </span>
                    </td>

                    <td
                      className="p-2.5 space-y-1"
                      style={{ borderRight: "2px solid var(--nb-border)" }}
                    >
                      <div className="font-black">{c.diagnosis}</div>
                      <div style={{ color: "var(--nb-muted)" }}>
                        U/D: {c.underlying || "—"}
                      </div>
                      {c.allergies && c.allergies !== "NKDA" && (
                        <div className="text-[11px] font-black text-red-600">
                          Allergy: {c.allergies}
                        </div>
                      )}
                      {c.advanceCarePlan && (
                        <div className="text-[11px] font-black">
                          ACP: {c.advanceCarePlan}
                        </div>
                      )}
                    </td>

                    <td
                      className="p-2.5 space-y-1"
                      style={{ borderRight: "2px solid var(--nb-border)" }}
                    >
                      {c.problems.map((p, i) => (
                        <div key={p.id}>
                          <strong>
                            #{i + 1} {p.title}:
                          </strong>{" "}
                          {p.plan || p.assessment}
                        </div>
                      ))}
                    </td>

                    <td
                      className="p-2.5 font-mono font-bold tabular space-y-1"
                      style={{ borderRight: "2px solid var(--nb-border)" }}
                    >
                      {activeMeds.length > 0 ? (
                        activeMeds.map((m) => (
                          <div key={m.id}>
                            {m.name}{" "}
                            <span
                              className="px-1 ink-on-color"
                              style={{
                                background: "var(--nb-yellow)",
                                border: "1px solid #111",
                              }}
                            >
                              {calculateMedDay(m.startDate, m.plannedDays).label}
                            </span>
                          </div>
                        ))
                      ) : (
                        <span style={{ color: "var(--nb-muted)" }}>—</span>
                      )}
                    </td>

                    <td
                      className="p-2.5 font-mono tabular space-y-1"
                      style={{ borderRight: "2px solid var(--nb-border)" }}
                    >
                      {latestSoap && (
                        <div>
                          BP {latestSoap.vitals.bp || "-"} · T{" "}
                          {latestSoap.vitals.temp || "-"}
                        </div>
                      )}
                      {latestLab && (
                        <div>
                          Cr <strong>{latestLab.cr || "-"}</strong> · K{" "}
                          {latestLab.k || "-"} · WBC {latestLab.wbc || "-"}
                        </div>
                      )}
                      {!latestSoap && !latestLab && (
                        <span style={{ color: "var(--nb-muted)" }}>—</span>
                      )}
                    </td>

                    <td className="p-2.5 space-y-1 font-semibold">
                      {pendingTodos.length > 0 ? (
                        pendingTodos.map((t) => (
                          <div key={t.id}>
                            [ ] {t.urgent ? "🔴 " : ""}
                            {t.text}
                          </div>
                        ))
                      ) : (
                        <span style={{ color: "var(--nb-muted)" }}>✓</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <p className="text-xs font-semibold" style={{ color: "var(--nb-muted)" }}>
        * คลิกที่แถวใดก็ได้เพื่อเปิดเข้าไปแก้ไขประวัติเต็มและไส้ราวด์ของเคสนั้นทันที
      </p>
    </main>
  );
}
