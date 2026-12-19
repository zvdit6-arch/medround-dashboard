"use client";

import { useState } from "react";
import {
  Archive,
  CheckSquare,
  ClipboardList,
  LayoutGrid,
  Link2,
  LogOut,
  Menu,
  Moon,
  Palette,
  Pill,
  Plus,
  Printer,
  Share2,
  Sun,
  Table2,
  Trash2,
  X,
} from "lucide-react";
import { WardRoom } from "@/types/clinical";

export type WorkspaceView = "overview" | "split" | "table";

interface TopBarProps {
  room: WardRoom;
  nickname: string;
  syncStatus: "cloud" | "local" | "syncing";
  activeView: WorkspaceView;
  nightMode: boolean;
  pendingTodoCount: number;
  archivedCount: number;
  trashCount: number;
  onChangeView: (view: WorkspaceView) => void;
  onToggleNight: () => void;
  onOpenWardTodos: () => void;
  onOpenDrugGuide: () => void;
  onOpenHandover: () => void;
  onPrintWardTable: () => void;
  onOpenNewCase: () => void;
  onOpenTeamSettings: () => void;
  onOpenArchived: () => void;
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
  pendingTodoCount,
  archivedCount,
  trashCount,
  onChangeView,
  onToggleNight,
  onOpenWardTodos,
  onOpenDrugGuide,
  onOpenHandover,
  onPrintWardTable,
  onOpenNewCase,
  onOpenTeamSettings,
  onOpenArchived,
  onOpenTrash,
  onCopyInvite,
  onLeaveRoom,
}: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <header
        className="no-print sticky top-0 z-30 safe-top px-3 sm:px-4 pb-2.5 flex items-center justify-between gap-2"
        style={{
          background: "var(--nb-bg)",
          borderBottom: "2px solid var(--nb-border)",
        }}
      >
        {/* Brand + Room Info */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => onChangeView("overview")}
            className="px-2 py-1 font-black tracking-tight text-xs sm:text-sm uppercase ink-on-color cursor-pointer shrink-0"
            style={{
              background: "var(--nb-yellow)",
              border: "2px solid var(--nb-border)",
              boxShadow: "2px 2px 0 var(--nb-shadow)",
            }}
          >
            MEDROUND
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xs sm:text-sm truncate max-w-[130px] sm:max-w-[210px]">
                {room.name}
              </span>
              <button
                type="button"
                onClick={onCopyInvite}
                title="คัดลอกลิงก์เชิญเพื่อนร่วมสาย"
                className="hidden sm:inline-flex items-center gap-1 text-xs font-mono font-bold px-1.5 py-0.5 cursor-pointer"
                style={{
                  border: "2px solid var(--nb-border)",
                  background: "var(--nb-surface)",
                }}
              >
                {room.code}
                <Link2 className="w-3 h-3" />
              </button>
              <span
                className="inline-flex items-center gap-1 text-[10px] font-black px-1.5 py-0.5 ink-on-color shrink-0"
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
                <span className="hidden sm:inline">
                  {syncStatus === "cloud"
                    ? "LIVE SYNC"
                    : syncStatus === "syncing"
                      ? "SYNCING"
                      : "LOCAL"}
                </span>
              </span>
            </div>
            <div
              className="text-[11px] font-semibold truncate"
              style={{ color: "var(--nb-muted)" }}
            >
              {nickname}
            </div>
          </div>
        </div>

        {/* Desktop 3-View Switcher (hidden on mobile; mobile uses Bottom Nav) */}
        <nav className="hidden lg:flex items-center gap-1.5 text-xs font-bold">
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
                activeView === "split"
                  ? "var(--nb-yellow)"
                  : "var(--nb-surface)",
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
                activeView === "table"
                  ? "var(--nb-yellow)"
                  : "var(--nb-surface)",
            }}
          >
            <Table2 className="w-3.5 h-3.5" />
            <span>ตารางรวม (Print)</span>
          </button>
        </nav>

        {/* Desktop Action Buttons */}
        <div className="hidden lg:flex items-center gap-1.5 text-xs font-bold">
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
            {nightMode ? (
              <Sun className="w-3.5 h-3.5" />
            ) : (
              <Moon className="w-3.5 h-3.5" />
            )}
            <span className="hidden xl:inline">
              {nightMode ? "กลางวัน" : "เวรดึก"}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenDrugGuide}
            title="คู่มือยาเมด & Dose (94 รายการ)"
            className="nb-btn px-2 py-1.5 inline-flex items-center gap-1"
            style={{ background: "var(--nb-surface)" }}
          >
            <Pill className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">คู่มือยา</span>
          </button>

          <button
            type="button"
            onClick={onOpenWardTodos}
            title="งานค้างรวมทั้งวอร์ด"
            className="nb-btn px-2.5 py-1.5 inline-flex items-center gap-1"
            style={{
              background:
                pendingTodoCount > 0 ? "var(--nb-yellow)" : "var(--nb-surface)",
              color: pendingTodoCount > 0 ? "#111" : "var(--nb-ink)",
            }}
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>To-do</span>
            {pendingTodoCount > 0 && (
              <span className="font-mono font-black">{pendingTodoCount}</span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenHandover}
            className="nb-btn px-2.5 py-1.5 inline-flex items-center gap-1"
            style={{ background: "var(--nb-surface)" }}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>ส่งเวร LINE</span>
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
            onClick={onOpenArchived}
            title="เคสที่ D/C แล้ว"
            className="nb-btn px-2 py-1.5 inline-flex items-center gap-1"
            style={{
              background:
                archivedCount > 0 ? "var(--nb-amber)" : "var(--nb-surface)",
              color: archivedCount > 0 ? "#111" : "var(--nb-ink)",
            }}
          >
            <Archive className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">D/C</span>
            {archivedCount > 0 && (
              <span className="font-mono font-black">{archivedCount}</span>
            )}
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
            {trashCount > 0 && (
              <span className="font-mono font-black">{trashCount}</span>
            )}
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

        {/* Mobile Compact Actions (only + เคส & Menu drawer) */}
        <div className="flex lg:hidden items-center gap-1.5 text-xs font-black shrink-0">
          <button
            type="button"
            onClick={onOpenNewCase}
            className="nb-btn px-2.5 py-1.5 inline-flex items-center gap-1 ink-on-color whitespace-nowrap"
            style={{ background: "var(--nb-team-b)" }}
          >
            <Plus className="w-3.5 h-3.5" /> เคสใหม่
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="nb-btn p-1.5 relative"
            style={{ background: "var(--nb-surface)" }}
            aria-label="เมนูเพิ่มเติม"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <Menu className="w-4 h-4" />
            )}
            {trashCount > 0 && !mobileMenuOpen && (
              <span
                className="w-2.5 h-2.5 rounded-full absolute -top-1 -right-1"
                style={{
                  background: "var(--nb-red)",
                  border: "1.5px solid #111",
                }}
              />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Dropdown Menu Sheet */}
      {mobileMenuOpen && (
        <div
          className="no-print lg:hidden fixed inset-0 z-40 bg-black/50"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="nb-box m-3 mt-16 p-3 space-y-2 text-xs font-bold"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-current/20">
              <span className="font-black">
                ห้องสาย: <span className="font-mono">{room.code}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  onCopyInvite();
                  setMobileMenuOpen(false);
                }}
                className="nb-btn px-2.5 py-1 inline-flex items-center gap-1 ink-on-color"
                style={{ background: "var(--nb-yellow)" }}
              >
                <Link2 className="w-3.5 h-3.5" /> ก๊อปลิงก์เชิญ
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onOpenWardTodos();
                  setMobileMenuOpen(false);
                }}
                className="nb-btn py-2.5 px-3 inline-flex items-center justify-center gap-1.5 col-span-2"
                style={{
                  background:
                    pendingTodoCount > 0
                      ? "var(--nb-yellow)"
                      : "var(--nb-surface)",
                  color: pendingTodoCount > 0 ? "#111" : "var(--nb-ink)",
                }}
              >
                <CheckSquare className="w-4 h-4" /> งานค้างรวมทั้งวอร์ด (
                {pendingTodoCount})
              </button>

              <button
                type="button"
                onClick={() => {
                  onOpenDrugGuide();
                  setMobileMenuOpen(false);
                }}
                className="nb-btn py-2.5 px-3 inline-flex items-center justify-center gap-1.5 col-span-2 ink-on-color"
                style={{ background: "var(--nb-team-a)" }}
              >
                <Pill className="w-4 h-4" /> คู่มือยาเมด &amp; Dose (94 รายการ)
              </button>

              <button
                type="button"
                onClick={() => {
                  onOpenHandover();
                  setMobileMenuOpen(false);
                }}
                className="nb-btn py-2.5 px-3 inline-flex items-center justify-center gap-1.5"
                style={{ background: "var(--nb-surface)" }}
              >
                <Share2 className="w-4 h-4" /> ส่งเวร LINE
              </button>

              <button
                type="button"
                onClick={() => {
                  onOpenTeamSettings();
                  setMobileMenuOpen(false);
                }}
                className="nb-btn py-2.5 px-3 inline-flex items-center justify-center gap-1.5"
                style={{ background: "var(--nb-surface)" }}
              >
                <Palette className="w-4 h-4" /> จัดการสาย / สี
              </button>

              <button
                type="button"
                onClick={() => {
                  onToggleNight();
                  setMobileMenuOpen(false);
                }}
                className="nb-btn py-2.5 px-3 inline-flex items-center justify-center gap-1.5"
                style={{ background: "var(--nb-surface)" }}
              >
                {nightMode ? (
                  <>
                    <Sun className="w-4 h-4" /> โหมดกลางวัน
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4" /> โหมดเวรดึก
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  onPrintWardTable();
                  setMobileMenuOpen(false);
                }}
                className="nb-btn py-2.5 px-3 inline-flex items-center justify-center gap-1.5"
                style={{ background: "var(--nb-surface)" }}
              >
                <Printer className="w-4 h-4" /> Print ตารางรวม
              </button>

              <button
                type="button"
                onClick={() => {
                  onOpenArchived();
                  setMobileMenuOpen(false);
                }}
                className="nb-btn py-2.5 px-3 inline-flex items-center justify-center gap-1.5"
                style={{
                  background:
                    archivedCount > 0 ? "var(--nb-amber)" : "var(--nb-surface)",
                  color: archivedCount > 0 ? "#111" : "var(--nb-ink)",
                }}
              >
                <Archive className="w-4 h-4" /> เคส D/C ({archivedCount})
              </button>

              <button
                type="button"
                onClick={() => {
                  onOpenTrash();
                  setMobileMenuOpen(false);
                }}
                className="nb-btn py-2.5 px-3 inline-flex items-center justify-center gap-1.5"
                style={{
                  background:
                    trashCount > 0 ? "var(--nb-red)" : "var(--nb-surface)",
                  color: trashCount > 0 ? "#111" : "var(--nb-ink)",
                }}
              >
                <Trash2 className="w-4 h-4" /> ถังขยะ ({trashCount})
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLeaveRoom();
                }}
                className="nb-btn py-2.5 px-3 inline-flex items-center justify-center gap-1.5"
                style={{ background: "var(--nb-surface)" }}
              >
                <LogOut className="w-4 h-4" /> เปลี่ยนห้องสาย
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
