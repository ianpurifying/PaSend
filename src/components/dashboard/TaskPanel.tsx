"use client";

import { useState, useRef, useCallback } from "react";
import Button from "../ui/Button";
import Icon from "../ui/Icon";
import { motion } from "framer-motion";

interface TaskPanelProps {
  onRun: (task: string) => void;
  isRunning: boolean;
  cooldownRemaining: number;
}

const DEMO_TASKS = [
  "Write a 300-word blog post about coffee farming in Batangas",
  "Create an article about remote work tips for Filipino freelancers",
  "Draft a guide on starting a freelance career on Upwork",
];

const DEBOUNCE_MS = 500;

export default function TaskPanel({
  onRun,
  isRunning,
  cooldownRemaining,
}: TaskPanelProps) {
  const [task, setTask] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isDisabled = isRunning || cooldownRemaining > 0;

  const debouncedRun = useCallback(
    (taskText: string) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        onRun(taskText);
      }, DEBOUNCE_MS);
    },
    [onRun]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!task.trim() || isDisabled) return;
    debouncedRun(task.trim());
  };

  const handleQuickTask = (demoTask: string) => {
    if (isDisabled) return;
    setTask(demoTask);
    debouncedRun(demoTask);
  };

  return (
    <div className={`bg-[--color-elevated] border border-[--color-border] rounded-3xl p-2 shadow-sm transition-all duration-300 ${isDisabled ? "opacity-50 pointer-events-none" : "focus-within:shadow-md focus-within:border-[--color-border-hover]"}`}>
      <form onSubmit={handleSubmit} className="flex flex-col">
        <textarea
          id="task-input"
          value={task}
          onChange={(e) => setTask(e.target.value)}
          placeholder="What would you like the agent to create today?"
          disabled={isDisabled}
          className="w-full bg-transparent resize-none border-none outline-none p-2 sm:p-3 text-[15px] sm:text-base text-[--color-text-primary] placeholder:text-[--color-text-muted] min-h-[100px] focus:ring-0"
          autoFocus
        />

        <div className="flex items-center justify-between p-2 mt-2">
          {/* Quick Suggestions - hidden on very small screens, scrolls if needed */}
          <div className="hidden sm:flex items-center gap-2 overflow-x-auto no-scrollbar pr-4 max-w-[70%]">
            {DEMO_TASKS.map((demoTask, i) => (
               <button
                 key={i}
                 type="button"
                 onClick={() => handleQuickTask(demoTask)}
                 disabled={isDisabled}
                 className="shrink-0 text-[12px] font-medium px-3 py-1.5 rounded-full bg-[--color-bg] text-[--color-text-muted] hover:text-[--color-text-primary] border border-[--color-border] hover:border-[--color-border-hover] transition-all disabled:opacity-50 whitespace-nowrap"
               >
                 {demoTask.length > 30 ? `${demoTask.slice(0, 30)}...` : demoTask}
               </button>
            ))}
          </div>
          
          <div className="sm:hidden text-xs text-[--color-text-muted] px-2 font-medium">
            AI Assistant
          </div>

          <Button
            type="submit"
            variant="primary"
            disabled={isDisabled || !task.trim()}
            loading={isRunning}
            className="rounded-2xl px-6 py-2.5 shadow-sm ml-auto"
          >
            {!isRunning && <Icon name="sparkle" size={16} className="mr-1.5" />}
            {isRunning
              ? "Running..."
              : cooldownRemaining > 0
              ? `Wait ${cooldownRemaining}s`
              : "Generate"}
          </Button>
        </div>
      </form>
    </div>
  );
}
