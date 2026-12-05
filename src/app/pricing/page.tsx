import "../landing.css";
import Link from "next/link";
import { MarketingNav } from "@/components/MarketingNav";

const PLANS = [
  {
    name: "Starter",
    price: "$0",
    period: "forever",
    description: "Everything you need for personal reasoning and daily problem-solving.",
    featured: false,
    features: [
      "Unlimited local & saved conversations",
      "DeepThink structured reasoning toggle",
      "Rename & delete conversation history",
      "Connect your own OpenAI or Gemini API key",
    ],
    cta: "Start Free",
  },
  {
    name: "Pro",
    price: "$12",
    period: "per month",
    description: "Built for builders, analysts, and founders who rely on structured AI daily.",
    featured: true,
    features: [
      "Everything in Starter",
      "Priority low-latency model routing",
      "Extended conversation context window",
      "Early access to workspace & export tools",
    ],
    cta: "Start Free Trial",
  },
  {
    name: "Team",
    price: "$29",
    period: "per seat / month",
    description: "Shared intelligence and governance for product and research teams.",
    featured: false,
    features: [
      "Everything in Pro",
      "Team-wide prompt & reasoning templates",
      "Centralized usage & analytics dashboard",
      "Dedicated onboarding & priority support",
    ],
    cta: "Get Started",
  },
];

export default function PricingPage() {
  return (
    <div className="section-one min-h-screen bg-[#0c0c0c] text-[#fafafa] flex flex-col">
      <div className="page flex-1">
        <MarketingNav activePath="/pricing" />

        <main className="mx-auto w-full max-w-5xl flex-1 py-14 md:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#ffd400]">
              Pricing
            </p>
            <h1 className="mt-3 text-3xl font-medium tracking-[-0.025em] text-[#fafafa] sm:text-5xl leading-[1.08]">
              Simple, transparent plans.
            </h1>
            <p className="mt-4 text-base text-[#9e9e9e] leading-relaxed">
              Start free with your own API key, or upgrade when your workflow demands more.
            </p>
          </div>

          <div className="mt-12 grid gap-5 lg:grid-cols-3 items-stretch">
            {PLANS.map((plan) => (
              <div key={plan.name} className="relative isolate flex">
                {plan.featured && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 -bottom-1 -z-10 rounded-2xl opacity-95 blur-[0.4px]"
                    style={{
                      background:
                        "linear-gradient(90deg, #ffe776 0%, #ffd400 22%, #ffd000 40%, #c9c93c 60%, #86ca8a 76%, #78d0cd 100%)",
                    }}
                  />
                )}

                <article className="flex w-full flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111111] p-7 shadow-[0_2px_40px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.04)]">
                  <div>
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-medium text-[#fafafa]">{plan.name}</h2>
                      {plan.featured && (
                        <span className="rounded-full border border-[#ffd400]/40 bg-[#ffd400]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#ffe776]">
                          Recommended
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="text-4xl font-medium tracking-tight text-[#fafafa]">
                        {plan.price}
                      </span>
                      <span className="text-xs text-[#8b8b8d]">/ {plan.period}</span>
                    </div>

                    <p className="mt-3 text-sm text-[#9e9e9e] leading-relaxed">
                      {plan.description}
                    </p>

                    <ul className="mt-6 space-y-3 border-t border-white/[0.065] pt-6 text-sm text-[#d6d6d6]">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{
                              background:
                                "linear-gradient(105deg, #f5c40a 0%, #6ac6a0 65%, #22c0cf 100%)",
                            }}
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8">
                    <Link
                      href="/chat"
                      className={`flex w-full items-center justify-center rounded-full py-2.5 text-sm font-medium transition-all ${
                        plan.featured
                          ? "bg-white text-[#0c0c0c] hover:bg-[#ededed]"
                          : "border border-white/20 bg-white/[0.03] text-[#fafafa] hover:bg-white/[0.08]"
                      }`}
                    >
                      {plan.cta}
                    </Link>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
