import Hero from "@/components/landing/Hero";
import About from "@/components/landing/About";
import Features from "@/components/landing/Features";
import HowItWorks from "@/components/landing/HowItWorks";
import CTABanner from "@/components/landing/CTABanner";

export default function Home() {
  return (
    <main>
      <Hero />
      <About />
      <Features />
      <HowItWorks />
      <CTABanner />
    </main>
  );
}
