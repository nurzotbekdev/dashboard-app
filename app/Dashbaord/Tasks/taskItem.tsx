"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Pencil, X, Save, Trash2 } from "lucide-react";
import useAppStore from "@/app/Store/useAppStore";
import toast from "react-hot-toast";

type Priority = "low" | "medium" | "high";

type Task = {
  id: string;
  title: string;
  priority: Priority;
  completed: boolean;
  date: string;
};

function TaskItem({ task }: { task: Task }) {
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editPriority, setEditPriority] = useState(task.priority);

  const { toggleTask, updateTask, deleteTask } = useAppStore();

  const handleSave = () => {
    if (!editTitle.trim()) return;
    updateTask(task.id, { title: editTitle.trim(), priority: editPriority });
    setEditing(false);
    toast.success("Task updated");
  };

  const handleDelete = () => {
    deleteTask(task.id);
    toast.success("Task deleted");
  };

  const styles: Record<Priority, string> = {
    high: "bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400",
    medium:
      "bg-orange-50 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400",
    low: "bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-400",
  };

  const handlePriorityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setEditPriority(e.target.value as Priority);
  };
  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 10 }}
        className={`group flex items-start gap-3 p-4 rounded-xl border transition-all duration-150 ${task.completed ? "bg-slate-50 border-slate-100 dark:bg-slate-800/50 dark:border-slate-800" : "bg-white border-slate-100 hover:border-[#0285c773] hover:shadow-sm dark:hover:border-slate-800 dark:bg-slate-900 dark:border-slate-800"}`}
      >
        <button
          onClick={() => {
            toggleTask(task.id);
            !task.completed && toast.success("Task completed! 🎉");
          }}
          className={`mt-0.5 w-5 h-5 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all duration-150 cursor-pointer ${task.completed ? "bg-[#0284C7] border-[#0284C7] " : "border-slate-300 dark:border-slate-600 hover:border-[#0284C7] dark:hover:border-slate-600"}`}
        >
          {task.completed && (
            <Check size={11} className="text-white" strokeWidth={3} />
          )}
        </button>

        <div className="flex-1 min-w-0">
          {editing ? (
            <div className="space-y-2">
              <input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSave()}
                className="dark:bg-[#1E293B] w-full border-slate-300 px-4 py-1.5 rounded-lg placeholder:text-sm outline-none transition-all duration-200 focus:border-[#0284C7] border dark:border-slate-600"
                autoFocus
              />

              <select
                value={editPriority}
                onChange={handlePriorityChange}
                className="dark:bg-[#1E293B] w-auto text-sm border-slate-300 px-4 py-1.5 rounded-lg placeholder:text-sm outline-none transition-all duration-200 focus:border-[#0284C7] border dark:border-slate-600"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          ) : (
            <>
              <p
                className={`text-base font-medium leading-snug ${task.completed ? "line-through text-slate-400" : "text-slate-800 dark:text-slate-100"}`}
              >
                {task.title}
              </p>

              <div className="flex items-center gap-2 mt-1.5">
                <span
                  className={`badge rounded-full text-sm px-3 py-0.5 flex items-center ${styles[task.priority]}`}
                >
                  <span className="w-1.5 h-1.5 inline-block rounded-full bg-current me-1" />
                  {task.priority}
                </span>

                <span className="text-[12px] text-slate-400">{task.date}</span>
              </div>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {editing ? (
            <>
              <button
                onClick={handleSave}
                className="hover:text-black hover:bg-[#F1F5F9] dark:hover:text-[#E2E8F0] dark:hover:bg-[#1E293B] rounded-md cursor-pointer p-1.5 text-green-600"
              >
                <Save size={14} />
              </button>

              <button
                onClick={() => setEditing(false)}
                className="hover:text-black hover:bg-[#F1F5F9] dark:hover:text-[#E2E8F0] dark:hover:bg-[#1E293B] rounded-md cursor-pointer p-1.5 text-slate-400"
              >
                <X size={14} />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setEditing(true)}
                className="hover:text-black hover:bg-[#F1F5F9] dark:hover:text-[#E2E8F0] dark:hover:bg-[#1E293B] rounded-md cursor-pointer text-slate-500 p-1.5"
              >
                <Pencil size={14} />
              </button>

              <button
                onClick={handleDelete}
                className="hover:bg-[#F1F5F9] dark:hover:text-[#E2E8F0] dark:hover:bg-[#1E293B] rounded-md cursor-pointer p-1.5 text-red-400 hover:text-red-600"
              >
                <Trash2 size={14} />
              </button>
            </>
          )}
        </div>
      </motion.div>
    </>
  );
}

export default TaskItem;
