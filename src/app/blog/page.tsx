import type { Metadata } from "next";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Blog",
  description: "Insights on hiring digital talent, remote work, and building SME teams.",
};

const POSTS = [
  {
    title: "How to write a project brief that attracts the right freelancers",
    excerpt:
      "The difference between a vague brief and a clear one often decides who applies — and how good they are.",
    date: "June 2026",
  },
  {
    title: "Verification badges, explained",
    excerpt: "What SkillBridge AI actually checks before a professional profile goes live.",
    date: "May 2026",
  },
  {
    title: "Hiring remotely across the EU: what SMEs need to know",
    excerpt: "A practical look at contracts, invoicing, and time zones for cross-border hires.",
    date: "April 2026",
  },
];

export default function BlogPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-4xl font-semibold text-text-primary">Blog</h1>
      <p className="mt-3 text-text-secondary">
        Practical notes on hiring, freelancing, and building small remote teams.
      </p>

      <div className="mt-10 space-y-6">
        {POSTS.map((post) => (
          <Card key={post.title} className="p-6">
            <p className="text-xs font-medium uppercase tracking-wide text-text-muted">
              {post.date}
            </p>
            <h2 className="mt-1.5 font-display text-xl font-semibold text-text-primary">
              {post.title}
            </h2>
            <p className="mt-2 text-sm text-text-secondary">{post.excerpt}</p>
          </Card>
        ))}
      </div>
    </main>
  );
}
