"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import {
  CheckSquare,
  Clock,
  Zap,
  AlertCircle,
  ArrowRight,
  Plus,
} from "lucide-react";
import { motion } from "framer-motion";
import { AnimatePresence } from "framer-motion";
import { isPast, parseISO, format } from "date-fns";
import toast from "react-hot-toast";

import useAppStore from "../Store/useAppStore";
import { useAnalytics } from "../Hooks/useAnalytics";

import TaskItem from "./Tasks/taskItem";
import { WeeklyChart } from "./Analytics/charts";

type Priority = "low" | "medium" | "high";

function Dashbaord() {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");

  const tasks = useAppStore((s) => s.tasks);
  const reminders = useAppStore((s) => s.reminders);
  const { stats, weeklyData } = useAnalytics();

  const recentTasks = tasks.slice(0, 5);

  const upcomingReminders = reminders
    .filter((r) => !r.done)
    .sort(
      (a, b) => parseISO(a.datetime).getTime() - parseISO(b.datetime).getTime(),
    )
    .slice(0, 4);

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "monrning";
    if (h < 17) return "afternoon";
    return "evening";
  };

  const cards = [
    {
      icon: <CheckSquare size={20} />,
      value: stats.total,
      title: "Total Tasks",
      iconClass:
        "bg-[#F0F9FF] text-[#0369A1] dark:bg-[#043350] dark:text-[#38BDF8]",
    },
    {
      icon: <Zap size={20} />,
      value: stats.completed,
      title: "Completed",
      iconClass:
        "bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-400",
    },
    {
      icon: <Clock size={20} />,
      value: stats.pending,
      title: "Pending",
      iconClass:
        "bg-orange-50 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400",
    },
    {
      icon: <AlertCircle size={20} />,
      value: `${stats.score}%`,
      title: "Productivity",
      iconClass: "bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400",
    },
  ];

  const addTask = useAppStore((s) => s.addTask);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({ title: title.trim(), priority });
    setTitle("");
    toast.success("Task added!");
  };

  const handlePriorityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setPriority(e.target.value as Priority);
  };

  return (
    <>
      <div className="space-y-8 w-full">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
            Good {getGreeting()}, Achiever!
          </h2>

          <p className="text-sm text-slate-400 mt-1">
            {format(new Date(), "EEEE, MMMM d, yyyy")} . {stats.pending}
            tasks remainning
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((card, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="border-slate-100 border bg-white dark:bg-slate-900 dark:border-slate-800 rounded-xl p-5 flex items-start gap-4 hover:shadow-lg shadow-md transition-shadow duration-200"
            >
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${card.iconClass}`}
              >
                {card.icon}
              </div>

              <div>
                <p className="text-2xl font-bold text-slate-800 dark:text-white leading-tight">
                  {card.value}
                </p>

                <p className="text-xs text-slate-500 mt-0.5">{card.title}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4">
            <div className="border-slate-100 border bg-white dark:bg-slate-900 dark:border-slate-800 rounded-xl p-5 space-y-4 hover:shadow-lg shadow-md transition-shadow duration-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                  Quick Add Task
                </h3>
              </div>

              <form onSubmit={handleSubmit} className="flex gap-2">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Add a new task..."
                  className="flex-1 dark:bg-[#1E293B] border-slate-300 px-4 py-1.5 rounded-lg placeholder:text-sm outline-none transition-all duration-200 focus:border-[#0284C7] border dark:border-slate-600"
                />

                <select
                  value={priority}
                  onChange={handlePriorityChange}
                  className="dark:bg-[#1E293B] border-slate-300 px-4 rounded-lg placeholder:text-sm outline-none transition-all duration-200 focus:border-[#0284C7] border dark:border-slate-600 w-28"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>

                <button
                  type="submit"
                  className="shrink-0 flex items-center gap-1 bg-[#0284C7] text-[#FFFFFF] px-3 rounded-md cursor-pointer"
                >
                  <Plus size={16} />
                  Add
                </button>
              </form>
            </div>

            <div className="border-slate-100 border bg-white dark:bg-slate-900 dark:border-slate-800 rounded-xl p-5 space-y-4 hover:shadow-lg shadow-md transition-shadow duration-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                  Recent Tasks
                </h3>

                <Link
                  href="/Pages/Tasks"
                  className="text-xs font-medium hover:text-black hover:bg-slate-100 text-[#38BDF8] text-brand-600 dark:text-brand-400 flex items-center gap-2 dark:hover:text-white px-3 py-1.5 rounded-md dark:hover:bg-slate-800"
                >
                  View All <ArrowRight size={12} />
                </Link>
              </div>
              {recentTasks.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-8">
                  No tasks yet - add your first one above!
                </p>
              ) : (
                <div className="space-y-2">
                  <AnimatePresence>
                    {recentTasks.map((t) => (
                      <TaskItem key={t.id} task={t} />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="border-slate-100 border bg-white dark:bg-slate-900 dark:border-slate-800 rounded-xl p-5 space-y-4 hover:shadow-lg shadow-md transition-shadow duration-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                  Upcoming
                </h3>

                <Link
                  href="/Pages/Reminders"
                  className="text-xs font-medium hover:text-black hover:bg-slate-100 text-[#38BDF8] text-brand-600 dark:text-brand-400 flex items-center gap-2 dark:hover:text-white px-3 py-1.5 rounded-md dark:hover:bg-slate-800"
                >
                  View All <ArrowRight size={12} />
                </Link>
              </div>

              {upcomingReminders.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-6">
                  No reminders set
                </p>
              ) : (
                <div className="space-y-2">
                  {upcomingReminders.map((r) => {
                    const overdue = isPast(parseISO(r.datetime));
                    return (
                      <div
                        key={r.id}
                        className={`flex items-center gap-3 p-2.5 rounded-xl text-sm ${overdue ? "bg-red-50 dark:bg-red-900/10" : "bg-slate-50 dark:bg-slate-800"}`}
                      >
                        <div
                          className={`w-2 h-2 rounded-full shrink-0 ${overdue ? "bg-red-500" : "bg-sky-500"}`}
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-slate-800 dark:text-white trancate text-xs">
                            {r.title}
                          </p>

                          <p
                            className={`text-xs ${overdue ? "text-red-500" : "text-slate-400"}`}
                          >
                            {overdue ? "Overdue · " : ""}
                            {format(parseISO(r.datetime), "MMM d · h:mm a")}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="border-slate-100 border bg-white dark:bg-slate-900 dark:border-slate-800 rounded-xl p-5 space-y-4 hover:shadow-lg shadow-md transition-shadow duration-200">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                This Week
              </h3>

              <WeeklyChart data={weeklyData} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Dashbaord;
