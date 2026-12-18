"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PatientCase, TeamConfig, WardRoom } from "@/types/clinical";
import { createSeedCases } from "@/lib/seed-data";
import { isSupabaseConfigured } from "@/lib/supabase";
import { createUUID, DEFAULT_TEAMS, sortCasesByBed } from "@/lib/clinical-utils";

const SESSION_KEY = "medround_session_v1";
const LOCAL_CASES_PREFIX = "medround_cases_v1_";
const LOCAL_TEAMS_PREFIX = "medround_teams_v1_";

interface SavedSession {
  room: WardRoom;
  nickname: string;
}

interface DbPatientRow {
  id: string;
  room_id: string;
  bed_number: string;
  ward: string;
  team: PatientCase["team"];
  alias: string;
  age: number | null;
  sex: "M" | "F";
  admit_date: string;
  acuity: PatientCase["acuity"];
  owner_name: string;
  is_archived: boolean;
  data: Partial<PatientCase>;
  updated_by: string;
  updated_at: string;
}

function rowToPatientCase(row: DbPatientRow): PatientCase {
  const d = row.data || {};
  return {
    id: row.id,
    roomId: row.room_id,
    bedNumber: row.bed_number,
    ward: row.ward || "",
    team: row.team || "A",
    hn: d.hn || "",
    alias: row.alias,
    age: row.age ?? 0,
    sex: row.sex || "M",
    admitDate: row.admit_date,
    underlying: d.underlying || "",
    diagnosis: d.diagnosis || "",
    codeStatus: d.codeStatus || "full_code",
    advanceCarePlan: d.advanceCarePlan || "",
    allergies: d.allergies || "NKDA",
    acuity: row.acuity || "stable",
    ownerName: row.owner_name || "",
    isArchived: row.is_archived ?? false,
    deletedAt: d.deletedAt || undefined,
    admissionHistory: d.admissionHistory || {
      cc: "",
      pi: "",
      pastHistory: "",
      homeMeds: "",
      socialHistory: "",
      admissionPE: {
        ga: "",
        vitals: "",
        heent: "",
        heart: "",
        lungs: "",
        abdomen: "",
        extremities: "",
        neuro: "",
      },
      initialWorkup: "",
    },
    problems: d.problems || [],
    medications: d.medications || [],
    dailyProgress: d.dailyProgress || [],
    labs: d.labs || [],
    todos: d.todos || [],
    notes: d.notes || "",
    updatedBy: row.updated_by || "",
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}

function patientCaseToRow(c: PatientCase) {
  return {
    id: c.id,
    room_id: c.roomId,
    bed_number: c.bedNumber,
    ward: c.ward,
    team: c.team,
    alias: c.alias,
    age: c.age,
    sex: c.sex,
    admit_date: c.admitDate,
    acuity: c.acuity,
    owner_name: c.ownerName,
    is_archived: c.isArchived,
    data: {
      hn: c.hn || "",
      deletedAt: c.deletedAt || "",
      underlying: c.underlying,
      diagnosis: c.diagnosis,
      codeStatus: c.codeStatus,
      advanceCarePlan: c.advanceCarePlan || "",
      allergies: c.allergies,
      admissionHistory: c.admissionHistory,
      problems: c.problems,
      medications: c.medications,
      dailyProgress: c.dailyProgress,
      labs: c.labs,
      todos: c.todos,
      notes: c.notes || "",
    },
    updated_by: c.updatedBy,
    updated_at: c.updatedAt,
  };
}

export function useWardRoom() {
  const [room, setRoom] = useState<WardRoom | null>(null);
  const [nickname, setNickname] = useState<string>("");
  const [cases, setCases] = useState<PatientCase[]>([]);
  const [teams, setTeams] = useState<TeamConfig[]>(DEFAULT_TEAMS);
  const [loading, setLoading] = useState<boolean>(true);
  const [syncStatus, setSyncStatus] = useState<"cloud" | "local" | "syncing">("local");
  const [syncError, setSyncError] = useState<string | null>(null);

  // Debounce & echo-suppression refs (prevents typing stutter/cursor jump)
  const pendingTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );
  const pendingPayloadsRef = useRef<Map<string, PatientCase>>(new Map());
  const localMutationAtRef = useRef<Map<string, number>>(new Map());
  const nicknameRef = useRef<string>("");

  useEffect(() => {
    nicknameRef.current = nickname;
  }, [nickname]);

  // Restore saved session on mount (prefer verified HttpOnly server cookie for cloud rooms)
  useEffect(() => {
    let cancelled = false;
    async function restore() {
      try {
        const res = await fetch("/api/rooms", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (!cancelled && data.session && data.room) {
            setRoom(data.room as WardRoom);
            setNickname(data.session.nickname || "ผู้ใช้");
            if (Array.isArray(data.teams) && data.teams.length > 0) {
              setTeams(data.teams as TeamConfig[]);
            }
            setLoading(false);
            return;
          }
        }
      } catch {
        // ignore network error and check localStorage for Demo Mode
      }

      // Fallback: restore Local Demo Mode session from localStorage
      try {
        const raw = localStorage.getItem(SESSION_KEY);
        if (raw && !cancelled) {
          const parsed = JSON.parse(raw) as SavedSession;
          if (parsed.room && parsed.nickname && parsed.room.mode === "local") {
            setRoom(parsed.room);
            setNickname(parsed.nickname);
          }
        }
      } catch {
        // ignore
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    restore();
    return () => {
      cancelled = true;
    };
  }, []);

  // Load local teams for Local Demo mode
  useEffect(() => {
    if (!room || room.mode === "cloud") return;
    try {
      const raw = localStorage.getItem(`${LOCAL_TEAMS_PREFIX}${room.code}`);
      if (raw) {
        const parsed = JSON.parse(raw) as TeamConfig[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setTeams(parsed);
          return;
        }
      }
    } catch {
      // ignore
    }
    setTeams(DEFAULT_TEAMS);
  }, [room]);

  const updateTeams = useCallback(
    async (nextTeams: TeamConfig[]) => {
      if (nextTeams.length === 0) return;
      setTeams(nextTeams);
      if (room) {
        try {
          localStorage.setItem(
            `${LOCAL_TEAMS_PREFIX}${room.code}`,
            JSON.stringify(nextTeams)
          );
        } catch {
          // ignore
        }

        if (room.mode === "cloud") {
          try {
            await fetch("/api/rooms", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ teams: nextTeams }),
            });
          } catch {
            // ignore
          }
        }
      }
    },
    [room]
  );

  // Load & sync room cases via secure server API (cloud) or localStorage (local)
  useEffect(() => {
    if (!room) {
      setCases([]);
      return;
    }

    if (room.mode === "cloud") {
      setSyncStatus("syncing");
      let cancelled = false;

      async function fetchCloudState(isInitial = false) {
        if (typeof document !== "undefined" && document.hidden && !isInitial) {
          return;
        }
        try {
          const res = await fetch("/api/patients", { cache: "no-store" });
          if (cancelled) return;
          if (res.status === 401) {
            setSyncError("Session หมดอายุ กรุณาเข้าห้องสายด้วย PIN ใหม่อีกครั้ง");
            setRoom(null);
            return;
          }
          if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            setSyncError(errData.error || "โหลดข้อมูลไม่สำเร็จ");
            return;
          }
          const payload = await res.json();
          const incomingList = (payload.patients as DbPatientRow[]).map(
            rowToPatientCase
          );

          if (Array.isArray(payload.teams) && payload.teams.length > 0) {
            setTeams(payload.teams as TeamConfig[]);
          }

          setCases((prev) => {
            if (isInitial) return sortCasesByBed(incomingList);
            // Merge safely without overwriting any case currently being typed on
            const prevMap = new Map(prev.map((c) => [c.id, c]));
            const merged: PatientCase[] = [];
            const seen = new Set<string>();

            for (const inc of incomingList) {
              seen.add(inc.id);
              const local = prevMap.get(inc.id);
              const isTyping = pendingTimersRef.current.has(inc.id);
              const lastLocalAt = localMutationAtRef.current.get(inc.id) || 0;
              const isRecentOwn =
                Date.now() - lastLocalAt < 2500 &&
                inc.updatedBy === nicknameRef.current;

              if (local && (isTyping || isRecentOwn)) {
                merged.push(local);
              } else if (
                local &&
                local.updatedAt &&
                inc.updatedAt &&
                new Date(inc.updatedAt).getTime() <
                  new Date(local.updatedAt).getTime()
              ) {
                merged.push(local);
              } else {
                merged.push(inc);
              }
            }

            // Keep any unsent newly created optimistic cases
            for (const local of prev) {
              if (!seen.has(local.id) && pendingTimersRef.current.has(local.id)) {
                merged.push(local);
              }
            }

            return sortCasesByBed(merged);
          });

          setSyncStatus("cloud");
          setSyncError(null);
        } catch {
          if (!cancelled && isInitial) {
            setSyncError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
          }
        }
      }

      fetchCloudState(true);
      const interval = setInterval(() => fetchCloudState(false), 6000);

      const handleVisibility = () => {
        if (!document.hidden) fetchCloudState(false);
      };
      document.addEventListener("visibilitychange", handleVisibility);

      return () => {
        cancelled = true;
        clearInterval(interval);
        document.removeEventListener("visibilitychange", handleVisibility);
        pendingTimersRef.current.forEach((timer, id) => {
          clearTimeout(timer);
          const pendingCase = pendingPayloadsRef.current.get(id);
          if (pendingCase) {
            fetch("/api/patients", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ row: patientCaseToRow(pendingCase) }),
              keepalive: true,
            });
          }
        });
        pendingTimersRef.current.clear();
        pendingPayloadsRef.current.clear();
      };
    }

    // Local / Demo Mode
    setSyncStatus("local");
    try {
      const storageKey = `${LOCAL_CASES_PREFIX}${room.code}`;
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        setCases(sortCasesByBed(JSON.parse(raw) as PatientCase[]));
      } else {
        const seeded = sortCasesByBed(createSeedCases(room.id));
        localStorage.setItem(storageKey, JSON.stringify(seeded));
        setCases(seeded);
      }
    } catch {
      setCases(sortCasesByBed(createSeedCases(room.id)));
    }
  }, [room]);

  const persistLocal = useCallback(
    (nextCases: PatientCase[]) => {
      if (!room) return;
      try {
        localStorage.setItem(
          `${LOCAL_CASES_PREFIX}${room.code}`,
          JSON.stringify(nextCases)
        );
      } catch {
        // ignore quota errors
      }
    },
    [room]
  );

  const enterRoom = useCallback((nextRoom: WardRoom, nextNickname: string) => {
    setRoom(nextRoom);
    setNickname(nextNickname);
    try {
      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ room: nextRoom, nickname: nextNickname })
      );
    } catch {
      // ignore
    }
  }, []);

  const enterDemoWard = useCallback(
    (nextNickname: string) => {
      const demoRoom: WardRoom = {
        id: "local-MED-4M",
        code: "MED-4M",
        name: "อายุรกรรมชาย 4 (Demo Ward)",
        mode: "local",
      };
      enterRoom(demoRoom, nextNickname.trim() || "นศพ.ดิว");
    },
    [enterRoom]
  );

  const leaveRoom = useCallback(async () => {
    setRoom(null);
    try {
      localStorage.removeItem(SESSION_KEY);
      await fetch("/api/rooms", { method: "DELETE" });
    } catch {
      // ignore
    }
  }, []);

  const addCase = useCallback(
    async (newCase: PatientCase): Promise<boolean> => {
      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      const safeId =
        room?.mode === "cloud" && !uuidRegex.test(newCase.id)
          ? createUUID()
          : newCase.id;

      const withMeta: PatientCase = {
        ...newCase,
        id: safeId,
        roomId: room?.id || newCase.roomId,
        updatedBy: nickname || newCase.ownerName,
        updatedAt: new Date().toISOString(),
      };

      setSyncError(null);
      localMutationAtRef.current.set(withMeta.id, Date.now());
      setCases((prev) => {
        const next = sortCasesByBed([...prev, withMeta]);
        if (room?.mode !== "cloud") persistLocal(next);
        return next;
      });

      if (room?.mode === "cloud") {
        const res = await fetch("/api/patients", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ row: patientCaseToRow(withMeta) }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          setSyncError(`บันทึกไม่สำเร็จ: ${err.error || res.statusText}`);
          setCases((prev) => prev.filter((c) => c.id !== withMeta.id));
          return false;
        }
      }
      return true;
    },
    [room, nickname, persistLocal]
  );

  const updateCase = useCallback(
    async (updated: PatientCase): Promise<boolean> => {
      const withMeta: PatientCase = {
        ...updated,
        updatedBy: nickname || updated.updatedBy,
        updatedAt: new Date().toISOString(),
      };

      setSyncError(null);
      localMutationAtRef.current.set(withMeta.id, Date.now());

      setCases((prev) => {
        const next = sortCasesByBed(
          prev.map((c) => (c.id === withMeta.id ? withMeta : c))
        );
        if (room?.mode !== "cloud") persistLocal(next);
        return next;
      });

      if (room?.mode === "cloud") {
        const existingTimer = pendingTimersRef.current.get(withMeta.id);
        if (existingTimer) clearTimeout(existingTimer);
        pendingPayloadsRef.current.set(withMeta.id, withMeta);

        const timer = setTimeout(async () => {
          pendingTimersRef.current.delete(withMeta.id);
          const latest = pendingPayloadsRef.current.get(withMeta.id);
          pendingPayloadsRef.current.delete(withMeta.id);
          if (!latest) return;

          localMutationAtRef.current.set(latest.id, Date.now());
          const res = await fetch("/api/patients", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ row: patientCaseToRow(latest) }),
          });
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            setSyncError(`อัปเดตไม่สำเร็จ: ${err.error || res.statusText}`);
          }
        }, 450);

        pendingTimersRef.current.set(withMeta.id, timer);
      }
      return true;
    },
    [room, nickname, persistLocal]
  );

  const moveToTrash = useCallback(
    async (id: string): Promise<boolean> => {
      const target = cases.find((c) => c.id === id);
      if (!target) return false;
      return updateCase({
        ...target,
        deletedAt: new Date().toISOString(),
      });
    },
    [cases, updateCase]
  );

  const restoreFromTrash = useCallback(
    async (id: string): Promise<boolean> => {
      const target = cases.find((c) => c.id === id);
      if (!target) return false;
      return updateCase({
        ...target,
        deletedAt: undefined,
      });
    },
    [cases, updateCase]
  );

  const permanentlyDeleteCase = useCallback(
    async (id: string): Promise<boolean> => {
      setSyncError(null);
      setCases((prev) => {
        const next = prev.filter((c) => c.id !== id);
        if (room?.mode !== "cloud") persistLocal(next);
        return next;
      });

      if (room?.mode === "cloud") {
        const res = await fetch("/api/patients", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          setSyncError(`ลบถาวรไม่สำเร็จ: ${err.error || res.statusText}`);
          return false;
        }
      }
      return true;
    },
    [room, persistLocal]
  );

  const emptyTrash = useCallback(async () => {
    const trashedIds = cases
      .filter((c) => Boolean(c.deletedAt))
      .map((c) => c.id);
    if (trashedIds.length === 0) return;

    setSyncError(null);
    setCases((prev) => {
      const next = prev.filter((c) => !c.deletedAt);
      if (room?.mode !== "cloud") persistLocal(next);
      return next;
    });

    if (room?.mode === "cloud") {
      const res = await fetch("/api/patients", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: trashedIds }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setSyncError(`ล้างถังขยะไม่สำเร็จ: ${err.error || res.statusText}`);
      }
    }
  }, [cases, room, persistLocal]);

  const resetDemoData = useCallback(() => {
    if (!room || room.mode === "cloud") return;
    const seeded = sortCasesByBed(createSeedCases(room.id));
    setCases(seeded);
    persistLocal(seeded);
  }, [room, persistLocal]);

  return {
    room,
    nickname,
    cases,
    teams,
    loading,
    syncStatus,
    syncError,
    supabaseReady: isSupabaseConfigured(),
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
    resetDemoData,
  };
}
