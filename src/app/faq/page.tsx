import "../landing.css";
import Link from "next/link";
import { FaqAccordion, FaqItem } from "@/components/FaqAccordion";
import { MarketingNav } from "@/components/MarketingNav";

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "What makes Nova different from a standard AI chat?",
    answer:
      "Nova is built around structured reasoning rather than generic chat replies. It encourages breaking down tradeoffs, dimensions, and next steps so you can make clearer decisions.",
  },
  {
    question: "How does DeepThink mode work?",
    answer:
      "When DeepThink is enabled in the chat composer, Nova instructs the model to reason step by step and organize its response into clear, structured sections before concluding.",
  },
  {
    question: "Which AI models and providers are supported?",
    answer:
      "The Spring Boot backend supports OpenAI as well as any OpenAI-compatible endpoint—including Google Gemini, Groq, OpenRouter, or local Ollama—via OPENAI_BASE_URL, OPENAI_API_KEY, and OPENAI_MODEL.",
  },
  {
    question: "Are my conversations saved privately?",
    answer:
      "Yes. Accounts use BCrypt-hashed passwords and stateless JWT authentication. Every conversation and message is scoped to your account and stored in your configured database.",
  },
  {
    question: "Can I rename or delete past conversations?",
    answer:
      "Yes. From the chat sidebar you can create new conversations, rename any thread inline, or permanently delete conversations you no longer need.",
  },
  {
    question: "Is Nova free to get started?",
    answer:
      "Yes. You can create an account on the Starter plan for free and connect your own OpenAI or Gemini API key right away.",
  },
];

export default function FaqPage() {
  return (
    <div className="section-one min-h-screen bg-[#0c0c0c] text-[#fafafa] flex flex-col">
      <div className="page flex-1">
        <MarketingNav activePath="/faq" />

        <main className="mx-auto w-full max-w-3xl flex-1 py-14 md:py-20">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#78d0cd]">
              FAQ
            </p>
            <h1 className="mt-3 text-3xl font-medium tracking-[-0.025em] text-[#fafafa] sm:text-5xl leading-[1.08]">
              Frequently asked questions.
            </h1>
            <p className="mt-4 text-base text-[#9e9e9e] leading-relaxed">
              Answers about how Nova works, supported AI models, and your workspace privacy.
            </p>
          </div>

          <div className="mt-10">
            <FaqAccordion items={FAQ_ITEMS} />
          </div>

          <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-white/[0.065] bg-[#111111] p-6">
            <div>
              <h2 className="text-base font-medium text-[#fafafa]">Still have questions?</h2>
              <p className="mt-1 text-xs text-[#9e9e9e]">
                Jump into the workspace and try Nova directly.
              </p>
            </div>
            <Link href="/chat" className="start-free shrink-0">
              Start Free
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}
