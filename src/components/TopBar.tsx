"use client";

import {
  ClipboardList,
  LayoutGrid,
  Link2,
  LogOut,
  Moon,
  Palette,
  Plus,
  Printer,
  Share2,
  Sun,
  Table2,
  Trash2,
} from "lucide-react";
import { WardRoom } from "@/types/clinical";

export type WorkspaceView = "overview" | "split" | "table";

interface TopBarProps {
  room: WardRoom;
  nickname: string;
  syncStatus: "cloud" | "local" | "syncing";
  activeView: WorkspaceView;
  nightMode: boolean;
  trashCount: number;
  onChangeView: (view: WorkspaceView) => void;
  onToggleNight: () => void;
  onOpenHandover: () => void;
  onPrintWardTable: () => void;
  onOpenNewCase: () => void;
  onOpenTeamSettings: () => void;
  onOpenTrash: () => void;
  onCopyInvite: () => void;
  onLeaveRoom: () => void;
}

export function TopBar({
  room,
  nickname,
  syncStatus,
  activeView,
  nightMode,
  trashCount,
  onChangeView,
  onToggleNight,
  onOpenHandover,
  onPrintWardTable,
  onOpenNewCase,
  onOpenTeamSettings,
  onOpenTrash,
  onCopyInvite,
  onLeaveRoom,
}: TopBarProps) {
  return (
    <header
      className="no-print sticky top-0 z-30 px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5"
      style={{
        background: "var(--nb-bg)",
        borderBottom: "2px solid var(--nb-border)",
      }}
    >
      {/* Brand + Room Info */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={() => onChangeView("overview")}
          className="px-2.5 py-1 font-black tracking-tight text-sm uppercase ink-on-color cursor-pointer shrink-0"
          style={{
            background: "var(--nb-yellow)",
            border: "2px solid var(--nb-border)",
            boxShadow: "2px 2px 0 var(--nb-shadow)",
          }}
        >
          MEDROUND
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-extrabold text-sm truncate max-w-[160px] sm:max-w-[220px]">
              {room.name}
            </span>
            <button
              type="button"
              onClick={onCopyInvite}
              title="คัดลอกลิงก์เชิญเพื่อนร่วมสาย"
              className="inline-flex items-center gap-1 text-xs font-mono font-bold px-1.5 py-0.5 cursor-pointer"
              style={{
                border: "2px solid var(--nb-border)",
                background: "var(--nb-surface)",
              }}
            >
              {room.code}
              <Link2 className="w-3 h-3" />
            </button>
            <span
              className="hidden md:inline-flex items-center gap-1 text-[11px] font-black px-1.5 py-0.5 ink-on-color"
              style={{
                background:
                  syncStatus === "cloud"
                    ? "var(--nb-green)"
                    : syncStatus === "syncing"
                      ? "var(--nb-amber)"
                      : "var(--nb-yellow)",
                border: "1.5px solid #111",
              }}
            >
              ●{" "}
              {syncStatus === "cloud"
                ? "LIVE SYNC"
                : syncStatus === "syncing"
                  ? "SYNCING"
                  : "LOCAL DEMO"}
            </span>
          </div>
          <div className="text-[11px] font-semibold" style={{ color: "var(--nb-muted)" }}>
            ผู้ใช้งาน: {nickname}
          </div>
        </div>
      </div>

      {/* 3-View Switcher */}
      <nav className="flex items-center gap-1.5 text-xs font-bold">
        <button
          type="button"
          onClick={() => onChangeView("overview")}
          className={`nb-btn px-2.5 py-1.5 inline-flex items-center gap-1.5 ${
            activeView === "overview" ? "ink-on-color" : ""
          }`}
          style={{
            background:
              activeView === "overview"
                ? "var(--nb-yellow)"
                : "var(--nb-surface)",
          }}
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>ภาพรวมวอร์ด</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeView("split")}
          className={`nb-btn px-2.5 py-1.5 inline-flex items-center gap-1.5 ${
            activeView === "split" ? "ink-on-color" : ""
          }`}
          style={{
            background:
              activeView === "split" ? "var(--nb-yellow)" : "var(--nb-surface)",
          }}
        >
          <ClipboardList className="w-3.5 h-3.5" />
          <span>ไส้ราวด์</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeView("table")}
          className={`nb-btn px-2.5 py-1.5 inline-flex items-center gap-1.5 ${
            activeView === "table" ? "ink-on-color" : ""
          }`}
          style={{
            background:
              activeView === "table" ? "var(--nb-yellow)" : "var(--nb-surface)",
          }}
        >
          <Table2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">ตารางรวม (Print)</span>
          <span className="sm:hidden">ตาราง</span>
        </button>
      </nav>

      {/* Action Buttons */}
      <div className="flex items-center gap-1.5 text-xs font-bold">
        <button
          type="button"
          onClick={onOpenTeamSettings}
          title="จัดการสายและสีประจำสาย"
          className="nb-btn px-2 py-1.5 inline-flex items-center gap-1"
          style={{ background: "var(--nb-surface)" }}
        >
          <Palette className="w-3.5 h-3.5" />
          <span className="hidden xl:inline">สีสาย</span>
        </button>

        <button
          type="button"
          onClick={onToggleNight}
          title={nightMode ? "สลับเป็นโหมดกลางวัน" : "สลับเป็นโหมดเวรดึก"}
          className="nb-btn px-2 py-1.5 inline-flex items-center gap-1"
          style={{ background: "var(--nb-surface)" }}
        >
          {nightMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          <span className="hidden xl:inline">
            {nightMode ? "กลางวัน" : "เวรดึก"}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenHandover}
          className="nb-btn px-2.5 py-1.5 inline-flex items-center gap-1"
          style={{ background: "var(--nb-surface)" }}
        >
          <Share2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">ส่งเวร LINE</span>
        </button>

        <button
          type="button"
          onClick={onPrintWardTable}
          title="Print ตารางแดชบอร์ดรวม (A4 แนวนอน)"
          className="nb-btn px-2 py-1.5 inline-flex items-center gap-1"
          style={{ background: "var(--nb-surface)" }}
        >
          <Printer className="w-3.5 h-3.5" />
          <span className="hidden xl:inline">Print ตาราง</span>
        </button>

        <button
          type="button"
          onClick={onOpenNewCase}
          className="nb-btn px-3 py-1.5 inline-flex items-center gap-1 ink-on-color"
          style={{ background: "var(--nb-team-b)" }}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>เคสใหม่</span>
        </button>

        <button
          type="button"
          onClick={onOpenTrash}
          title="ถังขยะ (เคสที่เผลอลบ)"
          className="nb-btn px-2 py-1.5 inline-flex items-center gap-1"
          style={{
            background: trashCount > 0 ? "var(--nb-red)" : "var(--nb-surface)",
            color: trashCount > 0 ? "#111" : "var(--nb-ink)",
          }}
        >
          <Trash2 className="w-3.5 h-3.5" />
          {trashCount > 0 && <span className="font-mono font-black">{trashCount}</span>}
        </button>

        <button
          type="button"
          onClick={onLeaveRoom}
          title="เปลี่ยนห้องสาย"
          className="nb-btn p-1.5"
          style={{ background: "var(--nb-surface)" }}
        >
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
}
