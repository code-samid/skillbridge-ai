import { Hero } from "@/components/landing/Hero";
import { TrustedCompanies } from "@/components/landing/TrustedCompanies";
import { Stats } from "@/components/landing/Stats";
import { FeaturedProfessionals } from "@/components/landing/FeaturedProfessionals";
import { Categories } from "@/components/landing/Categories";
import { Testimonials } from "@/components/landing/Testimonials";
import { FAQ } from "@/components/landing/FAQ";
import { Newsletter } from "@/components/landing/Newsletter";

export default function HomePage() {
  return (
    <main>
      <Hero />
      <TrustedCompanies />
      <Stats />
      <FeaturedProfessionals />
      <Categories />
      <Testimonials />
      <FAQ />
      <Newsletter />
    </main>
  );
}
