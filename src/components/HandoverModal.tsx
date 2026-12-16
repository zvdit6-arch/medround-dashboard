"use client";

import { useMemo, useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { PatientCase, TeamConfig } from "@/types/clinical";
import { formatTeamHandoverForLine, getTeamConfig } from "@/lib/clinical-utils";

interface HandoverModalProps {
  cases: PatientCase[];
  teams: TeamConfig[];
  roomName: string;
  nickname: string;
  initialTeam: string;
  onClose: () => void;
}

export function HandoverModal({
  cases,
  teams,
  roomName,
  nickname,
  initialTeam,
  onClose,
}: HandoverModalProps) {
  const [scope, setScope] = useState<string>(initialTeam);
  const [includeLabs, setIncludeLabs] = useState(true);
  const [copied, setCopied] = useState(false);

  const generatedText = useMemo(() => {
    const filtered = cases.filter((c) => {
      if (c.isArchived) return false;
      if (scope === "MINE") return c.ownerName === nickname;
      if (scope !== "ALL") return c.team === scope;
      return true;
    });
    const label =
      scope === "ALL"
        ? "ทุกสาย"
        : scope === "MINE"
          ? `เคสของ ${nickname}`
          : getTeamConfig(teams, scope).label;
    return formatTeamHandoverForLine(filtered, roomName, label, {
      includeLabs,
    });
  }, [cases, teams, roomName, nickname, scope, includeLabs]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(generatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="nb-box max-w-2xl w-full overflow-hidden">
        <div
          className="px-4 py-3 flex items-center justify-between ink-on-color"
          style={{
            background: "var(--nb-yellow)",
            borderBottom: "2px solid var(--nb-border)",
          }}
        >
          <span className="font-black text-sm uppercase">
            สรุปส่งเวร (LINE Handover Format)
          </span>
          <button
            type="button"
            onClick={onClose}
            className="nb-btn p-1 bg-white text-black"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 font-bold">
              <button
                type="button"
                onClick={() => setScope("ALL")}
                className={`nb-btn px-2.5 py-1 ${
                  scope === "ALL" ? "ink-on-color" : ""
                }`}
                style={{
                  background:
                    scope === "ALL" ? "var(--nb-yellow)" : "var(--nb-surface)",
                }}
              >
                ทุกสาย
              </button>
              <button
                type="button"
                onClick={() => setScope("MINE")}
                className={`nb-btn px-2.5 py-1 ${
                  scope === "MINE" ? "ink-on-color" : ""
                }`}
                style={{
                  background:
                    scope === "MINE" ? "var(--nb-yellow)" : "var(--nb-surface)",
                }}
              >
                เคสของฉัน
              </button>
              {teams.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setScope(t.id)}
                  className={`nb-btn px-2.5 py-1 ${
                    scope === t.id ? "ink-on-color" : ""
                  }`}
                  style={{
                    background:
                      scope === t.id ? t.color : "var(--nb-surface)",
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-1.5 font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={includeLabs}
                onChange={(e) => setIncludeLabs(e.target.checked)}
                className="w-4 h-4 accent-black"
              />
              รวมผล Lab ล่าสุด
            </label>
          </div>

          <textarea
            readOnly
            rows={15}
            value={generatedText}
            className="nb-input font-mono text-xs leading-relaxed"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="nb-btn px-4 py-2 font-bold"
              style={{ background: "var(--nb-surface)" }}
            >
              ปิด
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="nb-btn px-4 py-2 font-black inline-flex items-center gap-1.5 ink-on-color"
              style={{
                background: copied ? "var(--nb-green)" : "var(--nb-yellow)",
              }}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" /> คัดลอกแล้ว!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> COPY ส่งเข้า LINE
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
