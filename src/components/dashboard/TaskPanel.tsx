"use client";

import { useState, useRef, useCallback } from "react";
import Card from "../ui/Card";
import Button from "../ui/Button";
import { Textarea } from "../ui/Input";
import Icon from "../ui/Icon";
import { motion } from "framer-motion";

interface TaskPanelProps {
  onRun: (task: string) => void;
  isRunning: boolean;
  cooldownRemaining: number;
}

const DEMO_TASKS = [
  "Write a 300-word blog post about coffee farming in Batangas, Philippines",
  "Create an article about remote work tips for Filipino freelancers",
  "Draft a guide on starting a freelance career on Upwork from the Philippines",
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
    <Card variant="default">
      <div className="flex items-center gap-2 mb-6">
        <Icon name="sparkle" className="text-[#0071E3]" size={20} />
        <h2 className="text-lg font-semibold tracking-tight text-[#1D1D1F]">
          Run Agent Task
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Textarea
          id="task-input"
          value={task}
          onChange={(e) => setTask(e.target.value)}
          placeholder="Describe what you want your AI agent to create..."
          disabled={isDisabled}
          className="h-[100px] text-sm"
        />

        <Button
          type="submit"
          variant="primary"
          disabled={isDisabled || !task.trim()}
          loading={isRunning}
          className="w-full text-[15px]"
        >
          {!isRunning && <Icon name="send" size={16} />}
          {isRunning
            ? "Agent Running..."
            : cooldownRemaining > 0
            ? `Cooldown (${cooldownRemaining}s)`
            : "Run Agent Task"}
        </Button>
      </form>

      <div className="mt-6 pt-5 border-t border-[#E5E5E5]">
        <p className="text-xs font-medium text-[#8E8E93] mb-3">Quick demo tasks:</p>
        <div className="flex flex-wrap gap-2">
          {DEMO_TASKS.map((demoTask, i) => (
            <motion.button
              key={i}
              whileHover={!isDisabled ? { scale: 1.02 } : {}}
              whileTap={!isDisabled ? { scale: 0.98 } : {}}
              onClick={() => handleQuickTask(demoTask)}
              disabled={isDisabled}
              className="text-[13px] px-3.5 py-2 rounded-xl bg-[#F5F5F7] text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-[#E5E5E5] transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-left leading-snug"
            >
              {demoTask.length > 55 ? `${demoTask.slice(0, 55)}...` : demoTask}
            </motion.button>
          ))}
        </div>
      </div>
    </Card>
  );
}
