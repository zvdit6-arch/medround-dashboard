import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase-server";
import { getVerifiedRoomSession } from "@/lib/session";

// GET /api/patients -> list all patients strictly for the verified room cookie
export async function GET() {
  const session = await getVerifiedRoomSession();
  if (!session) {
    return NextResponse.json({ error: "กรุณาเข้าห้องสายใหม่ (Session หมดอายุ)" }, { status: 401 });
  }

  const supabase = getServerSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("patients")
    .select("*")
    .eq("room_id", session.roomId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Also return latest synced teams from rooms table (if column exists)
  const teamsRes = await supabase
    .from("rooms")
    .select("teams")
    .eq("id", session.roomId)
    .maybeSingle();

  return NextResponse.json({
    patients: data || [],
    teams:
      !teamsRes.error && Array.isArray(teamsRes.data?.teams)
        ? teamsRes.data.teams
        : null,
  });
}

// POST /api/patients -> insert or upsert patient strictly into session.roomId
export async function POST(req: NextRequest) {
  const session = await getVerifiedRoomSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getServerSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const body = await req.json();
  const row = {
    ...body.row,
    room_id: session.roomId, // Always enforce room ownership server-side
  };

  const { error } = await supabase
    .from("patients")
    .upsert(row, { onConflict: "id" });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

// DELETE /api/patients -> permanently delete one or multiple patient IDs in session.roomId
export async function DELETE(req: NextRequest) {
  const session = await getVerifiedRoomSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getServerSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const body = await req.json();
  const ids: string[] = Array.isArray(body.ids)
    ? body.ids
    : body.id
      ? [body.id]
      : [];

  if (ids.length === 0) {
    return NextResponse.json({ error: "No patient ids provided" }, { status: 400 });
  }

  const { error } = await supabase
    .from("patients")
    .delete()
    .eq("room_id", session.roomId)
    .in("id", ids);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
