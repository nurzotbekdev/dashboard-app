import { create } from "zustand";
import { persist } from "zustand/middleware";
import { format } from "date-fns";

const uid = () => Math.random().toString(36).slice(2, 9);
const today = () => format(new Date(), "yyyy-MM-dd");

type Task = {
  id: string;
  title: string;
  priority: "low" | "medium" | "high";
  completed: boolean;
  date: string;
  createdAt: string;
  completedAt?: string | null;
};

type Note = {
  id: string;
  title: string;
  content: string;
  summary: string | null;
  createdAt: string;
  updatedAt?: string;
};

type Reminder = {
  id: string;
  title: string;
  datetime: string;
  done: boolean;
  createdAt: string;
};

type AppStore = {
  darkMode: boolean;
  toggleDarkMode: () => void;
  initTheme: () => void;

  tasks: Task[];

  addTask: (task: {
    title: string;
    priority?: "low" | "medium" | "high";
    date?: string;
  }) => void;

  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;

  notes: Note[];
  addNote: (note: { title?: string; content: string }) => void;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;

  reminders: Reminder[];
  addReminder: (reminder: { title: string; datetime: string }) => void;
  toggleReminder: (id: string) => void;
  deleteReminder: (id: string) => void;
};

const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      darkMode: false,

      toggleDarkMode: () => {
        const next = !get().darkMode;
        set({ darkMode: next });
        if (typeof window !== "undefined") {
          document.documentElement.classList.toggle("dark", next);
        }
      },

      initTheme: () => {
        const { darkMode } = get();
        document.documentElement.classList.toggle("dark", darkMode);
      },

      tasks: [],

      addTask: (task) =>
        set((state) => ({
          tasks: [
            {
              id: uid(),
              title: task.title,
              priority: task.priority || "medium",
              completed: false,
              date: task.date || today(),
              createdAt: new Date().toISOString(),
            },
            ...state.tasks,
          ],
        })),

      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, ...updates } : task,
          ),
        })),

      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        })),

      toggleTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? {
                  ...task,
                  completed: !task.completed,
                  completedAt: !task.completed
                    ? new Date().toISOString()
                    : null,
                }
              : task,
          ),
        })),

      notes: [],

      addNote: (note) =>
        set((state) => ({
          notes: [
            {
              id: uid(),
              title: note.title || "Untitled Note",
              content: note.content,
              summary: null,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
            ...state.notes,
          ],
        })),

      updateNote: (id, updates) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id
              ? { ...n, ...updates, updatedAt: new Date().toISOString() }
              : n,
          ),
        })),

      deleteNote: (id) =>
        set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      reminders: [],

      addReminder: (reminder) =>
        set((s) => ({
          reminders: [
            ...s.reminders,
            {
              id: uid(),
              title: reminder.title,
              datetime: reminder.datetime,
              done: false,
              createdAt: new Date().toISOString(),
            },
          ],
        })),

      toggleReminder: (id) =>
        set((s) => ({
          reminders: s.reminders.map((r) =>
            r.id === id ? { ...r, done: !r.done } : r,
          ),
        })),

      deleteReminder: (id) =>
        set((s) => ({ reminders: s.reminders.filter((r) => r.id !== id) })),
    }),
    {
      name: "app-storage",
      partialize: (state) => ({
        tasks: state.tasks,
        notes: state.notes,
        reminders: state.reminders,
        darkMode: state.darkMode,
      }),
    },
  ),
);

export default useAppStore;
