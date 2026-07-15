"use client";

import { motion } from "framer-motion";
import { Heart, MapPin, Star } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

const FEATURED = [
  {
    initials: "ML",
    name: "Marja Lindqvist",
    headline: "Senior React & Node.js Developer",
    location: "Tampere, Finland",
    rate: 65,
    rating: 4.9,
    skills: ["React", "Node.js", "TypeScript"],
  },
  {
    initials: "AR",
    name: "Ahmet Rahman",
    headline: "Brand & Product Designer",
    location: "Berlin, Germany",
    rate: 55,
    rating: 5.0,
    skills: ["Figma", "Branding", "UI/UX"],
  },
  {
    initials: "SK",
    name: "Sofia Karlsson",
    headline: "Growth Marketing Consultant",
    location: "Gothenburg, Sweden",
    rate: 70,
    rating: 4.8,
    skills: ["SEO", "Paid Ads", "Analytics"],
  },
  {
    initials: "JV",
    name: "Jussi Virtanen",
    headline: "Financial & Business Accountant",
    location: "Kuopio, Finland",
    rate: 45,
    rating: 4.9,
    skills: ["Bookkeeping", "Tax Planning", "Excel"],
  },
];

export function FeaturedProfessionals() {
  return (
    <section className="px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-3xl font-semibold text-text-primary">
              Featured professionals
            </h2>
            <p className="mt-2 text-text-secondary">
              A sample of the verified talent already on SkillBridge AI.
            </p>
          </div>
          <Button variant="outline">View all talent</Button>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED.map((pro, i) => (
            <motion.div
              key={pro.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
            >
              <Card className="flex h-full flex-col p-5">
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand/10 font-display text-sm font-semibold text-brand">
                    {pro.initials}
                  </div>
                  <button
                    aria-label="Add to favorites"
                    className="text-text-muted transition-colors hover:text-cta"
                  >
                    <Heart size={18} />
                  </button>
                </div>

                <h3 className="mt-4 font-display text-base font-semibold text-text-primary">
                  {pro.name}
                </h3>
                <p className="text-sm text-text-secondary">{pro.headline}</p>

                <div className="mt-3 flex items-center gap-1 text-xs text-text-muted">
                  <MapPin size={13} />
                  {pro.location}
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {pro.skills.map((skill) => (
                    <Badge key={skill} status="neutral">
                      {skill}
                    </Badge>
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                  <span className="flex items-center gap-1 font-mono text-sm font-medium text-text-primary">
                    <Star size={14} className="text-cta" fill="currentColor" />
                    {pro.rating}
                  </span>
                  <span className="font-mono text-sm font-semibold text-text-primary">
                    €{pro.rate}/hr
                  </span>
                </div>

                <Button variant="primary" size="sm" className="mt-4 w-full">
                  View profile
                </Button>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
