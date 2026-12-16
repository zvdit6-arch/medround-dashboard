import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";

function hashPin(code: string, pin: string): string {
  return crypto
    .createHash("sha256")
    .update(`${code.toUpperCase().trim()}:${pin.trim()}`)
    .digest("hex");
}

function getServerSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = body.action as "create" | "join";
    const rawCode = String(body.code || "").toUpperCase().trim();
    const pin = String(body.pin || "").trim();
    const name = String(body.name || "").trim();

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
      return NextResponse.json({
        mode: "local",
        room: {
          id: `local-${rawCode}`,
          code: rawCode,
          name: name || `วอร์ด ${rawCode}`,
          mode: "local",
        },
      });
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
          { error: `รหัสห้อง "${rawCode}" ถูกใช้งานแล้ว กรุณาใช้รหัสอื่นหรือกดเข้าร่วมห้อง` },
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

      return NextResponse.json({
        mode: "cloud",
        room: { ...data, mode: "cloud" },
      });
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
        { error: `ไม่พบห้องสายรหัส "${rawCode}" กรุณาตรวจสอบรหัสหรือสร้างห้องใหม่` },
        { status: 404 }
      );
    }

    if (room.pin_hash !== pinHash) {
      return NextResponse.json(
        { error: "รหัส PIN ไม่ถูกต้อง" },
        { status: 401 }
      );
    }

    return NextResponse.json({
      mode: "cloud",
      room: {
        id: room.id,
        code: room.code,
        name: room.name,
        mode: "cloud",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
