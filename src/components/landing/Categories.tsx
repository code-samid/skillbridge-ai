"use client";

import { motion } from "framer-motion";
import {
  Code2,
  Palette,
  TrendingUp,
  Languages,
  Calculator,
  Camera,
  Megaphone,
  Wrench,
} from "lucide-react";

const CATEGORIES = [
  { icon: Code2, label: "Development", count: 640 },
  { icon: Palette, label: "Design", count: 410 },
  { icon: TrendingUp, label: "Marketing", count: 380 },
  { icon: Languages, label: "Translation", count: 190 },
  { icon: Calculator, label: "Accounting", count: 150 },
  { icon: Camera, label: "Photography", count: 220 },
  { icon: Megaphone, label: "Consulting", count: 260 },
  { icon: Wrench, label: "Engineering", count: 175 },
];

export function Categories() {
  return (
    <section className="bg-card/50 px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-10 text-center font-display text-3xl font-semibold text-text-primary">
          Browse by category
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {CATEGORIES.map((cat, i) => (
            <motion.button
              key={cat.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: i * 0.04 }}
              className="flex flex-col items-start gap-3 rounded-xl2 border border-border bg-card p-5 text-left shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-soft-lg"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal/10 text-teal">
                <cat.icon size={20} />
              </span>
              <span>
                <span className="block font-medium text-text-primary">{cat.label}</span>
                <span className="text-xs text-text-muted">{cat.count} professionals</span>
              </span>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
