import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MedRound — Dashboard จดเคสเมดและไส้ราวด์",
  description:
    "Internal Medicine Rounding Dashboard สำหรับจดเคสเมด ประวัติเต็ม CC/PI/PE ไส้ราวด์รายวัน และส่งเวรร่วมกับเพื่อนร่วมสายแบบ Real-time",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
