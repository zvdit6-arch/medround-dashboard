import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MedRound — Dashboard จดเคสเมดและไส้ราวด์",
  description:
    "Internal Medicine Rounding Dashboard สำหรับจดเคสเมด ประวัติเต็ม CC/PI/PE ไส้ราวด์รายวัน และส่งเวรร่วมกับเพื่อนร่วมสายแบบ Real-time",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "MedRound",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFDF5" },
    { media: "(prefers-color-scheme: dark)", color: "#141413" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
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
