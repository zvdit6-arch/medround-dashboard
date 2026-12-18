"use client";

import { useEffect, useState } from "react";
import { ShieldAlert, Sparkles, Users } from "lucide-react";
import { WardRoom } from "@/types/clinical";

interface RoomGateModalProps {
  supabaseReady: boolean;
  onEnterRoom: (room: WardRoom, nickname: string) => void;
  onEnterDemo: (nickname: string) => void;
}

export function RoomGateModal({
  supabaseReady,
  onEnterRoom,
  onEnterDemo,
}: RoomGateModalProps) {
  const [tab, setTab] = useState<"join" | "create">("join");
  const [nickname, setNickname] = useState("นศพ.ดิว");
  const [code, setCode] = useState("MED-4M");
  const [name, setName] = useState("อายุรกรรมชาย 4");
  const [pin, setPin] = useState("1234");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get("room");
    if (roomParam) {
      setCode(roomParam.toUpperCase());
      setTab("join");
    }
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!nickname.trim()) {
      setError("กรุณากรอกชื่อเล่นก่อนเข้าห้องสาย");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: tab,
          code: code.trim().toUpperCase(),
          name: name.trim(),
          pin: pin.trim(),
          nickname: nickname.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "ไม่สามารถเข้าห้องได้");
        return;
      }
      onEnterRoom(data.room as WardRoom, nickname.trim());
    } catch {
      setError("เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="nb-box max-w-lg w-full overflow-hidden">
        {/* Header */}
        <div
          className="px-5 py-4 flex items-center justify-between ink-on-color"
          style={{
            background: "var(--nb-yellow)",
            borderBottom: "2px solid var(--nb-border)",
          }}
        >
          <div>
            <h1 className="font-black text-xl tracking-tight">MEDROUND</h1>
            <p className="text-xs font-bold">
              Dashboard จดเคสเมด · ประวัติเต็ม · ไส้ราวด์ · ส่งเวรร่วมกับสาย
            </p>
          </div>
          <span
            className="text-xs font-mono font-black px-2 py-1 bg-white text-black"
            style={{ border: "2px solid #111" }}
          >
            {supabaseReady ? "CLOUD READY" : "LOCAL MODE"}
          </span>
        </div>

        <div className="p-5 space-y-4">
          {/* Quick Demo CTA */}
          <div
            className="p-3.5 flex flex-wrap items-center justify-between gap-3"
            style={{
              background: "var(--nb-bg)",
              border: "2px solid var(--nb-border)",
            }}
          >
            <div className="space-y-0.5">
              <div className="text-xs font-black flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> ทดลองใช้งานทันที (Demo Ward)
              </div>
              <p className="text-xs" style={{ color: "var(--nb-muted)" }}>
                มีเคสเมดตัวอย่าง 6 เตียง แยกสาย A/B/C พร้อมประวัติเต็มและไส้ราวด์
              </p>
            </div>
            <button
              type="button"
              onClick={() => onEnterDemo(nickname)}
              className="nb-btn px-3.5 py-2 text-xs font-black ink-on-color shrink-0"
              style={{ background: "var(--nb-team-b)" }}
            >
              เข้า DEMO WARD →
            </button>
          </div>

          {/* Join / Create Tabs */}
          <div className="grid grid-cols-2 gap-2 text-xs font-black">
            <button
              type="button"
              onClick={() => {
                setTab("join");
                setError("");
              }}
              className={`nb-btn py-2 flex items-center justify-center gap-1.5 ${
                tab === "join" ? "ink-on-color" : ""
              }`}
              style={{
                background:
                  tab === "join" ? "var(--nb-yellow)" : "var(--nb-surface)",
              }}
            >
              <Users className="w-3.5 h-3.5" /> เข้าร่วมห้องสาย
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("create");
                setError("");
              }}
              className={`nb-btn py-2 flex items-center justify-center gap-1.5 ${
                tab === "create" ? "ink-on-color" : ""
              }`}
              style={{
                background:
                  tab === "create" ? "var(--nb-yellow)" : "var(--nb-surface)",
              }}
            >
              + สร้างห้องสายใหม่
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-black mb-1">
                ชื่อเล่นของคุณ (แสดงเป็นเจ้าของเคส / ผู้บันทึก)
              </label>
              <input
                className="nb-input font-semibold"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="เช่น นศพ.ดิว, Extern ป่าน"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-black mb-1">
                  รหัสห้องสาย (Room Code)
                </label>
                <input
                  className="nb-input font-mono font-bold uppercase"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="MED-4M"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-black mb-1">
                  PIN ห้อง (4–6 หลัก)
                </label>
                <input
                  type="password"
                  className="nb-input font-mono font-bold"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="1234"
                  required
                />
              </div>
            </div>

            {tab === "create" && (
              <div>
                <label className="block text-xs font-black mb-1">
                  ชื่อวอร์ด / ชื่อห้อง
                </label>
                <input
                  className="nb-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="เช่น อายุรกรรมชาย 4, Med Ward 7"
                />
              </div>
            )}

            {error && (
              <div
                className="p-2.5 text-xs font-bold ink-on-color"
                style={{
                  background: "var(--nb-red)",
                  border: "2px solid #111",
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="nb-btn w-full py-2.5 text-xs font-black uppercase ink-on-color disabled:opacity-60"
              style={{ background: "var(--nb-yellow)" }}
            >
              {submitting
                ? "กำลังเชื่อมต่อ..."
                : tab === "join"
                  ? "เข้าห้องสายเลย"
                  : "สร้างห้องสายและเข้าใช้งาน"}
            </button>
          </form>

          {/* PDPA Notice */}
          <div
            className="p-3 text-xs flex items-start gap-2"
            style={{
              background: "var(--nb-bg)",
              border: "2px dashed var(--nb-border)",
              color: "var(--nb-muted)",
            }}
          >
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              <strong>PDPA Safety:</strong> แนะนำให้กรอกเฉพาะ{" "}
              <strong>เลขเตียง + ชื่อย่อ + อายุ/เพศ</strong> ไม่ควรกรอกชื่อ-นามสกุลจริง
              เลขบัตรประชาชน หรือ HN เต็มเมื่อใช้งานผ่าน Cloud Sync
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
