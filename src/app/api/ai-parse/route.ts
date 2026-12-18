import { NextRequest, NextResponse } from "next/server";
import { getVerifiedRoomSession } from "@/lib/session";

export const maxDuration = 60;

const SYSTEM_PROMPT = `You are a clinical rounding assistant for Thai internal medicine doctors/externs.
Extract structured updates from the user's rough Thai/English clinical note (e.g., ward round note, lab dump, ER note) into STRICT JSON.
NEVER invent clinical values that are not in the input text. Omit fields that are not mentioned.
Preserve Thai medical phrasing naturally where appropriate.

Return ONLY a valid JSON object matching this exact schema:
{
  "dailyProgress": {
    "vitals": {
      "temp": "string optional, e.g. 37.2",
      "bp": "string optional, e.g. 110/70",
      "pr": "string optional, e.g. 88",
      "rr": "string optional, e.g. 20",
      "spo2": "string optional, e.g. 98%",
      "o2Support": "string optional, e.g. RA or NC 2L"
    },
    "io": {
      "intake": "string optional number in mL",
      "output": "string optional number in mL",
      "net": "string optional e.g. +400 mL"
    },
    "subjective": "string optional",
    "objective": "string optional",
    "assessment": "string optional",
    "plan": "string optional"
  },
  "newProblems": [
    {
      "title": "string",
      "status": "active | improving | resolved",
      "assessment": "string",
      "plan": "string"
    }
  ],
  "newMeds": [
    {
      "name": "string",
      "dose": "string",
      "route": "string e.g. IV, PO, SC, IV drip",
      "frequency": "string e.g. q8h, OD, q12h",
      "category": "antibiotic | vasopressor | steroid | anticoagulant | diuretic | insulin | other",
      "plannedDays": "number optional",
      "note": "string optional"
    }
  ],
  "newLab": {
    "hb": "string optional",
    "hct": "string optional",
    "wbc": "string optional e.g. 12.4k",
    "plt": "string optional e.g. 190k",
    "bun": "string optional",
    "cr": "string optional",
    "na": "string optional",
    "k": "string optional",
    "hco3": "string optional",
    "inr": "string optional",
    "lactate": "string optional",
    "culture": "string optional",
    "imaging": "string optional",
    "other": "string optional"
  },
  "newTodos": [
    {
      "text": "string",
      "category": "lab | imaging | consult | procedure | order | dc | other",
      "dueTime": "string optional e.g. 18:00",
      "urgent": "boolean"
    }
  ],
  "notesAppend": "string optional for family/teaching/misc notes"
}`;

async function callGemini(
  apiKey: string,
  model: string,
  text: string,
  disableThinking: boolean
) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const generationConfig: Record<string, unknown> = {
    temperature: 0.1,
    responseMimeType: "application/json",
    maxOutputTokens: 2048,
  };
  if (disableThinking) {
    generationConfig.thinkingConfig = { thinkingBudget: 0 };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 14000);
  try {
    return await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text }],
          },
        ],
        generationConfig,
      }),
    });
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(req: NextRequest) {
  try {
    // Protect endpoint behind verified room session in production
    const session = await getVerifiedRoomSession();
    if (!session && process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { error: "กรุณาเข้าห้องสายก่อนใช้งาน AI" },
        { status: 401 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "ยังไม่ได้ตั้งค่า GEMINI_API_KEY ใน Vercel (ไปสร้างคีย์ฟรีที่ aistudio.google.com/apikey แล้วใส่ใน Vercel → Environment Variables → Redeploy)",
        },
        { status: 503 }
      );
    }

    const body = await req.json();
    const rawText = String(body.text || "").trim();
    if (!rawText) {
      return NextResponse.json(
        { error: "กรุณาวางข้อความหรือโน้ตก่อนกดแยกข้อมูล" },
        { status: 400 }
      );
    }

    const modelsToTry: { model: string; disableThinking: boolean }[] = [
      { model: "gemini-2.5-flash", disableThinking: true },
      { model: "gemini-2.5-flash-lite", disableThinking: false },
      { model: "gemini-flash-latest", disableThinking: false },
    ];

    let res: Response | null = null;
    let lastErrMsg = "";

    for (const entry of modelsToTry) {
      try {
        res = await callGemini(
          apiKey,
          entry.model,
          rawText,
          entry.disableThinking
        );
        if (
          res.ok ||
          res.status === 429 ||
          res.status === 401 ||
          res.status === 403
        ) {
          break;
        }
        // Continue to next model on 404/400/5xx
        const errText = await res.text().catch(() => "");
        lastErrMsg = `${entry.model}: HTTP ${res.status} ${errText.slice(0, 120)}`;
        res = null;
      } catch (e) {
        lastErrMsg =
          e instanceof Error && e.name === "AbortError"
            ? `${entry.model}: timeout`
            : `${entry.model}: ${e instanceof Error ? e.message : "network error"}`;
        res = null;
      }
    }

    if (!res) {
      return NextResponse.json(
        {
          error: `Gemini ตอบช้าหรือเชื่อมต่อไม่ได้ (${lastErrMsg || "timeout"}) — ลองกดใหม่อีกครั้งครับ`,
        },
        { status: 504 }
      );
    }

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const msg =
        errBody?.error?.message || `Gemini API error (HTTP ${res.status})`;
      if (res.status === 429) {
        return NextResponse.json(
          { error: "โควต้า Gemini Free Tier เต็มชั่วคราว กรุณารอ ~1 นาทีแล้วลองใหม่" },
          { status: 429 }
        );
      }
      return NextResponse.json({ error: msg }, { status: 502 });
    }

    const data = await res.json();
    const outputText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const parsed = JSON.parse(outputText);

    return NextResponse.json({ parsed });
  } catch (err) {
    const message = err instanceof Error ? err.message : "AI parse error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
