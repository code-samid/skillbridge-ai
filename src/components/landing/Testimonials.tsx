"use client";

import { motion } from "framer-motion";
import { Quote } from "lucide-react";
import { Card } from "@/components/ui/Card";

const TESTIMONIALS = [
  {
    quote:
      "We hired a developer through SkillBridge for a six-week sprint and the AI matching genuinely found us someone with the right stack experience — not just keyword matches.",
    name: "Elina Saarinen",
    role: "Operations Lead, Kuopio Digital Oy",
  },
  {
    quote:
      "The verification badges gave us the confidence to hire internationally for the first time. Communication and payment were both handled inside the platform.",
    name: "Marcus Weber",
    role: "Founder, Nordkap Logistics",
  },
  {
    quote:
      "As a freelance designer, the profile review process felt thorough rather than bureaucratic. Leads have been consistent since I got verified.",
    name: "Ahmet Rahman",
    role: "Brand Designer, SkillBridge Professional",
  },
];

export function Testimonials() {
  return (
    <section className="px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-10 text-center font-display text-3xl font-semibold text-text-primary">
          What businesses and professionals say
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
            >
              <Card className="flex h-full flex-col p-6">
                <Quote size={20} className="text-brand" />
                <p className="mt-3 flex-1 text-sm text-text-secondary">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="mt-5 border-t border-border pt-4">
                  <p className="text-sm font-semibold text-text-primary">{t.name}</p>
                  <p className="text-xs text-text-muted">{t.role}</p>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
