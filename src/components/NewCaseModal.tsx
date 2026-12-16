"use client";

import { useState } from "react";
import { Check, Sparkles, X } from "lucide-react";
import {
  AcuityLevel,
  AdmissionPE,
  CodeStatus,
  PatientCase,
  TeamConfig,
} from "@/types/clinical";
import { createId, createUUID, todayISO } from "@/lib/clinical-utils";
import { parseClerkingText } from "@/lib/clerking-parser";

interface NewCaseModalProps {
  roomId: string;
  teams: TeamConfig[];
  defaultWard: string;
  defaultOwner: string;
  onClose: () => void;
  onCreate: (newCase: PatientCase) => void;
}

const EMPTY_PE: AdmissionPE = {
  ga: "",
  vitals: "",
  heent: "",
  heart: "",
  lungs: "",
  abdomen: "",
  extremities: "",
  neuro: "",
};

export function NewCaseModal({
  roomId,
  teams,
  defaultWard,
  defaultOwner,
  onClose,
  onCreate,
}: NewCaseModalProps) {
  const [showPaste, setShowPaste] = useState(false);
  const [rawPaste, setRawPaste] = useState("");

  const [bedNumber, setBedNumber] = useState("");
  const [team, setTeam] = useState(teams[0]?.id || "A");
  const [alias, setAlias] = useState("");
  const [hn, setHn] = useState("");
  const [age, setAge] = useState("60");
  const [sex, setSex] = useState<"M" | "F">("M");
  const [admitDate, setAdmitDate] = useState(todayISO());
  const [acuity, setAcuity] = useState<AcuityLevel>("stable");
  const [codeStatus, setCodeStatus] = useState<CodeStatus>("full_code");
  const [advanceCarePlan, setAdvanceCarePlan] = useState("");
  const [allergies, setAllergies] = useState("NKDA");
  const [ownerName, setOwnerName] = useState(defaultOwner);
  const [underlying, setUnderlying] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [cc, setCc] = useState("");
  const [pi, setPi] = useState("");
  const [pastHistory, setPastHistory] = useState("");
  const [homeMeds, setHomeMeds] = useState("");
  const [socialHistory, setSocialHistory] = useState("");
  const [initialWorkup, setInitialWorkup] = useState("");
  const [admissionPE, setAdmissionPE] = useState<AdmissionPE>(EMPTY_PE);

  const parsed = rawPaste.trim() ? parseClerkingText(rawPaste) : null;

  function applySmartPaste() {
    if (!parsed) return;
    if (parsed.bedNumber) setBedNumber(parsed.bedNumber);
    if (parsed.alias) setAlias(parsed.alias);
    if (parsed.hn) setHn(parsed.hn);
    if (parsed.age) setAge(String(parsed.age));
    if (parsed.sex) setSex(parsed.sex);
    if (parsed.underlying) setUnderlying(parsed.underlying);
    if (parsed.diagnosis) setDiagnosis(parsed.diagnosis);
    if (parsed.allergies) setAllergies(parsed.allergies);
    if (parsed.advanceCarePlan) setAdvanceCarePlan(parsed.advanceCarePlan);
    if (parsed.admissionHistory.cc) setCc(parsed.admissionHistory.cc);
    if (parsed.admissionHistory.pi) setPi(parsed.admissionHistory.pi);
    if (parsed.admissionHistory.pastHistory)
      setPastHistory(parsed.admissionHistory.pastHistory);
    if (parsed.admissionHistory.homeMeds)
      setHomeMeds(parsed.admissionHistory.homeMeds);
    if (parsed.admissionHistory.socialHistory)
      setSocialHistory(parsed.admissionHistory.socialHistory);
    if (parsed.admissionHistory.initialWorkup)
      setInitialWorkup(parsed.admissionHistory.initialWorkup);
    if (parsed.admissionHistory.admissionPE) {
      setAdmissionPE((prev) => ({
        ...prev,
        ...parsed.admissionHistory.admissionPE,
      }));
    }
    setShowPaste(false);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!bedNumber.trim() || !alias.trim() || !diagnosis.trim()) return;

    const now = new Date().toISOString();
    const newCase: PatientCase = {
      id: createUUID(),
      roomId,
      bedNumber: bedNumber.trim(),
      ward: defaultWard,
      team,
      hn: hn.trim() || undefined,
      alias: alias.trim(),
      age: Number.parseInt(age, 10) || 0,
      sex,
      admitDate,
      underlying: underlying.trim(),
      diagnosis: diagnosis.trim(),
      codeStatus,
      advanceCarePlan: advanceCarePlan.trim() || undefined,
      allergies: allergies.trim() || "NKDA",
      acuity,
      ownerName: ownerName.trim() || defaultOwner,
      isArchived: false,
      admissionHistory: {
        cc: cc.trim(),
        pi: pi.trim(),
        pastHistory: pastHistory.trim() || underlying.trim(),
        homeMeds: homeMeds.trim(),
        socialHistory: socialHistory.trim(),
        admissionPE,
        initialWorkup: initialWorkup.trim(),
      },
      problems: [
        {
          id: createId("prob"),
          title: diagnosis.trim(),
          status: "active",
          assessment: "",
          plan: "",
        },
      ],
      medications: [],
      dailyProgress: [],
      labs: [],
      todos: [],
      updatedBy: defaultOwner,
      updatedAt: now,
    };

    onCreate(newCase);
    onClose();
  }

  const peCount = Object.values(admissionPE).filter(Boolean).length;

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
      <div className="nb-box max-w-2xl w-full my-8 overflow-hidden">
        <div
          className="px-4 py-3 flex items-center justify-between ink-on-color"
          style={{
            background: "var(--nb-team-b)",
            borderBottom: "2px solid var(--nb-border)",
          }}
        >
          <h2 className="font-black text-sm uppercase">+ รับเคสเมดใหม่เข้าวอร์ด</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPaste((v) => !v)}
              className="nb-btn px-2.5 py-1 text-xs font-black inline-flex items-center gap-1 ink-on-color"
              style={{ background: "var(--nb-yellow)" }}
            >
              <Sparkles className="w-3.5 h-3.5" /> แปะข้อความแยกอัตโนมัติ
            </button>
            <button
              type="button"
              onClick={onClose}
              className="nb-btn p-1 bg-white text-black"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3 text-xs">
          {/* Smart Paste Collapsible Box */}
          {showPaste && (
            <div
              className="p-3 space-y-2.5"
              style={{
                background: "var(--nb-bg)",
                border: "2px solid var(--nb-border)",
              }}
            >
              <div className="font-black">
                วางประวัติเต็มจาก ER / LINE ทั้งก้อน แล้วกดแยกช่องอัตโนมัติ:
              </div>
              <textarea
                rows={6}
                className="nb-input font-mono text-xs leading-relaxed"
                value={rawPaste}
                onChange={(e) => setRawPaste(e.target.value)}
                placeholder={`Bed 19 ชายไทย 65 ปี HN 64-012345\nU/D: DM, HTN\nCC: ไข้สูง ไอเสมหะเขียว 2 วัน\nPI: ...\nPE:\nGA: alert\nV/S: T 38.5 BP 120/70\nLung: crepitation RLL\nDx: CAP`}
              />
              {parsed && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1">
                    {parsed.detectedFields.map((f) => (
                      <span
                        key={f}
                        className="font-mono font-black px-1.5 py-0.5 ink-on-color"
                        style={{
                          background: "var(--nb-green)",
                          border: "1.5px solid #111",
                        }}
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    disabled={parsed.detectedFields.length === 0}
                    onClick={applySmartPaste}
                    className="nb-btn px-3.5 py-1.5 font-black inline-flex items-center gap-1 ink-on-color disabled:opacity-40"
                    style={{ background: "var(--nb-yellow)" }}
                  >
                    <Check className="w-3.5 h-3.5" /> เติมลงฟอร์มเลย
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-black mb-1">เลขเตียง *</label>
              <input
                className="nb-input font-mono font-bold"
                value={bedNumber}
                onChange={(e) => setBedNumber(e.target.value)}
                placeholder="เช่น 19"
                required
              />
            </div>
            <div>
              <label className="block font-black mb-1">สาย *</label>
              <select
                className="nb-input font-bold"
                value={team}
                onChange={(e) => setTeam(e.target.value)}
              >
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-black mb-1">ชื่อ / ชื่อย่อ *</label>
              <input
                className="nb-input font-semibold"
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
                placeholder="เช่น Mr. A.B."
                required
              />
            </div>
            <div>
              <label className="block font-black mb-1">HN (ไม่บังคับ)</label>
              <input
                className="nb-input font-mono font-bold"
                value={hn}
                onChange={(e) => setHn(e.target.value)}
                placeholder="เช่น 64-012345"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <label className="block font-black mb-1">อายุ</label>
                <input
                  type="number"
                  className="nb-input font-mono"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />
              </div>
              <div>
                <label className="block font-black mb-1">เพศ</label>
                <select
                  className="nb-input font-bold"
                  value={sex}
                  onChange={(e) => setSex(e.target.value as "M" | "F")}
                >
                  <option value="M">M</option>
                  <option value="F">F</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block font-black mb-1">วัน Admit</label>
              <input
                type="date"
                className="nb-input font-mono"
                value={admitDate}
                onChange={(e) => setAdmitDate(e.target.value)}
              />
            </div>
            <div>
              <label className="block font-black mb-1">ความเร่งด่วน</label>
              <select
                className="nb-input font-bold"
                value={acuity}
                onChange={(e) => setAcuity(e.target.value as AcuityLevel)}
              >
                <option value="critical">CRITICAL</option>
                <option value="watch">WATCH</option>
                <option value="stable">STABLE</option>
                <option value="plan_dc">PLAN D/C</option>
              </select>
            </div>
            <div>
              <label className="block font-black mb-1">Code Status</label>
              <select
                className="nb-input font-bold"
                value={codeStatus}
                onChange={(e) => setCodeStatus(e.target.value as CodeStatus)}
              >
                <option value="full_code">Full Code</option>
                <option value="dnr">DNR</option>
                <option value="dnr_dni">DNR / DNI</option>
                <option value="comfort">Comfort Care</option>
              </select>
            </div>
            <div>
              <label className="block font-black mb-1">เจ้าของเคส</label>
              <input
                className="nb-input"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-black mb-1">
                Primary Diagnosis (Dx) *
              </label>
              <input
                className="nb-input font-bold"
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="เช่น Septic shock from CAP"
                required
              />
            </div>
            <div>
              <label className="block font-black mb-1">Allergies (แพ้ยา)</label>
              <input
                className="nb-input"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="NKDA หรือ Penicillin (Rash)"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-black mb-1">Underlying Diseases (U/D)</label>
              <input
                className="nb-input"
                value={underlying}
                onChange={(e) => setUnderlying(e.target.value)}
                placeholder="เช่น DM type 2, HTN, CKD stage 3"
              />
            </div>
            <div>
              <label className="block font-black mb-1">
                Advance Care Plan (ACP)
              </label>
              <input
                className="nb-input"
                value={advanceCarePlan}
                onChange={(e) => setAdvanceCarePlan(e.target.value)}
                placeholder="เช่น No CPR / No ETT / ญาติรับทราบ (ลูกสาว)"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-black mb-1">Chief Complaint (CC)</label>
              <input
                className="nb-input"
                value={cc}
                onChange={(e) => setCc(e.target.value)}
                placeholder="เช่น ไข้สูง ไอเสมหะเขียว 2 วัน"
              />
            </div>
            <div>
              <label className="block font-black mb-1">Present Illness (PI)</label>
              <input
                className="nb-input"
                value={pi}
                onChange={(e) => setPi(e.target.value)}
                placeholder="สามารถเติมต่อในแท็บประวัติเต็มได้"
              />
            </div>
          </div>

          {peCount > 0 && (
            <div
              className="px-3 py-2 font-bold ink-on-color"
              style={{
                background: "var(--nb-green)",
                border: "1.5px solid #111",
              }}
            >
              ✓ นำเข้า Admission PE ({peCount} ระบบ)
              {homeMeds ? " + Home Meds" : ""}
              {initialWorkup ? " + Initial Workup" : ""} เรียบร้อยแล้ว
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="nb-btn px-4 py-2 font-bold"
              style={{ background: "var(--nb-surface)" }}
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="nb-btn px-5 py-2 font-black ink-on-color"
              style={{ background: "var(--nb-yellow)" }}
            >
              บันทึกเคสใหม่
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
