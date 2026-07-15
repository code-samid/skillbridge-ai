"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "How does SkillBridge AI verify professionals?",
    a: "Every professional profile goes through identity verification, portfolio review, and a skills assessment relevant to their category before it's approved and made visible to businesses.",
  },
  {
    q: "How does the AI-powered matching work?",
    a: "When you post a project, our matching engine scores available professionals against your required skills, budget, location, and past project outcomes, then surfaces the closest fits first.",
  },
  {
    q: "What does it cost to post a project?",
    a: "Posting a project is free. SkillBridge AI charges a small service fee only when a project is successfully completed and paid out.",
  },
  {
    q: "Can professionals work with international businesses?",
    a: "Yes. SkillBridge AI supports remote engagements across the countries currently represented on the platform, with currency and timezone details shown on each profile.",
  },
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="bg-card/50 px-6 py-20">
      <div className="mx-auto max-w-3xl">
        <h2 className="mb-10 text-center font-display text-3xl font-semibold text-text-primary">
          Frequently asked questions
        </h2>
        <div className="space-y-3">
          {FAQS.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div
                key={faq.q}
                className="rounded-xl border border-border bg-card shadow-soft"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="font-medium text-text-primary">{faq.q}</span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="shrink-0 text-text-muted"
                  >
                    <ChevronDown size={18} />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-4 text-sm text-text-secondary">{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
