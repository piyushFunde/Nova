import "../landing.css";
import Link from "next/link";
import { MarketingNav } from "@/components/MarketingNav";

const BENEFITS = [
  {
    number: "01",
    title: "Structured Decision Frameworks",
    description:
      "Instead of vague wall-of-text answers, Nova breaks complex questions into clear dimensions, tradeoffs, and next steps.",
  },
  {
    number: "02",
    title: "DeepThink Reasoning Mode",
    description:
      "Toggle DeepThink whenever a problem requires step-by-step analysis, multi-angle evaluation, or careful edge-case checking.",
  },
  {
    number: "03",
    title: "Persistent Conversation History",
    description:
      "Every thread is saved to your account. Rename, revisit, or clean up past conversations anytime without losing context.",
  },
  {
    number: "04",
    title: "Multi-Provider AI Flexibility",
    description:
      "Connect OpenAI, Google Gemini, Groq, or any OpenAI-compatible endpoint through a single backend configuration.",
  },
  {
    number: "05",
    title: "Distraction-Free Dark Canvas",
    description:
      "Built on a calm #0c0c0c interface with crisp typography so you can focus on the thinking, not noisy dashboards.",
  },
  {
    number: "06",
    title: "Private, Account-Scoped Access",
    description:
      "Stateless JWT authentication and per-user conversation isolation keep your workspace and prompts strictly yours.",
  },
];

export default function BenefitsPage() {
  return (
    <div className="section-one min-h-screen bg-[#0c0c0c] text-[#fafafa] flex flex-col">
      <div className="page flex-1">
        <MarketingNav activePath="/benefits" />

        <main className="mx-auto w-full max-w-5xl flex-1 py-14 md:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#ffd400]">
              Benefits
            </p>
            <h1 className="mt-3 text-3xl font-medium tracking-[-0.025em] text-[#fafafa] sm:text-5xl leading-[1.08]">
              Why structured thinking changes everything.
            </h1>
            <p className="mt-4 text-base text-[#9e9e9e] leading-relaxed">
              Most chat tools optimize for speed of text. Nova is designed to sharpen how you
              frame problems, compare options, and reach confident decisions.
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFITS.map((item) => (
              <article
                key={item.number}
                className="rounded-2xl border border-white/[0.065] bg-[#111111] p-6 shadow-[0_2px_30px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.04)] flex flex-col justify-between"
              >
                <div>
                  <span
                    className="inline-block text-xs font-semibold tracking-wider bg-clip-text text-transparent"
                    style={{
                      backgroundImage:
                        "linear-gradient(90deg, #ffe776 0%, #ffd400 40%, #78d0cd 100%)",
                    }}
                  >
                    {item.number}
                  </span>
                  <h2 className="mt-3 text-lg font-medium tracking-tight text-[#fafafa]">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm text-[#9e9e9e] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-14 relative isolate">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 -bottom-1 -z-10 rounded-2xl opacity-90 blur-[0.4px]"
              style={{
                background:
                  "linear-gradient(90deg, #ffe776 0%, #ffd400 22%, #ffd000 40%, #c9c93c 60%, #86ca8a 76%, #78d0cd 100%)",
              }}
            />
            <div className="rounded-2xl border border-white/[0.065] bg-[#111111] p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
              <div>
                <h2 className="text-xl font-medium text-[#fafafa]">
                  Ready to think with structure?
                </h2>
                <p className="mt-1 text-sm text-[#9e9e9e]">
                  Create a free account and start your first conversation in seconds.
                </p>
              </div>
              <Link href="/chat" className="start-free shrink-0">
                Start Free
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
