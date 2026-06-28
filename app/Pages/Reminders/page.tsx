"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Bell, Check, Plus, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import { format, parseISO, isPast } from "date-fns";

import useAppStore from "@/app/Store/useAppStore";

function Reminders() {
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [datetime, setDatetime] = useState("");
  const [filter, setFilter] = useState("upcoming");

  const reminders = useAppStore((s) => s.reminders);
  const addReminder = useAppStore((s) => s.addReminder);

  const handleAdd = () => {
    if (!title.trim()) {
      toast.error("Please enter a title");
      return;
    }
    if (!datetime) {
      toast.error("Please set a date & time");
      return;
    }
    addReminder({ title: title.trim(), datetime });
    setTitle("");
    setDatetime("");
    setShowModal(false);
    toast.success("Reminder set!");
  };

  const filterd = reminders
    .filter((r) => {
      if (filter === "upcoming")
        return !r.done && !isPast(parseISO(r.datetime));
      if (filter === "overdue") return !r.done && isPast(parseISO(r.datetime));
      if (filter === "done") return r.done;
      return true;
    })
    .sort(
      (a, b) => parseISO(a.datetime).getTime() - parseISO(b.datetime).getTime(),
    );

  const overdueCount = reminders.filter(
    (r) => !r.done && isPast(parseISO(r.datetime)),
  ).length;

  const { toggleReminder, deleteReminder } = useAppStore();

  return (
    <>
      <div className="w-full space-y-6">
        <div className="flex items-center justify-between">
          <div>
            {overdueCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400">
                {overdueCount} overdue
              </span>
            )}
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1 text-white bg-sky-600 hover:bg-sky-700 transition-colors duration-300 cursor-pointer py-2 px-5 rounded-lg font-medium text-sm"
          >
            <Plus size={15} /> Set Reminder
          </button>
        </div>

        <div className="flex gap-2">
          {["all", "upcoming", "overdue", "done"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer duration-300 ${filter === f ? "bg-sky-600 text-white shadow-sm" : "bg-white text-slate-500 border border-slate-200 hover:border-sky-300 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-400"}`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="border-slate-100 border bg-white p-5 dark:bg-slate-900 dark:border-slate-800 rounded-xl hover:shadow-lg shadow-md transition-shadow duration-200">
          {filterd.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
                <Bell size={24} className="text-slate-400" />
              </div>

              <p className="font-semibold text-slate-700 dark:text-slate-200">
                No reminders
              </p>

              <p className="text-sm text-slate-400 mt-1 max-w-xs">
                Set a reminder and never miss an important task.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <AnimatePresence mode="popLayout">
                {filterd.map((reminder) => {
                  const isOverdue =
                    !reminder.done && isPast(parseISO(reminder.datetime));
                  return (
                    <motion.div
                      key={reminder.id}
                      layout
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      className={`group flex items-center gap-3 rounded-xl border transition-all duration-150 p-4 ${
                        reminder.done
                          ? "bg-slate-50 border-slate-100 dark:bg-slate-800/50 dark:border-slate-700"
                          : isOverdue
                            ? "bg-red-50 border-red-100 dark:bg-red-900/10 dark:border-red-900/30"
                            : "bg-white border-slate-100 hover:shadow-sm dark:bg-slate-900 dark:border-slate-800"
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                          reminder.done
                            ? "bg-slate-100 text-slate-400 dark:bg-slate-800"
                            : isOverdue
                              ? "bg-red-100 text-red-500 dark:bg-red-900/30"
                              : "bg-sky-50 text-sky-600 dark:bg-sky-900/30"
                        }`}
                      >
                        {isOverdue ? (
                          <AlertTriangle size={16} />
                        ) : (
                          <Bell size={16} className="text-sky-600" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-sm font-medium ${
                            reminder.done
                              ? "line-through text-slate-400"
                              : "text-slate-800 dark:text-slate-100"
                          }`}
                        >
                          {reminder.title}
                        </p>

                        <p
                          className={`text-xs mt-0.5 ${
                            isOverdue
                              ? "text-red-500 font-semibold"
                              : "text-slate-400"
                          }`}
                        >
                          {isOverdue && !reminder.done ? "⚠️ Overdue · " : ""}
                          {format(
                            parseISO(reminder.datetime),
                            "MMM d, yyyy · h:mm a",
                          )}
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        {!reminder.done && (
                          <button
                            onClick={() => {
                              toggleReminder(reminder.id);
                              toast.success("Reminder done!");
                            }}
                            className="rounded-md dark:hover:text-white hover:text-black p-1.5 text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20"
                          >
                            <Check size={14} />
                          </button>
                        )}

                        <button
                          onClick={() => {
                            deleteReminder(reminder.id);
                            toast.success("Reminder deleted");
                          }}
                          className="hover:bg-sky-50 dark:hover:text-white dark:hover:bg-[#1E293B] rounded-md cursor-pointer p-1.5 opacity-0 group-hover:opacity-100 transition-all text-red-400 hover:text-red-600 duration-300"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>

        <AnimatePresence>
          {showModal && (
            <>
              <motion.div
                key="backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
                onClick={() => setShowModal(false)}
              />

              <motion.div
                key="modal"
                initial={{ opacity: 0, scale: 0.95, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 16 }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                className="fixed inset-0 z-50 flex items-center justify-center px-4 h-screen"
              >
                <div className="border-slate-100 border bg-white dark:bg-slate-900 dark:border-slate-800 rounded-xl hover:shadow-lg transition-shadow duration-200 p-6 shadow-xl">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-slate-800 dark:text-white">
                      New Reminder
                    </h3>
                    <button
                      onClick={() => setShowModal(false)}
                      className="hover:dark:bg-slate-800 hover:bg-sky-50 rounded-md cursor-pointer text-slate-400 hover:dark:text-white hover:text-black p-1.5"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="space-y-3 flex flex-col xl:w-95 w-85">
                    <input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Reminder title..."
                      className="flex-1 dark:bg-[#1E293B] border-slate-300 px-4 py-1.5 rounded-lg placeholder:text-sm outline-none transition-all duration-200 focus:border-[#0284C7] border dark:border-slate-600"
                    />

                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1.5">
                        Date & Time
                      </label>
                      <input
                        type="datetime-local"
                        value={datetime}
                        onChange={(e) => setDatetime(e.target.value)}
                        className="w-full dark:bg-[#1E293B] border-slate-300 px-4 py-1.5 rounded-lg placeholder:text-sm outline-none transition-all duration-200 focus:border-[#0284C7] border dark:border-slate-600"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        onClick={() => setShowModal(false)}
                        className="dark:bg-slate-800 dark:hover:bg-slate-700 px-4 py-1.5 rounded-lg cursor-pointer bg-sky-50 hover:bg-sky-100 text-slate-700 dark:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleAdd}
                        className="bg-sky-600 py-1.5 px-4 rounded-lg cursor-pointer hover:bg-sky-700 text-white"
                      >
                        Set Reminder
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}

export default Reminders;
