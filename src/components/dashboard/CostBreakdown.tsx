"use client";

export default function CostBreakdown() {
  const services = [
    {
      name: "Grammar Check",
      cost: "$0.01",
      traditional: "$12/mo",
      icon: "📝",
      color: "bg-indigo-500",
      width: "w-[17%]", // 0.01 / 0.06
    },
    {
      name: "SEO Analysis",
      cost: "$0.02",
      traditional: "$12/mo",
      icon: "📊",
      color: "bg-cyan-500",
      width: "w-[33%]", // 0.02 / 0.06
    },
    {
      name: "Stock Image",
      cost: "$0.03",
      traditional: "$12.99/mo",
      icon: "🖼️",
      color: "bg-emerald-500",
      width: "w-[50%]", // 0.03 / 0.06
    },
  ];

  return (
    <div className="glass-card p-6">
      <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <span className="text-xl">💡</span>
        Cost Comparison
      </h2>

      {/* PaSend vs Traditional header */}
      <div className="flex justify-between text-xs text-slate-500 mb-4 px-1">
        <span>PaSend (per use)</span>
        <span>Traditional (monthly)</span>
      </div>

      <div className="space-y-4">
        {services.map((service) => (
          <div key={service.name}>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <span>{service.icon}</span>
                <span className="text-sm text-white">{service.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-emerald-400">
                  {service.cost}
                </span>
                <span className="text-xs text-slate-600">vs</span>
                <span className="text-sm text-red-400 line-through">
                  {service.traditional}
                </span>
              </div>
            </div>
            {/* Bar */}
            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full ${service.color} rounded-full transition-all duration-1000`}
                style={{
                  width: service.width.replace("w-[", "").replace("]", ""),
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Total comparison */}
      <div className="mt-6 pt-4 border-t border-slate-700/30">
        <div className="flex justify-between items-end">
          <div>
            <div className="text-xs text-slate-500 mb-1">
              Total per task (PaSend)
            </div>
            <div className="text-2xl font-bold text-emerald-400">$0.06</div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500 mb-1">
              Traditional monthly
            </div>
            <div className="text-2xl font-bold text-red-400 line-through">
              $36.99
            </div>
          </div>
        </div>
        <div className="mt-3 text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <span className="text-emerald-400 font-bold text-sm">
              93% savings
            </span>
            <span className="text-xs text-emerald-500">
              — $400/year for a Filipino freelancer
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
