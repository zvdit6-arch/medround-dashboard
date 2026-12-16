import { ImageResponse } from "next/og";

export const size = {
  width: 512,
  height: 512,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#FFFDF5",
          padding: 40,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "#FFE659",
            border: "20px solid #111111",
            boxShadow: "24px 24px 0px #111111",
          }}
        >
          <div
            style={{
              fontSize: 230,
              fontWeight: 900,
              color: "#111111",
              lineHeight: 1,
              letterSpacing: "-0.04em",
            }}
          >
            M
          </div>
          <div
            style={{
              marginTop: 8,
              padding: "8px 24px",
              background: "#111111",
              color: "#FFFDF5",
              fontSize: 42,
              fontWeight: 900,
              letterSpacing: "0.08em",
            }}
          >
            MEDROUND
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
