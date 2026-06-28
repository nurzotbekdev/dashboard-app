"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  CheckSquare,
  FileText,
  Bell,
  BarChart2,
  Zap,
  X,
  LucideIcon,
} from "lucide-react";

type NavLink = {
  label: string;
  href: string;
  icon: LucideIcon;
};

const navLinks: NavLink[] = [
  {
    label: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Tasks",
    href: "/Pages/Tasks",
    icon: CheckSquare,
  },
  {
    label: "Notes",
    href: "/Pages/Notes",
    icon: FileText,
  },
  {
    label: "Reminders",
    href: "/Pages/Reminders",
    icon: Bell,
  },
  {
    label: "Analytics",
    href: "/Pages/Analytics",
    icon: BarChart2,
  },
];

type SidebarProps = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

function Sidebar({ open, setOpen }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 z-30 2xl:w-74 w-64 flex flex-col bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center shadow-sm bg-sky-600">
              <Zap size={16} className="text-white" />
            </div>

            <span className="font-bold 2xl:text-xl text-lg tracking-tight text-slate-800 dark:text-white">
              FlowDesk
            </span>
          </div>

          <button
            onClick={() => setOpen(!open)}
            className="lg:hidden p-1 text-slate-500 hover:text-black dark:text-slate-600 hover:bg-sky-50 dark:hover:text-white dark:hover:bg-slate-800 rounded-sm cursor-pointer transition-all duration-300"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-600">
            Menu
          </p>

          {navLinks.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  pathname === item.href
                    ? "bg-[#F0F9FF] text-sky-600 dark:bg-[#043350] dark:text-[#38BDF8]"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3 px-3">
            <div className="w-8 h-8 rounded-full bg-linear-to-br from-[#38BDF8] to-[#FB923C] flex items-center justify-center text-white text-xs font-bold">
              U
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-white">
                User
              </p>
              <p className="text-xs text-slate-400">Pro Plan</p>
            </div>
          </div>
        </div>
      </aside>

      {open && (
        <div
          className="fixed inset-0 z-20 bg-black/40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}
    </>
  );
}

export default Sidebar;
