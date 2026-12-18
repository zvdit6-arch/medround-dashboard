import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getServerSupabase } from "@/lib/supabase-server";
import {
  buildSessionCookieOptions,
  encodeRoomSession,
  getVerifiedRoomSession,
  SESSION_COOKIE_NAME,
} from "@/lib/session";
import { DEFAULT_TEAMS } from "@/lib/clinical-utils";
import type { TeamConfig } from "@/types/clinical";

function hashPin(code: string, pin: string): string {
  return crypto
    .createHash("sha256")
    .update(`${code.toUpperCase().trim()}:${pin.trim()}`)
    .digest("hex");
}

// GET /api/rooms -> returns current verified session + room's synced teams
export async function GET() {
  const session = await getVerifiedRoomSession();
  if (!session) {
    return NextResponse.json({ session: null, teams: DEFAULT_TEAMS });
  }

  const supabase = getServerSupabase();
  if (!supabase || session.roomId.startsWith("local-")) {
    return NextResponse.json({
      session,
      room: {
        id: session.roomId,
        code: session.roomCode,
        name: session.roomName,
        mode: "local",
      },
      teams: DEFAULT_TEAMS,
    });
  }

  const { data } = await supabase
    .from("rooms")
    .select("id, code, name, teams")
    .eq("id", session.roomId)
    .maybeSingle();

  const syncedTeams =
    Array.isArray(data?.teams) && data.teams.length > 0
      ? (data.teams as TeamConfig[])
      : DEFAULT_TEAMS;

  return NextResponse.json({
    session,
    room: {
      id: data?.id || session.roomId,
      code: data?.code || session.roomCode,
      name: data?.name || session.roomName,
      mode: "cloud",
    },
    teams: syncedTeams,
  });
}

// POST /api/rooms -> create or join room + set HttpOnly signed session cookie
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = body.action as "create" | "join";
    const rawCode = String(body.code || "").toUpperCase().trim();
    const pin = String(body.pin || "").trim();
    const name = String(body.name || "").trim();
    const nickname = String(body.nickname || "ผู้ใช้").trim();

    if (!rawCode || rawCode.length < 3) {
      return NextResponse.json(
        { error: "กรุณากรอกรหัสห้องสายอย่างน้อย 3 ตัวอักษร (เช่น MED-4M)" },
        { status: 400 }
      );
    }

    if (!pin || pin.length < 4) {
      return NextResponse.json(
        { error: "กรุณากรอก PIN อย่างน้อย 4 หลัก" },
        { status: 400 }
      );
    }

    const supabase = getServerSupabase();
    if (!supabase) {
      const localRoom = {
        id: `local-${rawCode}`,
        code: rawCode,
        name: name || `วอร์ด ${rawCode}`,
        mode: "local" as const,
      };
      const res = NextResponse.json({
        mode: "local",
        room: localRoom,
        teams: DEFAULT_TEAMS,
      });
      res.cookies.set(
        SESSION_COOKIE_NAME,
        encodeRoomSession({
          roomId: localRoom.id,
          roomCode: localRoom.code,
          roomName: localRoom.name,
          nickname,
          iat: Date.now(),
        }),
        buildSessionCookieOptions()
      );
      return res;
    }

    const pinHash = hashPin(rawCode, pin);

    if (action === "create") {
      const { data: existing } = await supabase
        .from("rooms")
        .select("id")
        .eq("code", rawCode)
        .maybeSingle();

      if (existing) {
        return NextResponse.json(
          {
            error: `รหัสห้อง "${rawCode}" ถูกใช้งานแล้ว กรุณาใช้รหัสอื่นหรือกดเข้าร่วมห้อง`,
          },
          { status: 409 }
        );
      }

      const { data, error } = await supabase
        .from("rooms")
        .insert({
          code: rawCode,
          name: name || `วอร์ด ${rawCode}`,
          pin_hash: pinHash,
        })
        .select("id, code, name")
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      const res = NextResponse.json({
        mode: "cloud",
        room: { ...data, mode: "cloud" },
        teams: DEFAULT_TEAMS,
      });
      res.cookies.set(
        SESSION_COOKIE_NAME,
        encodeRoomSession({
          roomId: data.id,
          roomCode: data.code,
          roomName: data.name,
          nickname,
          iat: Date.now(),
        }),
        buildSessionCookieOptions()
      );
      return res;
    }

    // action === "join"
    const { data: room, error } = await supabase
      .from("rooms")
      .select("id, code, name, pin_hash")
      .eq("code", rawCode)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!room) {
      return NextResponse.json(
        {
          error: `ไม่พบห้องสายรหัส "${rawCode}" กรุณาตรวจสอบรหัสหรือสร้างห้องใหม่`,
        },
        { status: 404 }
      );
    }

    if (room.pin_hash !== pinHash) {
      return NextResponse.json(
        { error: "รหัส PIN ไม่ถูกต้อง" },
        { status: 401 }
      );
    }

    // Fetch teams separately so it still works even before the teams column migration runs
    let syncedTeams: TeamConfig[] = DEFAULT_TEAMS;
    const teamsRes = await supabase
      .from("rooms")
      .select("teams")
      .eq("id", room.id)
      .maybeSingle();
    if (!teamsRes.error && Array.isArray(teamsRes.data?.teams) && teamsRes.data.teams.length > 0) {
      syncedTeams = teamsRes.data.teams as TeamConfig[];
    }

    const res = NextResponse.json({
      mode: "cloud",
      room: {
        id: room.id,
        code: room.code,
        name: room.name,
        mode: "cloud",
      },
      teams: syncedTeams,
    });
    res.cookies.set(
      SESSION_COOKIE_NAME,
      encodeRoomSession({
        roomId: room.id,
        roomCode: room.code,
        roomName: room.name,
        nickname,
        iat: Date.now(),
      }),
      buildSessionCookieOptions()
    );
    return res;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// PATCH /api/rooms -> update room's synced teams config (colors & add/remove teams)
export async function PATCH(req: NextRequest) {
  const session = await getVerifiedRoomSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const teams = body.teams as TeamConfig[];
  if (!Array.isArray(teams) || teams.length === 0) {
    return NextResponse.json({ error: "Invalid teams" }, { status: 400 });
  }

  const supabase = getServerSupabase();
  if (!supabase || session.roomId.startsWith("local-")) {
    return NextResponse.json({ ok: true, teams });
  }

  const { error } = await supabase
    .from("rooms")
    .update({ teams })
    .eq("id", session.roomId);

  if (error) {
    // Gracefully succeed locally if user hasn't run the teams column SQL yet
    return NextResponse.json({ ok: false, error: error.message, teams });
  }

  return NextResponse.json({ ok: true, teams });
}

// DELETE /api/rooms -> sign out of room (clear HttpOnly cookie)
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
  return res;
}
