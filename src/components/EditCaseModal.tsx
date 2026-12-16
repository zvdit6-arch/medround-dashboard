"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import {
  AcuityLevel,
  CodeStatus,
  PatientCase,
  TeamConfig,
} from "@/types/clinical";

interface EditCaseModalProps {
  patient: PatientCase;
  teams: TeamConfig[];
  onClose: () => void;
  onSave: (updated: PatientCase) => void;
}

export function EditCaseModal({
  patient,
  teams,
  onClose,
  onSave,
}: EditCaseModalProps) {
  const [bedNumber, setBedNumber] = useState(patient.bedNumber);
  const [team, setTeam] = useState(patient.team);
  const [alias, setAlias] = useState(patient.alias);
  const [hn, setHn] = useState(patient.hn || "");
  const [age, setAge] = useState(String(patient.age || ""));
  const [sex, setSex] = useState<"M" | "F">(patient.sex);
  const [ward, setWard] = useState(patient.ward);
  const [admitDate, setAdmitDate] = useState(patient.admitDate);
  const [acuity, setAcuity] = useState<AcuityLevel>(patient.acuity);
  const [codeStatus, setCodeStatus] = useState<CodeStatus>(patient.codeStatus);
  const [advanceCarePlan, setAdvanceCarePlan] = useState(
    patient.advanceCarePlan || ""
  );
  const [allergies, setAllergies] = useState(patient.allergies);
  const [ownerName, setOwnerName] = useState(patient.ownerName);
  const [underlying, setUnderlying] = useState(patient.underlying);
  const [diagnosis, setDiagnosis] = useState(patient.diagnosis);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!bedNumber.trim() || !alias.trim()) return;

    onSave({
      ...patient,
      bedNumber: bedNumber.trim(),
      team,
      alias: alias.trim(),
      hn: hn.trim() || undefined,
      age: Number.parseInt(age, 10) || 0,
      sex,
      ward: ward.trim(),
      admitDate,
      acuity,
      codeStatus,
      advanceCarePlan: advanceCarePlan.trim() || undefined,
      allergies: allergies.trim() || "NKDA",
      ownerName: ownerName.trim(),
      underlying: underlying.trim(),
      diagnosis: diagnosis.trim(),
    });
    onClose();
  }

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
          <h2 className="font-black text-sm uppercase">
            แก้ไขข้อมูลคนไข้ — BED {patient.bedNumber}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="nb-btn p-1 bg-white text-black"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-black mb-1">เลขเตียง *</label>
              <input
                className="nb-input font-mono font-bold"
                value={bedNumber}
                onChange={(e) => setBedNumber(e.target.value)}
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

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-black mb-1">Allergies (แพ้ยา)</label>
              <input
                className="nb-input font-semibold"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="NKDA หรือ Penicillin (Rash)"
              />
            </div>
            <div>
              <label className="block font-black mb-1">เจ้าของเคส</label>
              <input
                className="nb-input"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
              />
            </div>
            <div>
              <label className="block font-black mb-1">วอร์ด</label>
              <input
                className="nb-input"
                value={ward}
                onChange={(e) => setWard(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block font-black mb-1">
              Advance Care Plan (ACP)
            </label>
            <input
              className="nb-input font-semibold"
              value={advanceCarePlan}
              onChange={(e) => setAdvanceCarePlan(e.target.value)}
              placeholder="เช่น No CPR, No ETT, No inotrope, Family meeting 16 ธ.ค. (ลูกสาวตัดสินใจ)"
            />
          </div>

          <div>
            <label className="block font-black mb-1">Primary Diagnosis (Dx)</label>
            <input
              className="nb-input font-bold"
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
            />
          </div>

          <div>
            <label className="block font-black mb-1">Underlying Diseases (U/D)</label>
            <textarea
              rows={2}
              className="nb-input"
              value={underlying}
              onChange={(e) => setUnderlying(e.target.value)}
            />
          </div>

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
              className="nb-btn px-5 py-2 font-black inline-flex items-center gap-1.5 ink-on-color"
              style={{ background: "var(--nb-green)" }}
            >
              <Check className="w-4 h-4" /> บันทึกการแก้ไข
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
