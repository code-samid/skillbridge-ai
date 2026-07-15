"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";

export function Newsletter() {
  const [email, setEmail] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    // Note: the brief's data model doesn't include a Newsletter collection,
    // so this confirms client-side. Wiring it to persistence is a one-line
    // change once a subscriber model/endpoint is added.
    toast.success("You're subscribed! Watch your inbox for new talent drops.");
    setEmail("");
  }

  return (
    <section className="px-6 py-20">
      <div className="mx-auto max-w-2xl rounded-xl2 border border-border bg-brand px-8 py-12 text-center shadow-soft-lg">
        <h2 className="font-display text-2xl font-semibold text-white md:text-3xl">
          Get new verified professionals in your inbox
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-white/80">
          Monthly picks of newly verified talent and product updates. No spam.
        </p>
        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-6 flex max-w-md flex-col gap-2 sm:flex-row"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="w-full rounded-lg border-0 bg-white/95 px-4 py-2.5 text-sm text-text-primary outline-none placeholder:text-text-muted"
          />
          <Button type="submit" variant="cta" className="shrink-0">
            Subscribe
          </Button>
        </form>
      </div>
    </section>
  );
}
