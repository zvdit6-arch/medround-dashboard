"use client";

import { Archive, Search } from "lucide-react";
import { PatientCase, TeamConfig } from "@/types/clinical";
import {
  ACUITY_META,
  calculateAdmitDay,
  getTeamConfig,
} from "@/lib/clinical-utils";

interface CaseSidebarProps {
  cases: PatientCase[];
  teams: TeamConfig[];
  selectedId: string | null;
  teamFilter: string;
  showArchived: boolean;
  searchQuery: string;
  onSelect: (id: string) => void;
  onChangeTeamFilter: (t: string) => void;
  onToggleArchived: () => void;
  onChangeSearch: (q: string) => void;
}

export function CaseSidebar({
  cases,
  teams,
  selectedId,
  teamFilter,
  showArchived,
  searchQuery,
  onSelect,
  onChangeTeamFilter,
  onToggleArchived,
  onChangeSearch,
}: CaseSidebarProps) {
  const archivedCount = cases.filter((c) => c.isArchived).length;

  const filtered = cases.filter((c) => {
    if (Boolean(c.isArchived) !== showArchived) return false;
    if (teamFilter !== "ALL" && c.team !== teamFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = `${c.bedNumber} สาย ${c.team} ${c.hn || ""} ${c.alias} ${c.diagnosis} ${c.ownerName}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <aside
      className="no-print hidden lg:block lg:col-span-3 p-3 space-y-3"
      style={{ borderRight: "2px solid var(--nb-border)" }}
    >
      <div className="relative">
        <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-60" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onChangeSearch(e.target.value)}
          placeholder="ค้นหาเตียง, HN, สาย, Dx..."
          className="nb-input pl-8 font-medium"
        />
      </div>

      {/* Team Filter & Archive Toggle */}
      <div className="flex flex-wrap gap-1.5 text-xs font-black">
        <button
          type="button"
          onClick={() => onChangeTeamFilter("ALL")}
          className={`nb-btn px-2 py-1 ${
            teamFilter === "ALL" ? "ink-on-color" : ""
          }`}
          style={{
            background:
              teamFilter === "ALL" ? "var(--nb-yellow)" : "var(--nb-surface)",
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
              className={`nb-btn px-2 py-1 ${active ? "ink-on-color" : ""}`}
              style={{ background: active ? t.color : "var(--nb-surface)" }}
            >
              {t.label}
            </button>
          );
        })}

        <button
          type="button"
          onClick={onToggleArchived}
          className={`nb-btn px-2 py-1 inline-flex items-center gap-1 ${
            showArchived ? "ink-on-color" : ""
          }`}
          style={{
            background: showArchived ? "var(--nb-amber)" : "var(--nb-surface)",
          }}
        >
          <Archive className="w-3 h-3" />
          D/C ({archivedCount})
        </button>
      </div>

      {/* Bed Cards */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div
            className="nb-box-sm p-4 text-xs text-center font-semibold"
            style={{ color: "var(--nb-muted)" }}
          >
            {showArchived
              ? "ยังไม่มีเคสที่ D/C / Archive"
              : "ไม่พบเคสที่ตรงกับตัวกรอง"}
          </div>
        ) : (
          filtered.map((c) => {
            const isSel = c.id === selectedId;
            const ac = ACUITY_META[c.acuity];
            const tm = getTeamConfig(teams, c.team);
            const pending = c.todos.filter((t) => !t.completed).length;

            return (
              <div
                key={c.id}
                onClick={() => onSelect(c.id)}
                className="cursor-pointer p-2.5 transition-all"
                style={{
                  background: isSel ? "var(--nb-yellow)" : "var(--nb-surface)",
                  color: isSel ? "#111" : "var(--nb-ink)",
                  border: "2px solid var(--nb-border)",
                  boxShadow: isSel
                    ? "4px 4px 0 var(--nb-shadow)"
                    : "2px 2px 0 var(--nb-shadow)",
                }}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <div className="flex items-center gap-1.5 text-xs font-black min-w-0">
                    <span className="font-mono tabular">B{c.bedNumber}</span>
                    <span
                      className="px-1.5 py-0 ink-on-color shrink-0"
                      style={{
                        background: tm.color,
                        border: "1.5px solid #111",
                      }}
                    >
                      {tm.id}
                    </span>
                    <span className="truncate">{c.alias}</span>
                  </div>
                  <span className="text-xs font-mono font-bold tabular shrink-0">
                    {calculateAdmitDay(c.admitDate)}
                  </span>
                </div>

                {c.hn && (
                  <div className="text-[10px] font-mono opacity-70 mb-0.5">
                    HN {c.hn}
                  </div>
                )}

                <div className="text-xs font-semibold truncate mb-1.5">
                  {c.diagnosis}
                </div>

                <div className="flex items-center justify-between text-[11px] font-black">
                  <span
                    className={`px-1.5 py-0 ${
                      c.acuity !== "stable" ? "ink-on-color" : ""
                    }`}
                    style={{
                      background: ac.bgVar,
                      border: "1.5px solid #111",
                    }}
                  >
                    {ac.label}
                  </span>
                  <span className="font-mono tabular">
                    {pending > 0 ? `${pending} TODO` : "✓"}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
