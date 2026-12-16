"use client";

import { Palette, Plus, Search } from "lucide-react";
import { AcuityLevel, PatientCase, TeamConfig } from "@/types/clinical";
import {
  ACUITY_META,
  calculateAdmitDay,
  calculateMedDay,
  getTeamConfig,
} from "@/lib/clinical-utils";

interface WardOverviewViewProps {
  cases: PatientCase[];
  teams: TeamConfig[];
  nickname: string;
  teamFilter: string;
  acuityFilter: "ALL" | AcuityLevel | "MINE";
  searchQuery: string;
  onChangeTeamFilter: (t: string) => void;
  onChangeAcuityFilter: (f: "ALL" | AcuityLevel | "MINE") => void;
  onChangeSearch: (q: string) => void;
  onSelectCase: (id: string) => void;
  onOpenNewCase: () => void;
  onOpenTeamSettings: () => void;
}

export function WardOverviewView({
  cases,
  teams,
  nickname,
  teamFilter,
  acuityFilter,
  searchQuery,
  onChangeTeamFilter,
  onChangeAcuityFilter,
  onChangeSearch,
  onSelectCase,
  onOpenNewCase,
  onOpenTeamSettings,
}: WardOverviewViewProps) {
  const activeCases = cases.filter((c) => !c.isArchived);

  const countByTeam = (tId: string) =>
    activeCases.filter((c) => c.team === tId).length;
  const countByAcuity = (a: AcuityLevel) =>
    activeCases.filter((c) => c.acuity === a).length;

  const filtered = activeCases.filter((c) => {
    if (teamFilter !== "ALL" && c.team !== teamFilter) return false;
    if (acuityFilter === "MINE" && c.ownerName !== nickname) return false;
    if (
      acuityFilter !== "ALL" &&
      acuityFilter !== "MINE" &&
      c.acuity !== acuityFilter
    ) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = `${c.bedNumber} สาย ${c.team} ${c.hn || ""} ${c.alias} ${c.diagnosis} ${c.underlying} ${c.ownerName}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <main className="no-print flex-1 max-w-7xl w-full mx-auto px-4 py-5 space-y-5">
      {/* KPI & Quick Acuity Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-black">
          <button
            type="button"
            onClick={() => onChangeAcuityFilter("ALL")}
            className="nb-btn px-3 py-1.5 tabular"
            style={{
              background:
                acuityFilter === "ALL" ? "var(--nb-yellow)" : "var(--nb-surface)",
              color: acuityFilter === "ALL" ? "#111" : "var(--nb-ink)",
            }}
          >
            ACTIVE ทั้งหมด: {activeCases.length}
          </button>

          <button
            type="button"
            onClick={() =>
              onChangeAcuityFilter(
                acuityFilter === "critical" ? "ALL" : "critical"
              )
            }
            className="nb-btn px-3 py-1.5 tabular ink-on-color"
            style={{ background: "var(--nb-red)" }}
          >
            CRITICAL: {countByAcuity("critical")}
          </button>

          <button
            type="button"
            onClick={() =>
              onChangeAcuityFilter(acuityFilter === "watch" ? "ALL" : "watch")
            }
            className="nb-btn px-3 py-1.5 tabular ink-on-color"
            style={{ background: "var(--nb-amber)" }}
          >
            WATCH: {countByAcuity("watch")}
          </button>

          <button
            type="button"
            onClick={() =>
              onChangeAcuityFilter(
                acuityFilter === "plan_dc" ? "ALL" : "plan_dc"
              )
            }
            className="nb-btn px-3 py-1.5 tabular ink-on-color"
            style={{ background: "var(--nb-green)" }}
          >
            PLAN D/C: {countByAcuity("plan_dc")}
          </button>

          <button
            type="button"
            onClick={() =>
              onChangeAcuityFilter(acuityFilter === "MINE" ? "ALL" : "MINE")
            }
            className="nb-btn px-3 py-1.5"
            style={{
              background:
                acuityFilter === "MINE" ? "var(--nb-yellow)" : "var(--nb-surface)",
              color: acuityFilter === "MINE" ? "#111" : "var(--nb-ink)",
            }}
          >
            เคสของฉัน ({activeCases.filter((c) => c.ownerName === nickname).length})
          </button>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-60" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onChangeSearch(e.target.value)}
            placeholder="ค้นหาเตียง, HN, สาย, Dx..."
            className="nb-input pl-8 font-medium"
          />
        </div>
      </div>

      {/* Team Color Legend & Team Filter Bar + Manage Teams Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-black">
          <button
            type="button"
            onClick={() => onChangeTeamFilter("ALL")}
            className={`nb-btn px-2.5 py-1 ${
              teamFilter === "ALL" ? "ink-on-color" : ""
            }`}
            style={{
              background:
                teamFilter === "ALL" ? "var(--nb-yellow)" : "var(--nb-surface)",
            }}
          >
            ทุกสาย ({activeCases.length})
          </button>

          {teams.map((t) => {
            const count = countByTeam(t.id);
            const active = teamFilter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChangeTeamFilter(active ? "ALL" : t.id)}
                className={`nb-btn px-2.5 py-1 inline-flex items-center gap-1.5 ${
                  active ? "ink-on-color" : ""
                }`}
                style={{
                  background: active ? t.color : "var(--nb-surface)",
                }}
              >
                <span
                  className="w-2.5 h-2.5 inline-block"
                  style={{
                    background: t.color,
                    border: "1.5px solid #111",
                  }}
                />
                {t.label} ({count})
              </button>
            );
          })}

          <button
            type="button"
            onClick={onOpenTeamSettings}
            className="nb-btn px-2.5 py-1 inline-flex items-center gap-1"
            style={{ background: "var(--nb-surface)" }}
            title="เปลี่ยนสีสาย เพิ่มหรือลบสาย"
          >
            <Palette className="w-3.5 h-3.5" /> จัดการสาย / สี
          </button>
        </div>

        <span className="text-xs font-semibold" style={{ color: "var(--nb-muted)" }}>
          คลิกที่เตียงเพื่อเปิดประวัติเต็ม (CC/PI/PE) และไส้ราวด์
        </span>
      </div>

      {/* Bed Map Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((c) => {
          const teamMeta = getTeamConfig(teams, c.team);
          const acMeta = ACUITY_META[c.acuity];
          const pendingCount = c.todos.filter((t) => !t.completed).length;
          const activeAtb = c.medications.find(
            (m) => m.isActive && m.category === "antibiotic"
          );
          const latestSoap = c.dailyProgress[0];

          return (
            <div
              key={c.id}
              onClick={() => onSelectCase(c.id)}
              className="nb-box nb-card-hover cursor-pointer flex flex-col justify-between min-h-[184px] overflow-hidden"
            >
              {/* Team-Colored Header Strip */}
              <div
                className="px-3 py-2 flex items-center justify-between gap-2 ink-on-color"
                style={{
                  background: teamMeta.color,
                  borderBottom: "2px solid var(--nb-border)",
                }}
              >
                <div className="flex items-center gap-1.5">
                  <span className="font-mono font-black text-base tabular">
                    BED {c.bedNumber}
                  </span>
                  <span
                    className="text-[11px] font-black px-1.5 py-0.5 bg-white text-black"
                    style={{ border: "1.5px solid #111" }}
                  >
                    {teamMeta.label}
                  </span>
                </div>
                <span
                  className="text-[11px] font-black px-1.5 py-0.5 ink-on-color"
                  style={{
                    background:
                      c.acuity === "stable" ? "#FFFFFF" : acMeta.bgVar,
                    border: "1.5px solid #111",
                  }}
                >
                  {acMeta.label}
                </span>
              </div>

              {/* Card Body */}
              <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <div
                    className="flex items-center justify-between text-xs font-semibold"
                    style={{ color: "var(--nb-muted)" }}
                  >
                    <span className="truncate">
                      {c.alias} ({c.age}
                      {c.sex}) ·{" "}
                      <span className="font-mono font-bold tabular">
                        {calculateAdmitDay(c.admitDate)}
                      </span>
                    </span>
                    <span className="truncate max-w-[85px]">{c.ownerName}</span>
                  </div>
                  {c.hn && (
                    <div
                      className="text-[11px] font-mono font-bold"
                      style={{ color: "var(--nb-muted)" }}
                    >
                      HN {c.hn}
                    </div>
                  )}
                  <h3 className="text-sm font-extrabold leading-snug line-clamp-2">
                    {c.diagnosis}
                  </h3>
                  {c.allergies && c.allergies !== "NKDA" && (
                    <span
                      className="inline-block text-[11px] font-black px-1.5 py-0.5 mr-1 ink-on-color"
                      style={{
                        background: "var(--nb-red)",
                        border: "1.5px solid #111",
                      }}
                    >
                      ALLERGY: {c.allergies}
                    </span>
                  )}
                  {c.advanceCarePlan && (
                    <span
                      className="inline-block text-[11px] font-black px-1.5 py-0.5 ink-on-color"
                      style={{
                        background: "var(--nb-amber)",
                        border: "1.5px solid #111",
                      }}
                    >
                      ACP: {c.advanceCarePlan}
                    </span>
                  )}
                </div>

                {/* Footer Strip: ATB / Vitals + Pending */}
                <div
                  className="flex items-center justify-between gap-2 pt-2 text-xs font-mono font-bold tabular"
                  style={{ borderTop: "2px dashed var(--nb-border)" }}
                >
                  <span className="truncate">
                    {activeAtb
                      ? `${activeAtb.name} ${calculateMedDay(activeAtb.startDate, activeAtb.plannedDays).label}`
                      : latestSoap?.vitals.bp
                        ? `BP ${latestSoap.vitals.bp}`
                        : "ไม่มี ATB"}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 shrink-0 ${
                      pendingCount > 0 ? "ink-on-color" : ""
                    }`}
                    style={{
                      background:
                        pendingCount > 0 ? "var(--nb-yellow)" : "transparent",
                      border: pendingCount > 0 ? "1.5px solid #111" : "none",
                    }}
                  >
                    {pendingCount > 0 ? `${pendingCount} TODO` : "✓ OK"}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        {/* Add New Bed Tile */}
        <button
          type="button"
          onClick={onOpenNewCase}
          className="cursor-pointer p-4 flex flex-col items-center justify-center gap-2 min-h-[184px] text-xs font-black transition-colors hover:opacity-80"
          style={{
            border: "2px dashed var(--nb-border)",
            color: "var(--nb-muted)",
          }}
        >
          <Plus className="w-6 h-6" />
          <span>+ รับเคสใหม่เข้าวอร์ด</span>
        </button>
      </div>
    </main>
  );
}
