import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 relative overflow-hidden">
      {/* Background gradient effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      </div>

      {/* Nav */}
      <nav className="relative z-10 border-b border-slate-800/50 bg-slate-950/60 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                P
              </div>
              <span className="text-lg font-bold text-white">PaSend</span>
            </div>
            <Link
              href="/dashboard"
              className="btn-primary text-sm px-5 py-2.5"
            >
              Launch Dashboard →
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 mb-8">
          <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse" />
          <span className="text-xs text-indigo-300 font-medium">
            Built on Morph L2 · x402 Protocol
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
          The AI Payment Gateway
          <br />
          <span className="gradient-text">for Filipino Freelancers</span>
        </h1>

        <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          Your AI assistant pays for premium services{" "}
          <span className="text-white font-medium">per-use</span> via x402
          micropayments — not monthly subscriptions.{" "}
          <span className="text-emerald-400 font-semibold">
            $0.06/task instead of $37/month.
          </span>
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/dashboard"
            className="btn-primary text-base px-8 py-3.5 inline-flex items-center justify-center gap-2"
          >
            🚀 Try Live Demo
          </Link>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl border border-slate-700/50 text-slate-300 hover:text-white hover:border-slate-600 transition-all text-base font-medium"
          >
            ⭐ View on GitHub
          </a>
        </div>
      </section>

      {/* How It Works */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl sm:text-3xl font-bold text-white text-center mb-12">
          How It Works
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            {
              step: "1",
              icon: "📝",
              title: "Describe Task",
              desc: "Tell your AI agent what to create — a blog post, article, or any content.",
            },
            {
              step: "2",
              icon: "🤖",
              title: "AI Decides",
              desc: "Gemini AI generates a draft and selects premium services to polish it.",
            },
            {
              step: "3",
              icon: "💳",
              title: "x402 Pays",
              desc: "Agent autonomously pays for each service via x402 micropayments on Morph.",
            },
            {
              step: "4",
              icon: "✅",
              title: "Get Results",
              desc: "Polished content delivered. Total cost: $0.06 with full transparency.",
            },
          ].map((item) => (
            <div key={item.step} className="glass-card p-6 text-center group">
              <div className="text-3xl mb-4">{item.icon}</div>
              <div className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-indigo-500/20 text-indigo-400 text-xs font-bold mb-3">
                {item.step}
              </div>
              <h3 className="text-white font-semibold mb-2">{item.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Cost Comparison */}
      <section className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl sm:text-3xl font-bold text-white text-center mb-12">
          Save <span className="text-emerald-400">93%</span> on AI Tools
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Traditional */}
          <div className="glass-card p-6 border-red-500/20">
            <h3 className="text-red-400 font-semibold mb-4 flex items-center gap-2">
              ❌ Traditional Subscriptions
            </h3>
            <div className="space-y-3">
              {[
                { name: "Grammarly Premium", cost: "$12.00/mo" },
                { name: "Ahrefs/SEMrush Lite", cost: "$12.00/mo" },
                { name: "Shutterstock (10 imgs)", cost: "$12.99/mo" },
              ].map((item) => (
                <div
                  key={item.name}
                  className="flex justify-between text-sm"
                >
                  <span className="text-slate-400">{item.name}</span>
                  <span className="text-red-400">{item.cost}</span>
                </div>
              ))}
              <div className="pt-3 border-t border-slate-700/30 flex justify-between">
                <span className="text-white font-semibold">Monthly Total</span>
                <span className="text-red-400 font-bold text-lg">
                  $36.99/mo
                </span>
              </div>
            </div>
          </div>

          {/* PaSend */}
          <div className="glass-card p-6 border-emerald-500/20 glow-success">
            <h3 className="text-emerald-400 font-semibold mb-4 flex items-center gap-2">
              ✅ PaSend (Pay-per-Use)
            </h3>
            <div className="space-y-3">
              {[
                { name: "Grammar Check", cost: "$0.01/use" },
                { name: "SEO Analysis", cost: "$0.02/use" },
                { name: "Stock Image", cost: "$0.03/use" },
              ].map((item) => (
                <div
                  key={item.name}
                  className="flex justify-between text-sm"
                >
                  <span className="text-slate-400">{item.name}</span>
                  <span className="text-emerald-400">{item.cost}</span>
                </div>
              ))}
              <div className="pt-3 border-t border-slate-700/30 flex justify-between">
                <span className="text-white font-semibold">Per Task Total</span>
                <span className="text-emerald-400 font-bold text-lg">
                  $0.06
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center mt-8">
          <p className="text-slate-400 text-sm">
            For Maria, a Filipino freelancer earning $500/month, that{"'"}s{" "}
            <span className="text-emerald-400 font-semibold">
              $400 saved per year
            </span>{" "}
            — a month{"'"}s rent in Cebu.
          </p>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl sm:text-3xl font-bold text-white text-center mb-8">
          Built With
        </h2>
        <div className="flex flex-wrap justify-center gap-4">
          {[
            "Morph L2",
            "x402 Protocol",
            "USDC",
            "Gemini AI",
            "Next.js",
            "Solidity",
            "ethers.js",
            "Firestore",
          ].map((tech) => (
            <span
              key={tech}
              className="px-4 py-2 rounded-lg bg-slate-800/50 border border-slate-700/30 text-sm text-slate-300 font-medium"
            >
              {tech}
            </span>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h2 className="text-3xl font-bold text-white mb-4">
          Ready to See It in Action?
        </h2>
        <p className="text-slate-400 mb-8">
          Watch an AI agent autonomously pay for services — all on the Morph
          blockchain.
        </p>
        <Link
          href="/dashboard"
          className="btn-primary text-base px-10 py-4 inline-flex items-center gap-2"
        >
          🚀 Launch Dashboard
        </Link>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-800/30 py-8 text-center text-xs text-slate-600">
        <p>PaSend — The AI Payment Gateway for Filipino Freelancers</p>
        <p className="mt-1">
          Built during #MorphBuildSprint · Powered by x402 Protocol
        </p>
      </footer>
    </div>
  );
}
