import { Nav } from "@/components/shared/nav";
import { Pricing } from "@/components/landing/pricing";
import { FAQ } from "@/components/landing/faq";
import { Footer } from "@/components/landing/footer";

export const metadata = {
  title: "Bang gia — Auto-Aff",
  description:
    "Chon goi phu hop voi nhu cau cua ban. Bat dau mien phi, nang cap bat cu luc nao.",
};

export default function PricingPage() {
  return (
    <>
      <Nav />
      <main className="pt-8">
        <Pricing />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
