"use client";

import { ClipboardList, LayoutGrid, Table2 } from "lucide-react";
import { WorkspaceView } from "@/components/TopBar";

interface MobileBottomNavProps {
  activeView: WorkspaceView;
  onChangeView: (view: WorkspaceView) => void;
}

export function MobileBottomNav({
  activeView,
  onChangeView,
}: MobileBottomNavProps) {
  const items: { key: WorkspaceView; label: string; icon: React.ReactNode }[] = [
    {
      key: "overview",
      label: "ภาพรวมวอร์ด",
      icon: <LayoutGrid className="w-4 h-4" />,
    },
    {
      key: "split",
      label: "ไส้ราวด์",
      icon: <ClipboardList className="w-4 h-4" />,
    },
    {
      key: "table",
      label: "ตารางรวม",
      icon: <Table2 className="w-4 h-4" />,
    },
  ];

  return (
    <nav
      className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-30 safe-bottom px-2 pt-2 grid grid-cols-3 gap-2"
      style={{
        background: "var(--nb-bg)",
        borderTop: "2px solid var(--nb-border)",
      }}
    >
      {items.map((item) => {
        const active = activeView === item.key;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onChangeView(item.key)}
            className={`nb-btn py-2 px-2 flex flex-col items-center justify-center gap-0.5 text-[11px] font-black ${
              active ? "ink-on-color" : ""
            }`}
            style={{
              background: active ? "var(--nb-yellow)" : "var(--nb-surface)",
            }}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
