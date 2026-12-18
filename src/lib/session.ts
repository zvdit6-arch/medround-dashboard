import crypto from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "medround_room_session";

export interface RoomSessionPayload {
  roomId: string;
  roomCode: string;
  roomName: string;
  nickname: string;
  iat: number;
}

function getSigningSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "medround-local-dev-secret"
  );
}

function sign(data: string): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(data)
    .digest("base64url");
}

export function encodeRoomSession(payload: RoomSessionPayload): string {
  const json = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = sign(json);
  return `${json}.${sig}`;
}

export function decodeRoomSession(token: string): RoomSessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [json, sig] = parts;
  const expected = sign(json);
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const parsed = JSON.parse(
      Buffer.from(json, "base64url").toString("utf8")
    ) as RoomSessionPayload;
    if (!parsed.roomId || !parsed.roomCode) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getVerifiedRoomSession(): Promise<RoomSessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return decodeRoomSession(token);
}

export function buildSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  };
}
