"use client";

import { useEffect, useState } from "react";
import Sidebar from "./Sidebar/Sidebar";
import Navbar from "./Navbar/Navbar";
import useAppStore from "@/app/Store/useAppStore";

export default function LayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const darkMode = useAppStore((s) => s.darkMode);

  const initTheme = useAppStore((s) => s.initTheme);

  useEffect(() => {
    initTheme();
  }, []);

  return (
    <div
      className={`flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 ${darkMode ? "dark" : ""}`}
    >
      <Sidebar open={open} setOpen={setOpen} />
      <div className="flex flex-1 flex-col min-w-0">
        <Navbar open={open} setOpen={setOpen} />
        <main className="flex-1 overflow-auto px-4 md:px-8 pt-6">
          {children}
        </main>
      </div>
    </div>
  );
}
