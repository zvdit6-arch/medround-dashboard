"use client";

import { useEffect, useState } from "react";
import { AcuityLevel, PatientCase, TeamConfig } from "@/types/clinical";
import { useWardRoom } from "@/hooks/useWardRoom";
import { createId, formatCaseForLine, getTeamConfig, todayISO } from "@/lib/clinical-utils";
import { RoomGateModal } from "@/components/RoomGateModal";
import { TopBar, WorkspaceView } from "@/components/TopBar";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { WardOverviewView } from "@/components/WardOverviewView";
import { CaseSidebar } from "@/components/CaseSidebar";
import { CaseDetailView, DetailTab } from "@/components/CaseDetailView";
import { WardTableView } from "@/components/WardTableView";
import { NewCaseModal } from "@/components/NewCaseModal";
import { HandoverModal } from "@/components/HandoverModal";
import { TeamSettingsModal } from "@/components/TeamSettingsModal";
import { ArchivedModal } from "@/components/ArchivedModal";
import { TrashModal } from "@/components/TrashModal";
import { WardTodosModal } from "@/components/WardTodosModal";
import { DrugGuideModal } from "@/components/DrugGuideModal";
import { PrintViews } from "@/components/PrintViews";

export default function HomePage() {
  const {
    room,
    nickname,
    cases,
    teams,
    loading,
    syncStatus,
    syncError,
    supabaseReady,
    enterRoom,
    enterDemoWard,
    leaveRoom,
    addCase,
    updateCase,
    moveToTrash,
    restoreFromTrash,
    permanentlyDeleteCase,
    emptyTrash,
    updateTeams,
  } = useWardRoom();

  const [activeView, setActiveView] = useState<WorkspaceView>("overview");
  const [teamFilter, setTeamFilter] = useState<string>("ALL");
  const [acuityFilter, setAcuityFilter] = useState<
    "ALL" | AcuityLevel | "MINE"
  >("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DetailTab>("history");
  const [nightMode, setNightMode] = useState(false);

  const [showNewCase, setShowNewCase] = useState(false);
  const [showHandover, setShowHandover] = useState(false);
  const [showTeamSettings, setShowTeamSettings] = useState(false);
  const [showArchivedModal, setShowArchivedModal] = useState(false);
  const [showWardTodos, setShowWardTodos] = useState(false);
  const [showDrugGuide, setShowDrugGuide] = useState(false);
  const [showTrash, setShowTrash] = useState(false);
  const [printMode, setPrintMode] = useState<"single" | "ward">("ward");
  const [toast, setToast] = useState<string | null>(null);

  // Sync night mode class on body
  useEffect(() => {
    try {
      const saved = localStorage.getItem("medround_night_mode");
      if (saved === "1") {
        setNightMode(true);
        document.body.classList.add("night");
      }
    } catch {
      // ignore
    }
  }, []);

  function toggleNightMode() {
    setNightMode((prev) => {
      const next = !prev;
      document.body.classList.toggle("night", next);
      try {
        localStorage.setItem("medround_night_mode", next ? "1" : "0");
      } catch {
        // ignore
      }
      return next;
    });
  }

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  }

  function handleSaveTeams(nextTeams: TeamConfig[], deletedTeamId?: string) {
    updateTeams(nextTeams);
    if (deletedTeamId) {
      const fallbackTeamId = nextTeams[0]?.id || "A";
      cases
        .filter((c) => c.team === deletedTeamId)
        .forEach((c) => {
          updateCase({ ...c, team: fallbackTeamId });
        });
      if (teamFilter === deletedTeamId) {
        setTeamFilter("ALL");
      }
      showToast(`ลบสาย ${deletedTeamId} แล้ว (ย้ายเคสไป ${getTeamConfig(nextTeams, fallbackTeamId).label})`);
    }
  }

  const visibleCases = cases.filter((c) => !c.deletedAt);
  const activeCases = visibleCases.filter((c) => !c.isArchived);
  const archivedCases = visibleCases.filter((c) => c.isArchived);
  const trashedCases = cases.filter((c) => Boolean(c.deletedAt));
  const pendingTodoCount = activeCases.reduce(
    (sum, pt) => sum + pt.todos.filter((t) => !t.completed).length,
    0
  );

  // Ensure a valid selected case when in Split View (prefer active non-D/C cases)
  const selectedCase =
    visibleCases.find((c) => c.id === selectedId) ||
    activeCases[0] ||
    null;

  function openBedInSplit(id: string) {
    setSelectedId(id);
    setActiveView("split");
  }

  async function handleCopyCase(patient: PatientCase) {
    const text = formatCaseForLine(patient, {
      includeLabs: true,
      includeHistory: true,
    });
    try {
      await navigator.clipboard.writeText(text);
      showToast(`คัดลอกไส้ราวด์ Bed ${patient.bedNumber} ลง Clipboard แล้ว`);
    } catch {
      showToast("ไม่สามารถคัดลอกได้ กรุณาคัดลอกผ่านหน้าส่งเวร");
    }
  }

  async function handleCopyInvite() {
    if (!room || typeof window === "undefined") return;
    const url = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(room.code)}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast(
        `คัดลอกลิงก์เชิญห้อง ${room.code} แล้ว (ส่ง PIN ให้เพื่อนแยกต่างหาก)`
      );
    } catch {
      showToast(`รหัสห้องสาย: ${room.code}`);
    }
  }

  function triggerPrint(mode: "single" | "ward", targetCase?: PatientCase) {
    if (targetCase) setSelectedId(targetCase.id);
    setPrintMode(mode);
    setTimeout(() => {
      window.print();
    }, 80);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="nb-box px-6 py-4 font-black text-sm">
          กำลังโหลด MEDROUND...
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <RoomGateModal
        supabaseReady={supabaseReady}
        onEnterRoom={enterRoom}
        onEnterDemo={enterDemoWard}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col pb-20 lg:pb-0">
      <TopBar
        room={room}
        nickname={nickname}
        syncStatus={syncStatus}
        activeView={activeView}
        nightMode={nightMode}
        pendingTodoCount={pendingTodoCount}
        archivedCount={archivedCases.length}
        trashCount={trashedCases.length}
        onChangeView={setActiveView}
        onToggleNight={toggleNightMode}
        onOpenWardTodos={() => setShowWardTodos(true)}
        onOpenDrugGuide={() => setShowDrugGuide(true)}
        onOpenHandover={() => setShowHandover(true)}
        onPrintWardTable={() => triggerPrint("ward")}
        onOpenNewCase={() => setShowNewCase(true)}
        onOpenTeamSettings={() => setShowTeamSettings(true)}
        onOpenArchived={() => setShowArchivedModal(true)}
        onOpenTrash={() => setShowTrash(true)}
        onCopyInvite={handleCopyInvite}
        onLeaveRoom={leaveRoom}
      />

      {syncError && (
        <div
          className="no-print px-4 py-2 text-xs font-black ink-on-color text-center"
          style={{
            background: "var(--nb-red)",
            borderBottom: "2px solid var(--nb-border)",
          }}
        >
          ⚠️ {syncError}
        </div>
      )}

      {activeView === "overview" && (
        <WardOverviewView
          cases={visibleCases}
          teams={teams}
          nickname={nickname}
          teamFilter={teamFilter}
          acuityFilter={acuityFilter}
          searchQuery={searchQuery}
          onChangeTeamFilter={setTeamFilter}
          onChangeAcuityFilter={setAcuityFilter}
          onChangeSearch={setSearchQuery}
          onSelectCase={openBedInSplit}
          onOpenNewCase={() => setShowNewCase(true)}
          onOpenTeamSettings={() => setShowTeamSettings(true)}
        />
      )}

      {activeView === "split" && (
        <main className="no-print flex-1 grid grid-cols-1 lg:grid-cols-12 min-w-0">
          <CaseSidebar
            cases={activeCases}
            teams={teams}
            selectedId={selectedCase?.id || null}
            teamFilter={teamFilter}
            searchQuery={searchQuery}
            onSelect={setSelectedId}
            onChangeTeamFilter={setTeamFilter}
            onChangeSearch={setSearchQuery}
          />
          <CaseDetailView
            patient={selectedCase}
            allCases={activeCases}
            teams={teams}
            nickname={nickname}
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            onSelectCase={setSelectedId}
            onBackToOverview={() => setActiveView("overview")}
            onUpdate={updateCase}
            onDelete={(id) => {
              moveToTrash(id);
              showToast("ย้ายเคสไปที่ถังขยะแล้ว (กู้คืนได้จากปุ่มถังขยะด้านบน)");
            }}
            onCopyCase={handleCopyCase}
            onPrintCase={(pt) => triggerPrint("single", pt)}
          />
        </main>
      )}

      {activeView === "table" && (
        <WardTableView
          cases={visibleCases}
          teams={teams}
          teamFilter={teamFilter}
          onChangeTeamFilter={setTeamFilter}
          onSelectCase={openBedInSplit}
          onPrintTable={() => triggerPrint("ward")}
          onOpenTeamSettings={() => setShowTeamSettings(true)}
        />
      )}

      {/* Modals */}
      {showNewCase && (
        <NewCaseModal
          roomId={room.id}
          teams={teams}
          defaultWard={room.name}
          defaultOwner={nickname}
          onClose={() => setShowNewCase(false)}
          onCreate={(newCase) => {
            addCase(newCase);
            setSelectedId(newCase.id);
            setActiveView("split");
            setActiveTab("history");
            showToast(
              `รับเคส Bed ${newCase.bedNumber} (${getTeamConfig(teams, newCase.team).label}) เรียบร้อย`
            );
          }}
        />
      )}

      {showHandover && (
        <HandoverModal
          cases={visibleCases}
          teams={teams}
          roomName={room.name}
          nickname={nickname}
          initialTeam={teamFilter}
          onClose={() => setShowHandover(false)}
        />
      )}

      {showTeamSettings && (
        <TeamSettingsModal
          teams={teams}
          cases={visibleCases}
          onSaveTeams={handleSaveTeams}
          onClose={() => setShowTeamSettings(false)}
        />
      )}

      {showArchivedModal && (
        <ArchivedModal
          archivedCases={archivedCases}
          teams={teams}
          onInspect={(id) => {
            setSelectedId(id);
            setActiveView("split");
          }}
          onRestore={(id) => {
            const target = archivedCases.find((c) => c.id === id);
            if (target) {
              updateCase({ ...target, isArchived: false });
              showToast(`กู้คืน Bed ${target.bedNumber} กลับเข้าวอร์ดแล้ว`);
            }
          }}
          onMoveToTrash={(id) => {
            moveToTrash(id);
            showToast("ย้ายเคสไปที่ถังขยะแล้ว");
          }}
          onClose={() => setShowArchivedModal(false)}
        />
      )}

      {showWardTodos && (
        <WardTodosModal
          activeCases={activeCases}
          teams={teams}
          nickname={nickname}
          initialTeam={teamFilter}
          onToggleTodo={(patient, todoId) => {
            updateCase({
              ...patient,
              todos: patient.todos.map((t) =>
                t.id === todoId ? { ...t, completed: !t.completed } : t
              ),
            });
          }}
          onOpenCase={(id) => {
            setSelectedId(id);
            setActiveView("split");
            setActiveTab("todo");
          }}
          onClose={() => setShowWardTodos(false)}
        />
      )}

      {showDrugGuide && (
        <DrugGuideModal
          selectedCase={selectedCase}
          onAddToCase={(preset) => {
            if (!selectedCase) return;
            updateCase({
              ...selectedCase,
              medications: [
                {
                  id: createId("med"),
                  name: preset.name,
                  dose: preset.dose,
                  route: preset.route,
                  frequency: preset.frequency,
                  category: preset.category,
                  startDate: todayISO(),
                  plannedDays: preset.plannedDays,
                  isActive: true,
                  note: preset.note,
                },
                ...selectedCase.medications,
              ],
            });
            showToast(`เพิ่ม ${preset.name} เข้า Bed ${selectedCase.bedNumber} แล้ว`);
          }}
          onClose={() => setShowDrugGuide(false)}
        />
      )}

      {showTrash && (
        <TrashModal
          trashedCases={trashedCases}
          teams={teams}
          onRestore={(id) => {
            restoreFromTrash(id);
            showToast("กู้คืนเคสกลับเข้าวอร์ดแล้ว");
          }}
          onPermanentDelete={(id) => {
            permanentlyDeleteCase(id);
            showToast("ลบเคสถาวรแล้ว");
          }}
          onEmptyTrash={() => {
            emptyTrash();
            showToast("ล้างถังขยะทั้งหมดแล้ว");
          }}
          onClose={() => setShowTrash(false)}
        />
      )}

      {/* Print-Only Layouts */}
      <PrintViews
        mode={printMode}
        roomName={room.name}
        teams={teams}
        teamFilter={teamFilter}
        singleCase={selectedCase}
        cases={visibleCases}
      />

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav
        activeView={activeView}
        onChangeView={setActiveView}
      />

      {/* Toast */}
      {toast && (
        <div
          className="no-print fixed bottom-20 lg:bottom-4 right-4 z-50 px-4 py-2 text-xs font-black ink-on-color"
          style={{
            background: "var(--nb-yellow)",
            border: "2px solid var(--nb-border)",
            boxShadow: "3px 3px 0 var(--nb-shadow)",
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
