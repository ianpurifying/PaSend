"use client";

import { useEffect, useState } from "react";
import Card from "../ui/Card";
import Icon from "../ui/Icon";
import { motion } from "framer-motion";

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

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/transactions?limit=1");
        if (res.ok) {
          const data = await res.json();
          setStats(data.stats);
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
      value: `${stats.totalSpent} ETH`,
      sublabel: "ETH on Morph",
      icon: "creditCard" as const,
      color: "text-[#0071E3]",
    },
    {
      label: "Agent Tasks",
      value: stats.totalTasks.toString(),
      sublabel: "Completed",
      icon: "robot" as const,
      color: "text-[--color-text-primary]",
    },
    {
      label: "Cost Savings",
      value: `${stats.savings}%`,
      sublabel: "vs. Traditional",
      icon: "chart" as const,
      color: "text-[#34C759]",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {cards.map((card, i) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
        >
          <Card variant="default" className="flex flex-col relative overflow-hidden">
            <div className="flex justify-between items-start mb-4">
              <span className="text-sm font-medium text-[--color-text-muted]">
                {card.label}
              </span>
              <Icon name={card.icon} className={card.color} size={20} />
            </div>
            
            <div className="text-[32px] leading-none font-semibold tracking-tight text-[--color-text-primary] mb-1">
              {card.value}
            </div>
            
            <div className="text-xs text-[--color-text-muted]">
              {card.sublabel}
            </div>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
