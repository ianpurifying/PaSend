"use client";

import { useEffect, useState } from "react";

interface StatsData {
  totalSpent: string;
  totalTasks: number;
  savings: number;
}

export default function StatsCards({ refreshKey }: { refreshKey: number }) {
  const [stats, setStats] = useState<StatsData>({
    totalSpent: "0.00",
    totalTasks: 0,
    savings: 93,
  });
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/transactions?limit=1");
        if (res.ok) {
          const data = await res.json();
          setStats(data.stats);
          setAnimate(true);
          setTimeout(() => setAnimate(false), 600);
        }
      } catch {
        // Use default stats on error
      }
    }
    fetchStats();
  }, [refreshKey]);

  const cards = [
    {
      label: "Total Spent",
      value: `$${stats.totalSpent}`,
      sublabel: "USDC on Morph",
      icon: "💰",
      gradient: "from-indigo-500/20 to-purple-500/20",
      borderGlow: "hover:shadow-indigo-500/20",
    },
    {
      label: "Agent Tasks",
      value: stats.totalTasks.toString(),
      sublabel: "Completed",
      icon: "🤖",
      gradient: "from-cyan-500/20 to-blue-500/20",
      borderGlow: "hover:shadow-cyan-500/20",
    },
    {
      label: "Cost Savings",
      value: `${stats.savings}%`,
      sublabel: "vs. Traditional",
      icon: "📉",
      gradient: "from-emerald-500/20 to-teal-500/20",
      borderGlow: "hover:shadow-emerald-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {cards.map((card, i) => (
        <div
          key={card.label}
          className={`glass-card p-6 bg-gradient-to-br ${card.gradient} transition-all duration-300 ${card.borderGlow} hover:shadow-lg`}
          style={{ animationDelay: `${i * 100}ms` }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-400">
              {card.label}
            </span>
            <span className="text-2xl">{card.icon}</span>
          </div>
          <div
            className={`text-3xl font-bold text-white mb-1 ${
              animate ? "count-up" : ""
            }`}
          >
            {card.value}
          </div>
          <div className="text-xs text-slate-500">{card.sublabel}</div>
        </div>
      ))}
    </div>
  );
}
