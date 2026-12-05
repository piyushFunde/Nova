"use client";

import { useState } from "react";

export interface FaqItem {
  question: string;
  answer: string;
}

interface FaqAccordionProps {
  items: FaqItem[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <div
            key={item.question}
            className="rounded-2xl border border-white/[0.075] bg-[#111111] transition-colors hover:border-white/15"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : index)}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
            >
              <span className="text-base font-medium text-[#fafafa]">{item.question}</span>
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 text-sm text-[#bcbcbc]"
                aria-hidden="true"
              >
                {isOpen ? "−" : "+"}
              </span>
            </button>

            {isOpen && (
              <div className="border-t border-white/[0.06] px-6 pb-5 pt-4 text-sm leading-relaxed text-[#9e9e9e]">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
