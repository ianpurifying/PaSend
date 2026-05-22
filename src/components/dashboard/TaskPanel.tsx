"use client";

import { useState } from "react";

interface TaskPanelProps {
  onRun: (task: string) => void;
  isRunning: boolean;
}

const DEMO_TASKS = [
  "Write a 300-word blog post about coffee farming in Batangas, Philippines",
  "Create an article about remote work tips for Filipino freelancers",
  "Write about the benefits of using cryptocurrency for international payments",
  "Draft a guide on starting a freelance career on Upwork from the Philippines",
];

export default function TaskPanel({ onRun, isRunning }: TaskPanelProps) {
  const [task, setTask] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!task.trim() || isRunning) return;
    onRun(task.trim());
  };

  const handleQuickTask = (demoTask: string) => {
    if (isRunning) return;
    setTask(demoTask);
    onRun(demoTask);
  };

  return (
    <div className="glass-card p-6">
      <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <span className="text-xl">🚀</span>
        Run Agent Task
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <textarea
            id="task-input"
            value={task}
            onChange={(e) => setTask(e.target.value)}
            placeholder="Describe what you want your AI agent to create..."
            className="w-full h-24 px-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white placeholder-slate-500 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all text-sm"
            disabled={isRunning}
          />
        </div>

        <button
          id="run-agent-btn"
          type="submit"
          disabled={isRunning || !task.trim()}
          className="btn-primary w-full flex items-center justify-center gap-2 text-sm"
        >
          {isRunning ? (
            <>
              <svg
                className="animate-spin h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Agent Running...
            </>
          ) : (
            <>🚀 Run Agent Task</>
          )}
        </button>
      </form>

      {/* Quick demo tasks */}
      <div className="mt-4 pt-4 border-t border-slate-700/30">
        <p className="text-xs text-slate-500 mb-2">Quick demo tasks:</p>
        <div className="flex flex-wrap gap-2">
          {DEMO_TASKS.map((demoTask, i) => (
            <button
              key={i}
              onClick={() => handleQuickTask(demoTask)}
              disabled={isRunning}
              className="text-xs px-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700/30 text-slate-400 hover:text-white hover:border-indigo-500/30 hover:bg-indigo-500/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {demoTask.slice(0, 50)}...
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
