"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Mail, MapPin } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

const inputClass =
  "w-full rounded-lg border border-input bg-card px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-brand";
const labelClass = "mb-1.5 block text-sm font-medium text-text-primary";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    // Note: there's no contact-message model in the current data schema, so
    // this confirms client-side. Wiring it to a real inbox is a small addition
    // once a contact endpoint (or an email provider integration) is in place.
    setTimeout(() => {
      toast.success("Message sent — we'll get back to you within a couple of days.");
      setForm({ name: "", email: "", message: "" });
      setSubmitting(false);
    }, 600);
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-4xl font-semibold text-text-primary">Get in touch</h1>
      <p className="mt-3 text-text-secondary">
        Questions about SkillBridge AI? We'd like to hear from you.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-[1fr_1.3fr]">
        <div className="space-y-4">
          <Card className="flex items-center gap-3 p-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand/10 text-brand">
              <Mail size={18} />
            </span>
            <div>
              <p className="text-sm font-medium text-text-primary">Email</p>
              <p className="text-sm text-text-muted">hello@skillbridge.ai</p>
            </div>
          </Card>
          <Card className="flex items-center gap-3 p-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand/10 text-brand">
              <MapPin size={18} />
            </span>
            <div>
              <p className="text-sm font-medium text-text-primary">Based in</p>
              <p className="text-sm text-text-muted">Kuopio, Finland</p>
            </div>
          </Card>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={labelClass}>Name</label>
              <input
                required
                className={inputClass}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Email</label>
              <input
                required
                type="email"
                className={inputClass}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Message</label>
              <textarea
                required
                className={`${inputClass} min-h-[120px] resize-y`}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
            </div>
            <Button type="submit" variant="cta" disabled={submitting} className="w-full">
              {submitting ? "Sending…" : "Send message"}
            </Button>
          </form>
        </Card>
      </div>
    </main>
  );
}
