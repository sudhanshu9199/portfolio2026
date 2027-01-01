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

export default function Home() {
  return (
    <main id="home">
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
