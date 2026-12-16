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
          background: "#FFE659",
          border: "10px solid #111111",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              fontSize: 92,
              fontWeight: 900,
              color: "#111111",
              lineHeight: 1,
            }}
          >
            M
          </div>
          <div
            style={{
              marginTop: 4,
              padding: "2px 10px",
              background: "#111111",
              color: "#FFFDF5",
              fontSize: 16,
              fontWeight: 900,
              letterSpacing: "0.08em",
            }}
          >
            ROUND
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
