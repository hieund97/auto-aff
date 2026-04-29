import { Nav } from "@/components/shared/nav";
import { Hero } from "@/components/landing/hero";
import { Demo } from "@/components/landing/demo";
import { Logos } from "@/components/landing/logos";
import { Stats } from "@/components/landing/stats";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Features } from "@/components/landing/features";
import { Comparison } from "@/components/landing/comparison";
import { Testimonials } from "@/components/landing/testimonials";
import { Pricing } from "@/components/landing/pricing";
import { FAQ } from "@/components/landing/faq";
import { Trust } from "@/components/landing/trust";
import { CTA } from "@/components/landing/cta";
import { Footer } from "@/components/landing/footer";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Demo />
        <Logos />
        <Stats />
        <HowItWorks />
        <Features />
        <Comparison />
        <Testimonials />
        <Pricing />
        <FAQ />
        <Trust />
        <CTA />
      </main>
      <Footer />
    </>
  );
}
