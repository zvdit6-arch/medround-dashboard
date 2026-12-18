export type LabSeverity = "normal" | "abnormal" | "critical";

export interface LabFlag {
  severity: LabSeverity;
  dir?: "high" | "low";
}

function parseLabNumber(raw?: string): number | null {
  if (!raw) return null;
  const cleaned = raw.trim().toLowerCase().replace(/,/g, "");
  const match = cleaned.match(/^(-?\d+(?:\.\d+)?)\s*(k)?/);
  if (!match) return null;
  const val = Number.parseFloat(match[1]);
  if (Number.isNaN(val)) return null;
  return match[2] === "k" ? val * 1000 : val;
}

export function evaluateLabFlag(
  field: "hb" | "wbc" | "plt" | "cr" | "na" | "k" | "hco3" | "lactate",
  raw?: string
): LabFlag {
  const n = parseLabNumber(raw);
  if (n === null) return { severity: "normal" };

  switch (field) {
    case "hb":
      if (n < 7) return { severity: "critical", dir: "low" };
      if (n < 10) return { severity: "abnormal", dir: "low" };
      if (n > 18) return { severity: "abnormal", dir: "high" };
      return { severity: "normal" };

    case "wbc": {
      // Accept both 14.5 (thousands) and 14500
      const wbc = n < 500 ? n * 1000 : n;
      if (wbc < 1500) return { severity: "critical", dir: "low" };
      if (wbc > 25000) return { severity: "critical", dir: "high" };
      if (wbc < 4000) return { severity: "abnormal", dir: "low" };
      if (wbc > 12000) return { severity: "abnormal", dir: "high" };
      return { severity: "normal" };
    }

    case "plt": {
      // Accept both 150 (thousands) and 150000
      const plt = n < 2000 ? n * 1000 : n;
      if (plt < 50000) return { severity: "critical", dir: "low" };
      if (plt < 150000) return { severity: "abnormal", dir: "low" };
      if (plt > 450000) return { severity: "abnormal", dir: "high" };
      return { severity: "normal" };
    }

    case "cr":
      if (n >= 3.0) return { severity: "critical", dir: "high" };
      if (n > 1.5) return { severity: "abnormal", dir: "high" };
      return { severity: "normal" };

    case "na":
      if (n < 125) return { severity: "critical", dir: "low" };
      if (n > 155) return { severity: "critical", dir: "high" };
      if (n < 135) return { severity: "abnormal", dir: "low" };
      if (n > 145) return { severity: "abnormal", dir: "high" };
      return { severity: "normal" };

    case "k":
      if (n < 3.0) return { severity: "critical", dir: "low" };
      if (n > 5.5) return { severity: "critical", dir: "high" };
      if (n < 3.5) return { severity: "abnormal", dir: "low" };
      if (n > 5.0) return { severity: "abnormal", dir: "high" };
      return { severity: "normal" };

    case "hco3":
      if (n < 15) return { severity: "critical", dir: "low" };
      if (n < 20) return { severity: "abnormal", dir: "low" };
      if (n > 30) return { severity: "abnormal", dir: "high" };
      return { severity: "normal" };

    case "lactate":
      if (n >= 4.0) return { severity: "critical", dir: "high" };
      if (n > 2.0) return { severity: "abnormal", dir: "high" };
      return { severity: "normal" };
  }
}
