import type { Metadata } from "next";
import { ShieldCheck, Users, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "About",
  description: "Learn about SkillBridge AI's mission to connect SMEs with verified digital talent.",
};

const VALUES = [
  {
    icon: ShieldCheck,
    title: "Verification first",
    text: "Every professional on the platform goes through identity and skills verification before they can be hired.",
  },
  {
    icon: Sparkles,
    title: "AI-assisted matching",
    text: "Our matching engine narrows down candidates by skills, budget, and past outcomes, so you spend less time filtering.",
  },
  {
    icon: Users,
    title: "Built for SMEs",
    text: "We designed SkillBridge around the realities of small teams — fast hiring decisions and transparent pricing.",
  },
];

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-4xl font-semibold text-text-primary">About SkillBridge AI</h1>
      <p className="mt-4 text-lg text-text-secondary">
        SkillBridge AI was built to solve a simple but persistent problem: small and medium
        businesses across Europe struggle to find digital talent they can trust. Freelance
        marketplaces are full of noise, and traditional agencies are slow and expensive.
      </p>
      <p className="mt-4 text-text-secondary">
        We built a marketplace where every professional profile is verified, every review is
        tied to a real completed project, and AI-assisted matching does the initial filtering
        so business owners can focus on the conversations that matter.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
        {VALUES.map((value) => (
          <Card key={value.title} className="p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand/10 text-brand">
              <value.icon size={20} />
            </span>
            <h3 className="mt-3 font-display text-base font-semibold text-text-primary">
              {value.title}
            </h3>
            <p className="mt-1.5 text-sm text-text-secondary">{value.text}</p>
          </Card>
        ))}
      </div>
    </main>
  );
}
