"use client";

import { motion } from "framer-motion";
import { Search, ShieldCheck, Star, Building2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

const PROFESSIONAL_INITIALS = ["MK", "AL", "TS", "JP", "NR", "EH"];

export function Hero() {
  return (
    <section className="relative overflow-hidden px-6 pb-20 pt-16 md:min-h-[68vh] md:pt-24">
      {/* Ambient background glow, quiet by design so the bridge motif reads as the one bold move */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgb(59_40_204/0.10),transparent)]"
      />

      <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
        <motion.span
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium text-text-secondary"
        >
          <ShieldCheck size={14} className="text-teal" />
          AI-verified professionals, reviewed by real businesses
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="font-display text-4xl font-semibold leading-tight text-text-primary md:text-6xl"
        >
          Connecting SMEs with{" "}
          <span className="text-brand">verified digital talent</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mt-5 max-w-xl text-lg text-text-secondary"
        >
          Post a project, get matched with vetted developers, designers, and
          marketers by our AI, and hire with confidence — backed by verified
          reviews and secure payments.
        </motion.p>

        {/* Search bar */}
        <motion.form
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-9 flex w-full max-w-xl flex-col gap-2 rounded-xl2 border border-border bg-card p-2 shadow-soft-lg sm:flex-row"
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="flex flex-1 items-center gap-2 px-3">
            <Search size={18} className="shrink-0 text-text-muted" />
            <input
              type="text"
              placeholder="Try 'React developer' or 'brand designer'"
              className="w-full bg-transparent py-2.5 text-sm text-text-primary outline-none placeholder:text-text-muted"
            />
          </div>
          <Button type="submit" variant="cta" className="shrink-0">
            Find Talent
          </Button>
        </motion.form>

        {/* Signature element: the bridge */}
        <div className="relative mt-16 hidden w-full max-w-3xl items-center justify-between md:flex">
          <BridgeNode icon={<Building2 size={20} />} label="Your business" />

          <div className="relative mx-4 h-14 flex-1 overflow-visible">
            <svg viewBox="0 0 400 60" className="h-14 w-full overflow-visible" aria-hidden>
              <motion.path
                d="M 0 45 C 100 45, 140 15, 200 15 C 260 15, 300 45, 400 45"
                fill="none"
                stroke="rgb(var(--color-brand))"
                strokeWidth="2"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.4, delay: 0.5, ease: "easeInOut" }}
              />
            </svg>
            <motion.span
              aria-hidden
              className="absolute top-0 h-2 w-2 rounded-full bg-teal shadow-glow"
              initial={{ opacity: 0 }}
              animate={{
                opacity: [0, 1, 1, 0],
                left: ["0%", "50%", "100%"],
                top: ["68%", "18%", "68%"],
              }}
              transition={{
                duration: 2.2,
                delay: 1.8,
                repeat: Infinity,
                repeatDelay: 0.8,
                ease: "easeInOut",
              }}
            />
          </div>

          <div className="flex -space-x-3">
            {PROFESSIONAL_INITIALS.slice(0, 4).map((initials, i) => (
              <motion.div
                key={initials}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.9 + i * 0.08 }}
                className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-paper bg-teal text-xs font-semibold text-white shadow-soft"
              >
                {initials}
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Floating verification cards */}
      <FloatingCard
        className="left-[6%] top-[22%] hidden lg:flex"
        delay={0}
        icon={<ShieldCheck size={16} className="text-teal" />}
        text="Identity verified"
      />
      <FloatingCard
        className="right-[6%] top-[30%] hidden lg:flex"
        delay={0.6}
        icon={<Star size={16} className="text-cta" fill="currentColor" />}
        text="4.9 average rating"
      />
    </section>
  );
}

function BridgeNode({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-card text-brand shadow-soft">
        {icon}
      </div>
      <span className="text-xs font-medium text-text-muted">{label}</span>
    </div>
  );
}

function FloatingCard({
  icon,
  text,
  delay,
  className,
}: {
  icon: React.ReactNode;
  text: string;
  delay: number;
  className: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: [0, -8, 0] }}
      transition={{
        opacity: { duration: 0.6, delay: 0.8 + delay },
        y: { duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 + delay },
      }}
      className={`absolute items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm font-medium text-text-primary shadow-soft-lg ${className}`}
    >
      {icon}
      {text}
    </motion.div>
  );
}
