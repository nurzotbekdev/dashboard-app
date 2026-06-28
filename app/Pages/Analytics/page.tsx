"use client";

import { motion } from "framer-motion";
import { TrendingUp, Target, Zap, AlertTriangle } from "lucide-react";

import { useAnalytics } from "@/app/Hooks/useAnalytics";
import {
  PriorityChart,
  ProductivityBar,
  WeeklyChart,
} from "@/app/Dashbaord/Analytics/charts";

function ScoreRing({ score }: any) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center">
      <svg width="140" height="140" className="-rotate-90">
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          className="text-slate-100 dark:text-slate-800"
        />

        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke={score > 70 ? "#22c55e" : score > 40 ? "#f97316" : "#ef4444"}
          strokeWidth="10"
          strokeDasharray={`${progress} ${circumference}`}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray 1s ease" }}
        />
      </svg>

      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-extrabold text-slate-800 dark:text-white">
          {score}%
        </span>
        <span className="text-xs text-slate-400">Score</span>
      </div>
    </div>
  );
}

interface WeeklyData {
  label: string;
  completed: number;
}

function getBestDay(weeklyData: WeeklyData[]): string {
  if (!weeklyData.length) return "-";

  const best = weeklyData.reduce(
    (prev, cur) => (cur.completed > prev.completed ? cur : prev),
    weeklyData[0],
  );

  return best.completed === 0 ? "-" : best.label;
}

type ColorType = "green" | "sky" | "orange" | "red";

type Insight = {
  icon: any;
  color: ColorType;
  label: string;
  value: string | number;
};

function Analytics() {
  const { weeklyData, stats, priorityData } = useAnalytics();

  const insights: Insight[] = [
    {
      icon: TrendingUp,
      color: "green",
      label: "Best day",
      value: getBestDay(weeklyData),
    },

    {
      icon: Target,
      color: "sky",
      label: "Tasks completed",
      value: stats.completed,
    },

    {
      icon: Zap,
      color: "orange",
      label: "Pending tasks",
      value: stats.pending,
    },

    {
      icon: AlertTriangle,
      color: "red",
      label: "High priority",
      value: stats.highPriority,
    },
  ];

  const colorCls = {
    green:
      "bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-400",
    sky: "bg-sky-50 text-sky-600 dark:bg-sky-900/30 dark:text-sky-400",
    orange:
      "bg-orange-50 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400",
    red: "bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400",
  };

  return (
    <>
      <div className="space-y-8 w-full">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {insights.map(({ icon: Icon, color, label, value }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="border-slate-100 border bg-white dark:bg-slate-900 dark:border-slate-800 rounded-xl hover:shadow-lg shadow-md transition-shadow duration-200 p-5"
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${colorCls[color]}`}
              >
                <Icon size={16} />
              </div>
              <p className="text-2xl font-extrabold text-slate-800dark:text-white">
                {value}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">{label}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 border-slate-100 border bg-white dark:bg-slate-900 dark:border-slate-800 rounded-xl hover:shadow-lg shadow-md transition-shadow duration-200 p-5">
            <h3 className="font-bold text-slate-800 dark:text-white mb-1">
              Weekly Overview
            </h3>

            <p className="text-sx text-slate-400 mb-4">
              Tasks created vs completed over the past 7 days
            </p>

            <WeeklyChart data={weeklyData} />
          </div>

          <div className="border-slate-100 border bg-white dark:bg-slate-900 dark:border-slate-800 rounded-xl hover:shadow-lg shadow-md transition-shadow duration-200 p-5 flex flex-col items-center justify-center">
            <h3 className="font-bold text-slate-800 dark:text-white mb-4">
              Productivity Score
            </h3>

            <div className="relative">
              <ScoreRing score={stats.score} />
            </div>
            <p className="text-xs text-slate-400 mt-3 text-center">
              {stats.score >= 70
                ? "🔥 Excellent work"
                : stats.score >= 40
                  ? "💪 Keep going!"
                  : "📈 Room to grow"}
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <div className="border-slate-100 border bg-white dark:bg-slate-900 dark:border-slate-800 rounded-xl hover:shadow-lg shadow-md transition-shadow duration-200 p-5">
            <h3 className="font-bold text-slate-800 dark:text-white mb-1">
              Daily Completions
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Tasks marked done each day this week
            </p>

            <ProductivityBar data={weeklyData} />
          </div>

          <div className="border-slate-100 border bg-white dark:bg-slate-900 dark:border-slate-800 rounded-xl hover:shadow-lg shadow-md transition-shadow duration-200 p-5">
            <h3 className="font-bold text-slate-800 dark:text-white mb-1">
              Tasks by Priority
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Breakdown of pending tasks
            </p>
            {priorityData.every((d) => d.value === 0) ? (
              <div className="flex items-center justify-center h-55 text-slate-400 text-sm">
                🎉 All tasks completed
              </div>
            ) : (
              <PriorityChart data={priorityData} />
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default Analytics;
