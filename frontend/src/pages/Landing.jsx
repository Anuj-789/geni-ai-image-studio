import LandingNav from "../components/landing/LandingNav";
import Hero from "../components/landing/Hero";
import ImageArc from "../components/landing/ImageArc";
import { Marquee, HowItWorks, StylesShowcase, Features, FAQ, FinalCTA } from "../components/landing/Sections";
import Footer from "../components/common/Footer";

export default function Landing() {
  return (
    <div className="relative">
      <Marquee />
      <LandingNav />
      <Hero />
      <ImageArc />
      <HowItWorks />
      <StylesShowcase />
      <Features />
      <FAQ />
      <FinalCTA />
      <Footer />
    </div>
  );
}