import Link from "next/link";
import Nav from "@/components/Nav";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Icon from "@/components/ui/Icon";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      <Nav showDashboardLink />

      {/* Hero Section */}
      <section className="max-w-[1120px] mx-auto px-6 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F5F5F7] border border-[#E5E5E5] mb-8">
          <span className="h-1.5 w-1.5 rounded-full bg-[#34C759]" />
          <span className="text-[12px] font-medium text-[#6E6E73]">
            Built on Morph L2 · x402 Protocol
          </span>
        </div>

        <h1 className="text-[48px] sm:text-[64px] font-bold tracking-tight text-[#1D1D1F] leading-[1.1] max-w-4xl mx-auto mb-6">
          The AI Payment Gateway for Filipino Freelancers
        </h1>

        <p className="text-[20px] sm:text-[24px] text-[#6E6E73] max-w-3xl mx-auto mb-10 leading-[1.4] font-medium">
          Your AI assistant pays for premium services per-use via x402
          micropayments.{" "}
          <span className="text-[#1D1D1F]">
            $0.06/task instead of $37/month.
          </span>
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/dashboard">
            <Button
              variant="primary"
              className="h-[48px] px-8 text-[17px] w-full sm:w-auto"
            >
              Launch Demo
            </Button>
          </Link>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button
              variant="secondary"
              className="h-[48px] px-8 text-[17px] w-full sm:w-auto bg-[#F5F5F7] border-transparent hover:border-[#E5E5E5]"
            >
              View on GitHub
            </Button>
          </a>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-[#F5F5F7] py-24">
        <div className="max-w-[1120px] mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-[32px] sm:text-[40px] font-bold tracking-tight text-[#1D1D1F] mb-4">
              How It Works
            </h2>
            <p className="text-[17px] text-[#6E6E73] max-w-2xl mx-auto">
              A seamless, invisible payment experience powered by the x402
              protocol and Morph L2.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              {
                step: "1",
                icon: "document" as const,
                title: "Describe Task",
                desc: "Tell your AI agent what to create — a blog post, article, or any content.",
              },
              {
                step: "2",
                icon: "robot" as const,
                title: "AI Decides",
                desc: "Gemini generates a draft and intelligently selects premium services to polish it.",
              },
              {
                step: "3",
                icon: "creditCard" as const,
                title: "x402 Pays",
                desc: "Agent autonomously pays for each service via micropayments on Morph.",
              },
              {
                step: "4",
                icon: "checkCircle" as const,
                title: "Get Results",
                desc: "Polished content delivered instantly. Total cost: pennies per task.",
              },
            ].map((item) => (
              <Card
                key={item.step}
                variant="default"
                className="text-center p-8 border-none shadow-none bg-white"
              >
                <div className="h-12 w-12 rounded-2xl bg-[#F5F5F7] flex items-center justify-center mx-auto mb-6 text-[#1D1D1F]">
                  <Icon name={item.icon} size={24} />
                </div>
                <h3 className="text-[19px] font-semibold text-[#1D1D1F] mb-2">
                  {item.title}
                </h3>
                <p className="text-[15px] text-[#6E6E73] leading-relaxed">
                  {item.desc}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Cost Comparison */}
      <section className="py-24 border-t border-[#E5E5E5]">
        <div className="max-w-[1120px] mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-[32px] sm:text-[40px] font-bold tracking-tight text-[#1D1D1F] mb-4">
              Save 93% on AI Tools
            </h2>
            <p className="text-[17px] text-[#6E6E73] max-w-2xl mx-auto">
              For a Filipino freelancer earning $500/month, that&apos;s ~$400
              saved per year — a month&apos;s rent in Cebu.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Traditional */}
            <Card variant="default" className="p-8 border-[#E5E5E5]">
              <div className="flex items-center gap-3 mb-6 pb-6 border-b border-[#E5E5E5]">
                <div className="h-10 w-10 rounded-xl bg-[#FFEBEC] flex items-center justify-center text-[#FF3B30]">
                  <Icon name="error" size={20} />
                </div>
                <h3 className="text-[20px] font-semibold text-[#1D1D1F]">
                  Traditional Subscriptions
                </h3>
              </div>
              <div className="space-y-4">
                {[
                  { name: "Grammarly Premium", cost: "$12.00/mo" },
                  { name: "Ahrefs/SEMrush Lite", cost: "$12.00/mo" },
                  { name: "Shutterstock (10 imgs)", cost: "$12.99/mo" },
                ].map((item) => (
                  <div
                    key={item.name}
                    className="flex justify-between text-[15px]"
                  >
                    <span className="text-[#6E6E73]">{item.name}</span>
                    <span className="text-[#1D1D1F] font-medium">
                      {item.cost}
                    </span>
                  </div>
                ))}
                <div className="pt-6 mt-6 border-t border-[#E5E5E5] flex justify-between items-center">
                  <span className="text-[15px] font-semibold text-[#1D1D1F]">
                    Monthly Total
                  </span>
                  <span className="text-[24px] font-bold tracking-tight text-[#FF3B30]">
                    $36.99
                  </span>
                </div>
              </div>
            </Card>

            {/* PaSend */}
            <Card
              variant="default"
              className="p-8 border-[#C8EFCF] bg-[#E8F8EE]/30 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-[#34C759]" />
              <div className="flex items-center gap-3 mb-6 pb-6 border-b border-[#C8EFCF]">
                <div className="h-10 w-10 rounded-xl bg-[#34C759] flex items-center justify-center text-white">
                  <Icon name="checkCircle" size={20} />
                </div>
                <h3 className="text-[20px] font-semibold text-[#1D1D1F]">
                  PaSend (Pay-per-Use)
                </h3>
              </div>
              <div className="space-y-4">
                {[
                  { name: "Grammar Check", cost: "$0.01/use" },
                  { name: "SEO Analysis", cost: "$0.02/use" },
                  { name: "Stock Image", cost: "$0.03/use" },
                ].map((item) => (
                  <div
                    key={item.name}
                    className="flex justify-between text-[15px]"
                  >
                    <span className="text-[#1D1D1F]">{item.name}</span>
                    <span className="text-[#1D1D1F] font-medium">
                      {item.cost}
                    </span>
                  </div>
                ))}
                <div className="pt-6 mt-6 border-t border-[#C8EFCF] flex justify-between items-center">
                  <span className="text-[15px] font-semibold text-[#1D1D1F]">
                    Per Task Total
                  </span>
                  <span className="text-[24px] font-bold tracking-tight text-[#34C759]">
                    $0.06
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="bg-[#F5F5F7] py-24 border-t border-[#E5E5E5]">
        <div className="max-w-[1120px] mx-auto px-6 text-center">
          <h2 className="text-[24px] font-semibold tracking-tight text-[#1D1D1F] mb-8">
            Built with modern infrastructure
          </h2>
          <div className="flex flex-wrap justify-center gap-3 max-w-3xl mx-auto">
            {["Morph L2", "x402 Protocol"].map((tech) => (
              <span
                key={tech}
                className="px-4 py-2 rounded-full bg-white border border-[#E5E5E5] text-[14px] text-[#1D1D1F] font-medium shadow-sm"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E5E5E5] py-10 bg-white">
        <div className="max-w-[1120px] mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-5 w-5 rounded bg-[#1D1D1F] flex items-center justify-center text-white font-bold text-[10px]">
              P
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-[#1D1D1F]">
              PaSend
            </span>
          </div>
          <p className="text-[13px] text-[#8E8E93]">
            Built during #MorphBuildSprint · Powered by x402 Protocol
          </p>
        </div>
      </footer>
    </div>
  );
}
