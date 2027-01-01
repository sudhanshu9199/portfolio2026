import Preloader from "@/components/layout/Preloader/PreloaderV2";
import Navbar from "@/components/layout/Navbar/Navbar";
import Footer from "@/components/layout/Footer";
import AboutMeSection from "@/components/sections/AboutMeSection/AboutMeSection";
import Contact from "@/components/sections/Contact/Contact";
import Hero from "@/components/sections/Hero/Hero";
import Marquee from "@/components/sections/Marquee/Marquee";
import MyExpertise from "@/components/sections/MyExpertise/MyExpertise";
import Projects from "@/components/sections/ProjectsV2/Showcase";
import SmoothScroll from "@/components/layout/SmoothScroll";
import SkillsProficiency from "@/components/sections/SkillsProficiency/SkillsProficiency";
import FAQSection from "@/components/sections/FAQSection";
import { siteConfig, generateJsonLd } from "@/data/seoData";
import { projectsData } from "@/data/projectsData";
import { catalog } from "@/components/sections/ProjectsV2/catalog";

export const metadata = {
  alternates: { canonical: siteConfig.url },
};

export default function Home() {
  const profile = generateJsonLd(catalog(projectsData));
  return (
    <main id="home">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profile).replace(/</g, "\\u003c") }}
      />
      <Preloader />
      <SmoothScroll />
      <Navbar />
      <Hero />
      <Marquee />
      <MyExpertise />
      <AboutMeSection />
      <SkillsProficiency />
      <Projects embedded />
      <FAQSection />
      <Contact />
      <Footer />
    </main>
  );
}
