import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#18181B",
        }}
      >
        <svg
          viewBox="0 0 180 180"
          width="180"
          height="180"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width="180" height="180" fill="#18181B" />
          {/* Hard shadow */}
          <rect x="44" y="42" width="98" height="112" rx="14" fill="#000000" />
          {/* Yellow Clipboard */}
          <rect
            x="37"
            y="35"
            width="98"
            height="112"
            rx="14"
            fill="#FFE659"
            stroke="#111111"
            strokeWidth="6"
          />
          {/* Top Clip */}
          <rect
            x="63"
            y="21"
            width="46"
            height="24"
            rx="7"
            fill="#FFFDF5"
            stroke="#111111"
            strokeWidth="6"
          />
          {/* Checklist bars */}
          <rect x="53" y="64" width="66" height="10" rx="5" fill="#111111" />
          <rect x="53" y="86" width="52" height="10" rx="5" fill="#111111" />
          <rect x="53" y="108" width="34" height="10" rx="5" fill="#111111" />
          {/* Coral Medical Cross Badge */}
          <rect x="108" y="106" width="48" height="48" rx="12" fill="#000000" />
          <rect
            x="103"
            y="101"
            width="48"
            height="48"
            rx="12"
            fill="#FF6B6B"
            stroke="#111111"
            strokeWidth="6"
          />
          <rect x="122" y="112" width="10" height="26" rx="2" fill="#FFFDF5" />
          <rect x="114" y="120" width="26" height="10" rx="2" fill="#FFFDF5" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
