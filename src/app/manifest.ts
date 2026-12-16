import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MedRound — Dashboard เคสเมดและไส้ราวด์",
    short_name: "MedRound",
    description:
      "Internal Medicine Rounding Dashboard จดเคสเมด ประวัติเต็ม ไส้ราวด์ และส่งเวรร่วมกับสาย",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFDF5",
    theme_color: "#FFE659",
    orientation: "any",
    icons: [
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
