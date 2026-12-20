"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV_ITEMS = [
  {
    href: "/dashboard/produksi",
    label: "Pencatatan Produksi",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M9 2.25h6a1 1 0 0 1 1 1V4h1.5A1.5 1.5 0 0 1 19 5.5v15a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 20.5v-15A1.5 1.5 0 0 1 6.5 4H8v-.75a1 1 0 0 1 1-1Z M9 10h6M9 14h6M9 18h3.5"
      />
    ),
  },
  {
    href: "/dashboard/pengiriman",
    label: "Pengiriman PKS",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M3 7h10v9H3zM13 10h4l3 3v3h-7zM6.5 19.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM16.5 19.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"
      />
    ),
  },
  {
    href: "/dashboard/pks",
    label: "Data PKS",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M4 20.5V9l7-4.5 7 4.5v11.5M9 20.5v-5h4v5M4 20.5h14"
      />
    ),
  },
  {
    href: "/dashboard/tugas",
    label: "Tugas",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M5 4.5h11.5a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H5.5A1.5 1.5 0 0 1 4 18.5v-13A1 1 0 0 1 5 4.5ZM8 9.5l1.5 1.5L12.5 8"
      />
    ),
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`flex shrink-0 flex-col border-r border-slate-700 bg-slate-800 transition-all ${
        collapsed ? "w-16" : "w-56"
      }`}
    >
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        className="flex items-center justify-center border-b border-slate-700 py-3 text-slate-400 hover:bg-slate-700/60"
        title={collapsed ? "Perluas menu" : "Ciutkan menu"}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={`h-5 w-5 transition-transform ${collapsed ? "rotate-180" : ""}`}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            stroke="currentColor"
            d="M15 5l-7 7 7 7"
          />
        </svg>
      </button>

      <nav className="flex flex-1 flex-col gap-1 p-2">
        {NAV_ITEMS.map((item) => {
          const active = pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition ${
                active
                  ? "bg-slate-700 text-emerald-400"
                  : "text-slate-400 hover:bg-slate-700/60 hover:text-slate-100"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                className="h-5 w-5 shrink-0"
              >
                {item.icon}
              </svg>
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
