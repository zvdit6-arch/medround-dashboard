"use client";

import { PatientCase, TeamConfig } from "@/types/clinical";
import {
  ACUITY_META,
  calculateAdmitDay,
  calculateMedDay,
  CODE_STATUS_LABELS,
  formatShortThaiDate,
  getTeamConfig,
  todayISO,
} from "@/lib/clinical-utils";

interface PrintViewsProps {
  mode: "single" | "ward";
  roomName: string;
  teams: TeamConfig[];
  teamFilter: string;
  singleCase: PatientCase | null;
  cases: PatientCase[];
}

export function PrintViews({
  mode,
  roomName,
  teams,
  teamFilter,
  singleCase,
  cases,
}: PrintViewsProps) {
  if (mode === "single" && singleCase) {
    const c = singleCase;
    const latestSoap = c.dailyProgress[0];
    const h = c.admissionHistory;

    return (
      <div className="print-only p-4 text-black bg-white text-xs space-y-3">
        <style>{`@page { size: A4 portrait; margin: 10mm; }`}</style>

        {/* Header */}
        <div className="border-2 border-black p-2.5 flex justify-between items-start">
          <div>
            <div className="text-base font-black">
              BED {c.bedNumber} [{getTeamConfig(teams, c.team).label}] — {c.alias}
              {c.hn ? ` | HN ${c.hn}` : ""} ({c.age}
              {c.sex}) · Admit {calculateAdmitDay(c.admitDate)}
            </div>
            <div className="font-bold text-sm">Dx: {c.diagnosis}</div>
            <div>
              U/D: {c.underlying || "—"} | {CODE_STATUS_LABELS[c.codeStatus]} |
              Allergy: <strong>{c.allergies || "NKDA"}</strong>
              {c.advanceCarePlan ? (
                <>
                  {" "}
                  | ACP: <strong>{c.advanceCarePlan}</strong>
                </>
              ) : null}
            </div>
          </div>
          <div className="text-right font-mono text-[11px]">
            <div>{roomName}</div>
            <div>Print: {formatShortThaiDate(todayISO())}</div>
            <div>Owner: {c.ownerName}</div>
          </div>
        </div>

        {/* History Summary */}
        <div className="border border-black p-2 space-y-1">
          <div className="font-black uppercase text-[11px] border-b border-black pb-0.5">
            Admission History (CC / PI / Admission PE)
          </div>
          <div>
            <strong>CC:</strong> {h.cc || "—"}
          </div>
          <div>
            <strong>PI:</strong> {h.pi || "—"}
          </div>
          <div>
            <strong>PE:</strong> GA: {h.admissionPE.ga || "-"} | Heart:{" "}
            {h.admissionPE.heart || "-"} | Lungs: {h.admissionPE.lungs || "-"} |
            Abd: {h.admissionPE.abdomen || "-"} | Neuro:{" "}
            {h.admissionPE.neuro || "-"}
          </div>
        </div>

        {/* Problems & Plan */}
        <div className="border border-black p-2 space-y-1">
          <div className="font-black uppercase text-[11px] border-b border-black pb-0.5">
            Active Problem List &amp; Plan
          </div>
          {c.problems.map((p, idx) => (
            <div key={p.id}>
              <strong>
                #{idx + 1} {p.title} [{p.status}]:
              </strong>{" "}
              {p.assessment ? `${p.assessment} -> ` : ""}
              {p.plan}
            </div>
          ))}
        </div>

        {/* Meds + Vitals/Labs */}
        <div className="grid grid-cols-2 gap-2">
          <div className="border border-black p-2 space-y-1">
            <div className="font-black uppercase text-[11px] border-b border-black pb-0.5">
              Current Meds &amp; ATB Day
            </div>
            {c.medications
              .filter((m) => m.isActive)
              .map((m) => (
                <div key={m.id} className="font-mono">
                  • {m.name} {m.dose} {m.route} {m.frequency} (
                  <strong>{calculateMedDay(m.startDate, m.plannedDays).label}</strong>)
                </div>
              ))}
          </div>

          <div className="border border-black p-2 space-y-1">
            <div className="font-black uppercase text-[11px] border-b border-black pb-0.5">
              Latest V/S, I/O &amp; Pending To-do
            </div>
            {latestSoap && (
              <div className="font-mono">
                T {latestSoap.vitals.temp} · BP {latestSoap.vitals.bp} · PR{" "}
                {latestSoap.vitals.pr} · SpO2 {latestSoap.vitals.spo2} (
                {latestSoap.vitals.o2Support}) | I/O {latestSoap.io.net}
              </div>
            )}
            <div className="pt-1 space-y-0.5">
              {c.todos
                .filter((t) => !t.completed)
                .map((t) => (
                  <div key={t.id}>[ ] {t.text}</div>
                ))}
            </div>
          </div>
        </div>

        {/* Additional Notes */}
        {c.notes?.trim() && (
          <div className="border border-black p-2 space-y-1">
            <div className="font-black uppercase text-[11px] border-b border-black pb-0.5">
              Additional Notes
            </div>
            <div className="whitespace-pre-wrap">{c.notes}</div>
          </div>
        )}

        {/* Bedside Handwritten Notes Area */}
        <div className="border border-black p-2">
          <div className="font-black uppercase text-[11px] mb-2">
            Rounding Notes / Orders (จดเพิ่มข้างเตียง)
          </div>
          <div className="space-y-5">
            <div className="border-b border-dotted border-gray-500 h-4" />
            <div className="border-b border-dotted border-gray-500 h-4" />
            <div className="border-b border-dotted border-gray-500 h-4" />
            <div className="border-b border-dotted border-gray-500 h-4" />
          </div>
        </div>
      </div>
    );
  }

  // Combined Ward Summary Table (A4 Landscape)
  const activeCases = cases.filter(
    (c) => !c.isArchived && (teamFilter === "ALL" || c.team === teamFilter)
  );

  return (
    <div className="print-only p-2 text-black bg-white">
      <style>{`@page { size: A4 landscape; margin: 8mm; }`}</style>

      <div className="flex justify-between items-end mb-2 border-b-2 border-black pb-1">
        <div>
          <div className="text-sm font-black">
            MEDROUND — ตารางแดชบอร์ดรวม {roomName} (
            {teamFilter === "ALL" ? "ทุกสาย" : `สาย ${teamFilter}`})
          </div>
        </div>
        <div className="text-[10px] font-mono">
          วันที่ {formatShortThaiDate(todayISO())} · Active {activeCases.length} เคส
        </div>
      </div>

      <table className="print-table w-full border-collapse">
        <thead>
          <tr className="bg-gray-100 font-black">
            <th style={{ width: "11%" }}>Bed / สาย</th>
            <th style={{ width: "16%" }}>U/D &amp; Diagnosis</th>
            <th style={{ width: "28%" }}>Active Problems &amp; Plan</th>
            <th style={{ width: "15%" }}>Meds / ATB</th>
            <th style={{ width: "14%" }}>V/S &amp; Labs</th>
            <th style={{ width: "16%" }}>Pending / To-do</th>
          </tr>
        </thead>
        <tbody>
          {activeCases.map((c) => {
            const latestSoap = c.dailyProgress[0];
            const latestLab = c.labs[0];
            const activeMeds = c.medications.filter((m) => m.isActive);
            const pendingTodos = c.todos.filter((t) => !t.completed);

            return (
              <tr key={c.id}>
                <td>
                  <strong>
                    B{c.bedNumber} [{getTeamConfig(teams, c.team).label}]
                  </strong>
                  <div>
                    {c.alias} ({c.age}
                    {c.sex}) {calculateAdmitDay(c.admitDate)}
                  </div>
                  {c.hn && <div className="font-mono">HN {c.hn}</div>}
                  <div>
                    {ACUITY_META[c.acuity].label} · {c.ownerName}
                  </div>
                </td>
                <td>
                  <strong>{c.diagnosis}</strong>
                  <div>U/D: {c.underlying || "-"}</div>
                  {c.allergies && c.allergies !== "NKDA" && (
                    <div>Allergy: {c.allergies}</div>
                  )}
                  {c.advanceCarePlan && (
                    <div>
                      <strong>ACP:</strong> {c.advanceCarePlan}
                    </div>
                  )}
                </td>
                <td>
                  {c.problems.map((p, idx) => (
                    <div key={p.id}>
                      <strong>
                        #{idx + 1} {p.title}:
                      </strong>{" "}
                      {p.plan || p.assessment}
                    </div>
                  ))}
                </td>
                <td className="font-mono">
                  {activeMeds.map((m) => (
                    <div key={m.id}>
                      {m.name} ({calculateMedDay(m.startDate, m.plannedDays).label})
                    </div>
                  ))}
                </td>
                <td className="font-mono">
                  {latestSoap && (
                    <div>
                      BP {latestSoap.vitals.bp} T {latestSoap.vitals.temp}
                    </div>
                  )}
                  {latestLab && (
                    <div>
                      Cr {latestLab.cr || "-"} K {latestLab.k || "-"} WBC{" "}
                      {latestLab.wbc || "-"}
                    </div>
                  )}
                </td>
                <td>
                  {pendingTodos.map((t) => (
                    <div key={t.id}>[ ] {t.text}</div>
                  ))}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
