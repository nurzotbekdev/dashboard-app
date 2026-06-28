"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FileText,
  Plus,
  Sparkles,
  ChevronDown,
  ChevronUp,
  X,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import { format, parseISO } from "date-fns";

import useAppStore from "@/app/Store/useAppStore";
import { summarizeNote } from "@/app/Services/aiService";

function Notes() {
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const { updateNote, deleteNote } = useAppStore();

  const notes = useAppStore((s) => s.notes);
  const addNote = useAppStore((s) => s.addNote);

  const handleAdd = () => {
    if (!content.trim()) {
      toast.error("Note cannot be empty");
      return;
    }
    addNote({
      title: title.trim() || "Untitled Note",
      content: content.trim(),
    });
    setTitle("");
    setContent("");
    setShowModal(false);
    toast.success("Note saved!");
  };

  const handleSummarize = async (note: any) => {
    setLoading((prev) => ({
      ...prev,
      [note.id]: true,
    }));

    try {
      const summary = await summarizeNote(note.content);

      updateNote(note.id, {
        summary,
      });

      toast.success("Summary generated!");
    } catch {
      toast.error("Summarization failed");
    } finally {
      setLoading((prev) => ({
        ...prev,
        [note.id]: false,
      }));
    }
  };

  return (
    <>
      <div className="max-w-auto w-full space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-400">
              {notes.length} note {notes.length !== 1 ? "s" : ""} stored
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1 text-white bg-sky-600 hover:bg-sky-700 transition-colors duration-300 cursor-pointer py-2 px-5 rounded-lg font-medium text-sm"
          >
            <Plus size={15} /> New Note
          </button>
        </div>

        {notes.length === 0 ? (
          <div className="border-slate-100 border bg-white dark:bg-slate-900 dark:border-slate-800 rounded-xl hover:shadow-lg shadow-md transition-shadow duration-200">
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
                <FileText size={24} className="text-slate-400" />
              </div>

              <p className="font-semibold text-slate-700 dark:text-slate-200">
                No notes yet
              </p>

              <p className="text-sm text-slate-400 mt-1 max-w-xs">
                Create your first note and use AI to summarize it instantly.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 gap-4">
              <AnimatePresence mode="popLayout">
                {notes.map((note) => (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 1, y: -10 }}
                    className="border-slate-100 border bg-white dark:bg-slate-900 dark:border-slate-800 rounded-xl hover:shadow-lg shadow-md p-5 space-y-3 hover:shadow-card-hover transition-shadow duration-200"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-sm text-slate-800 dark:text-white">
                          {note.title}
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {format(
                            parseISO(note.updatedAt!),
                            "MMM d, yyyy · h:mm a",
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => handleSummarize(note)}
                          disabled={loading[note.id]}
                          className="p-1.5 dark:hover:text-white hover:text-black rounded-lg cursor-pointer transition-colors duration-300 text-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/20"
                          title="Summarize with AI"
                        >
                          {loading[note.id] ? (
                            <svg
                              width={14}
                              height={14}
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
                          ) : (
                            <Sparkles size={14} />
                          )}
                        </button>

                        <button
                          onClick={() => deleteNote(note.id)}
                          className="hover:bg-sky-50 dark:hover:text-white dark:hover:bg-[#1E293B] rounded-md cursor-pointer p-1.5 text-red-400 hover:text-red-600 transition-colors duration-300"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                      {note.content}
                    </p>

                    {note.summary && (
                      <div>
                        <button
                          onClick={() =>
                            setExpanded((prev) => ({
                              ...prev,
                              [note.id]: !prev[note.id],
                            }))
                          }
                          className="flex items-center gap-1.5 text-xs font-semibold text-purple-600 dark:text-purple-400 hover:text-purple-700 cursor-pointer"
                        >
                          <Sparkles size={12} />
                          AI Summary
                          {expanded[note.id] ? (
                            <ChevronUp size={12} />
                          ) : (
                            <ChevronDown size={12} />
                          )}
                        </button>

                        {expanded[note.id] && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            className="mt-2 px-3 py-2 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800"
                          >
                            <p className="text-xs text-purple-700 dark:text-purple-300 leading-relaxed">
                              {note.summary}
                            </p>
                          </motion.div>
                        )}
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </>
        )}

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
                      New Note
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
                      placeholder="Note title (optional)"
                      className="flex-1 dark:bg-[#1E293B] border-slate-300 px-4 py-1.5 rounded-lg placeholder:text-sm outline-none transition-all duration-200 focus:border-[#0284C7] border dark:border-slate-600"
                    />
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Write your note here..."
                      rows={6}
                      className="flex-1 resize-none dark:bg-[#1E293B] border-slate-300 px-4 py-1.5 rounded-lg placeholder:text-sm outline-none transition-all duration-200 focus:border-[#0284C7] border dark:border-slate-600"
                    />

                    <div className="flex justify-end items-center gap-2">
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
                        Save Note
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

export default Notes;
