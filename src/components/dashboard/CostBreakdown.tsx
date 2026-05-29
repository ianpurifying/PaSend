"use client";

import Card from "../ui/Card";
import Icon, { IconName } from "../ui/Icon";

export default function CostBreakdown() {
  const services = [
    {
      name: "Grammar Check",
      cost: "$0.01",
      traditional: "$12/mo",
      icon: "document" as IconName,
    },
    {
      name: "SEO Analysis",
      cost: "$0.02",
      traditional: "$12/mo",
      icon: "chart" as IconName,
    },
    {
      name: "Stock Image",
      cost: "$0.03",
      traditional: "$12.99/mo",
      icon: "image" as IconName,
    },
  ];

  return (
    <Card variant="default">
      <div className="flex items-center gap-2 mb-6">
        <Icon name="lightbulb" className="text-[#0071E3]" size={20} />
        <h2 className="text-lg font-semibold tracking-tight text-[--color-text-primary]">
          Cost Comparison
        </h2>
      </div>

      <div className="flex justify-between text-[11px] font-medium text-[--color-text-muted] uppercase tracking-wider mb-3 px-2 border-b border-[--color-border] pb-2">
        <span>PaSend (per use)</span>
        <span>Traditional (monthly)</span>
      </div>

      <div className="space-y-1">
        {services.map((service) => (
          <div key={service.name} className="flex items-center justify-between p-2 rounded-lg hover:bg-[--color-border-hover] transition-colors">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-[--color-elevated] flex items-center justify-center border border-[--color-border]">
                <Icon name={service.icon} size={16} className="text-[--color-text-primary]" />
              </div>
              <span className="text-[14px] font-medium text-[--color-text-primary]">{service.name}</span>
            </div>
            
            <div className="flex items-center gap-4">
              <span className="text-[14px] font-medium text-[--color-text-primary]">
                {service.cost}
              </span>
              <span className="text-[14px] text-[--color-text-muted] line-through w-16 text-right">
                {service.traditional}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-5 border-t border-[--color-border]">
        <div className="flex justify-between items-end mb-4">
          <div>
            <div className="text-[13px] font-medium text-[--color-text-muted] mb-1">
              PaSend Total
            </div>
            <div className="text-[32px] leading-none font-semibold tracking-tight text-[--color-text-primary]">
              $0.06
            </div>
          </div>
          <div className="text-right">
            <div className="text-[13px] font-medium text-[--color-text-muted] mb-1">
              Traditional
            </div>
            <div className="text-[24px] leading-none font-semibold tracking-tight text-[--color-text-muted] line-through">
              $36.99
            </div>
          </div>
        </div>
        
        <div className="bg-[--color-success-muted] border border-[--color-success] rounded-xl p-3 flex items-start gap-3">
          <Icon name="checkCircle" className="text-[--color-success] shrink-0 mt-0.5" size={18} />
          <div>
            <div className="text-[14px] font-semibold text-[--color-success]">93% Cost Savings</div>
            <div className="text-[13px] text-[--color-text-primary] leading-snug mt-0.5">
              A Filipino freelancer earning $500/month saves ~$400 per year by switching to pay-per-use AI tools.
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
