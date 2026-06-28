"use client";

import { useState, FormEvent } from "react";
import { CheckSquare, Plus, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";

import { suggestTasks } from "@/app/Services/aiService";
import useAppStore from "@/app/Store/useAppStore";

import TaskItem from "@/app/Dashbaord/Tasks/taskItem";

type Priority = "low" | "medium" | "high";

type Suggestion = {
  title: string;
  priority: "low" | "medium" | "high";
};

const FILTERS = ["all", "pending", "completed", "high", "medium", "low"];

function Tasks() {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [filter, setFilter] = useState("all");

  const [goal, setGoal] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [added, setAdded] = useState<Set<string>>(new Set());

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

  const handleGenerate = async () => {
    if (!goal.trim()) {
      toast.error("Enter a goal first!");
      return;
    }
    setLoading(true);
    setSuggestions([]);
    setAdded(new Set());
    try {
      const results = await suggestTasks(goal);
      setSuggestions(results);
      toast.success(`${results.length} suggestions ready!`);
    } catch {
      toast.error("AI service unavailable");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = (task: Suggestion) => {
    addTask(task);
    setAdded((prev) => new Set(prev).add(task.title));
    toast.success("Added to your tasks!");
  };

  const styles: any = {
    high: "bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400",
    medium:
      "bg-orange-50 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400",
    low: "bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-400",
  };

  const tasks = useAppStore((s) => s.tasks);

  const filtered = tasks.filter((t) => {
    if (filter === "pending") return !t.completed;
    if (filter === "completed") return t.completed;
    if (["high", "medium", "low"].includes(filter))
      return t.priority === filter && !t.completed;
    return true;
  });

  return (
    <>
      <div className="space-y-8 w-full">
        <div className="border-slate-100 border bg-white dark:bg-slate-900 dark:border-slate-800 rounded-xl p-5 space-y-4 hover:shadow-lg shadow-md transition-shadow duration-200">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-5">
            Add Task
          </h3>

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

        <div className="border-slate-100 border bg-white dark:bg-slate-900 dark:border-slate-800 rounded-xl hover:shadow-lg shadow-md transition-shadow duration-200 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center">
              <Sparkles size={16} className="text-purple-500" />
            </div>

            <div>
              <h3 className="font-bold text-sm text-slate-800 dark:text-white">
                AI Task Suggestions
              </h3>
              <p className="text-xs text-slate-400">
                Tell AI your goal & get smart tasks
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
              placeholder="e.g. I want to be more productive toaday..."
              className="dark:bg-[#1E293B] border-slate-300 px-4 py-2 rounded-lg placeholder:text-sm outline-none transition-all duration-200 focus:border-[#0284C7] border dark:border-slate-600 flex-1 text-sm"
            />

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="flex items-center gap-1 bg-[#0284C7] hover:bg-[#055f8b] text-[#FFFFFF] px-3 py-1 rounded-md cursor-pointer shrink-0 min-w-27.5 justify-center"
            >
              {loading ? (
                <>
                  <svg
                    width={15}
                    height={15}
                    viewBox="0 0 24 24"
                    fill="none"
                    className="animate-spin"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4Z"
                    />
                  </svg>
                  Thinking...
                </>
              ) : (
                <>
                  <Sparkles size={15} /> Suggest
                </>
              )}
            </button>
          </div>

          <AnimatePresence>
            {suggestions.length > 0 && (
              <motion.ul
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-2"
              >
                {suggestions.map((s, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.07 }}
                    className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700"
                  >
                    <span
                      className={`badge rounded-full text-sm px-3 py-0.5 flex items-center ${styles[s.priority]}`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current me-1" />
                      {s.priority}
                    </span>

                    <span className="flex-1 text-sm text-slate-700 dark:text-slate-200">
                      {s.title}
                    </span>
                    <button
                      onClick={() => handleAdd(s)}
                      disabled={added.has(s.title)}
                      className={
                        added.has(s.title)
                          ? "inline-flex items-center gap-1 rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 px-3 py-1 text-sm font-medium"
                          : "hover:bg-sky-50 dark:hover:bg-slate-800 p-2 rounded-lg cursor-pointer group"
                      }
                    >
                      {added.has(s.title) ? (
                        <>
                          <span>✓</span>
                          <span>Added</span>
                        </>
                      ) : (
                        <Plus
                          size={15}
                          className="text-sky-600 dark:group-hover:text-white group-hover:text-black"
                        />
                      )}
                    </button>
                  </motion.li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>

        <div className="flex gap-2 flex-wrap">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                filter === f
                  ? "bg-sky-600 text-white shadow-sm"
                  : "bg-white text-slate-500 border border-slate-200 hover:border-sky-300 dark:hover:border-slate-700 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-400"
              }`}
            >
              {f}
              {f === "all" && ` (${tasks.length})`}
            </button>
          ))}
        </div>

        <div className="border-slate-100 border bg-white dark:bg-slate-900 dark:border-slate-800 rounded-xl hover:shadow-lg shadow-md transition-shadow duration-200 p-5 space-y-4">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
                <CheckSquare size={24} className="text-slate-400" />
              </div>

              <p className="font-semibold text-slate-700 dark:text-slate-200">
                Not task here
              </p>

              <p className="text-sm text-slate-400 mt-1 max-w-xs">
                Add some tasks or try a different filter.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <AnimatePresence mode="popLayout">
                  {filtered.map((t) => (
                    <TaskItem key={t.id} task={t} />
                  ))}
                </AnimatePresence>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}

export default Tasks;
