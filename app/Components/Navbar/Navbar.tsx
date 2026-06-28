"use client";

import { usePathname } from "next/navigation";
import { Menu, Sun, Moon, Bell } from "lucide-react";

import useAppStore from "@/app/Store/useAppStore";

type NavbarProps = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

const Title: Record<string, string> = {
  "/": "Dashboard",
  "/Pages/Tasks": "Tasks Planner",
  "/Pages/Notes": "Notes & Summaries",
  "/Pages/Reminders": "Smart Reminders",
  "/Pages/Analytics": "Analytics",
};

function Navbar({ open, setOpen }: NavbarProps) {
  const pathname = usePathname();

  const darkMode = useAppStore((s) => s.darkMode);
  const toggleDarkMode = useAppStore((s) => s.toggleDarkMode);
  const reminders = useAppStore((s) => s.reminders);

  const overdueCount = reminders.filter(
    (r) => !r.done && new Date(r.datetime) < new Date(),
  ).length;

  return (
    <>
      <header className="flex flex-col min-w-0 overflow-hidden">
        <div className="h-16 px-4 md:px-8 flex items-center justify-between border-b border-slate-100 bg-white dark:bg-slate-900 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpen(!open)}
              className="lg:hidden p-1.5 text-slate-700 hover:bg-sky-50 dark:text-white dark:hover:bg-slate-800 rounded-sm cursor-pointer"
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>

            <h1 className="2xl:text-xl text-lg tracking-tight font-bold text-slate-800 dark:text-white">
              {Title[pathname] ?? "FlowDesk"}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {overdueCount > 0 && (
              <div className="relative">
                <button className="lg:hidden p-1.5 text-slate-800 hover:bg-sky-50 dark:text-[#E2E8F0] dark:hover:bg-slate-800 rounded-sm cursor-pointer">
                  <Bell size={18} />
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {overdueCount}
                  </span>
                </button>
              </div>
            )}

            <button
              onClick={toggleDarkMode}
              className="p-1.5 text-slate-800 hover:bg-sky-50 dark:text-amber-400 dark:hover:bg-slate-800 rounded-md cursor-pointer"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}

export default Navbar;
