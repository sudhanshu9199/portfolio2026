"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import SkillSpotlight from "./SkillSpotlight";
import Image from "next/image";
import BrandIcon from "@/components/common/BrandIcon";
import LeafAccent from "@/components/common/LeafAccent";
import CapsuleJarPhysics from "./CapsuleJarPhysics";
import styles from "./AboutMeSection.module.scss";

const skillsCapsules = [
  {
    id: "react",
    name: "React",
    theme: "dark",
    rotate: "-12deg",
    top: "58%",
    left: "7%",
    zIndex: 11,
  },
  {
    id: "nextjs",
    name: "Next.js",
    theme: "dark",
    rotate: "-8deg",
    top: "56%",
    left: "58%",
    zIndex: 12,
  },
  {
    id: "nodejs",
    name: "Node.js",
    theme: "orange",
    rotate: "-3deg",
    top: "71%",
    left: "68%",
    zIndex: 9,
  },
  {
    id: "aiml",
    name: "AI / ML",
    theme: "orange",
    rotate: "14deg",
    top: "72%",
    left: "2%",
    zIndex: 9,
  },
  {
    id: "mongodb",
    name: "MongoDB",
    theme: "dark",
    rotate: "-17deg",
    top: "71%",
    left: "35%",
    zIndex: 10,
  },
  {
    id: "git",
    name: "Git / GitHub",
    theme: "dark",
    rotate: "-14deg",
    top: "85%",
    left: "57%",
    zIndex: 8,
  },
  {
    id: "fullstack",
    name: "Full Stack",
    theme: "orange",
    rotate: "-1deg",
    top: "86%",
    left: "24%",
    zIndex: 7,
  },
];

const statsData = [
  {
    value: "3+",
    title: "Years",
    subtitle: "Learning & Building",
  },
  {
    value: "10+",
    title: "Technologies",
    subtitle: "Explored",
  },
  {
    value: "5+",
    title: "Projects",
    subtitle: "Built",
  },
  {
    value: "∞",
    title: "Ideas",
    subtitle: "to Build",
  },
];

const AboutMeSection = () => {
  const section = useRef(null);
  const [skill, setSkill] = useState(null);
  const [dragging, setDragging] = useState(false);

  useGSAP(() => {
    const root = section.current;
    const entrance = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
    entrance.from("[data-line]", { opacity: 0, y: 22, stagger: .09, duration: .7 })
      .from("[data-portrait]", { opacity: 0, y: 24, duration: .85 }, .1)
      .from("[data-information]", { opacity: 0, x: 16, duration: .65 }, .4);
    const counters = gsap.timeline({ paused: true });
    root.querySelectorAll("[data-count]").forEach((el, i) => {
      const counter = { value: 0 };
      counters.to(counter, {
        value: Number(el.dataset.count), duration: .95, ease: "power2.out",
        onUpdate: () => { el.textContent = Math.round(counter.value); },
      }, .1 * i);
    });
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target === root ? entrance : counters).play();
        entry.target.setAttribute("data-revealed", "");
        observer.unobserve(entry.target);
      }
    });
    observer.observe(root);
    observer.observe(root.querySelector("[data-stats]"));
    return () => observer.disconnect();
  }, { scope: section });

  return (
    <section className={styles.aboutMeSection} id="about" ref={section}
      data-active={skill?.id} data-dragging={dragging}>
      <div className={styles.container}>
        <div className={styles.topGrid}>
          <div className={styles.intro}>
            <div className={styles.smallLabel} data-line="">
              <BrandIcon size={38} circleColor="#ffffff" semicircleColor="#fe9f0a" />
              About Me
            </div>
            <h2 className={styles.heading}>
              <span data-line="">Who is</span>{" "}
              <span data-line="">Sudhanshu</span>{" "}
              <span data-line="" className={styles.accentName}>
                Ghosh?
                <LeafAccent className={styles.headingLeaf} />
              </span>
            </h2>
          </div>

          <a href="/resume.pdf" download className={styles.downloadCvBtn}>
            Download CV
            <span className={styles.arrowCircle} aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 4v16m-7-7 7 7 7-7" />
              </svg>
            </span>
          </a>

          <div className={styles.imageWrapper} data-portrait="">
            <Image src="/assets/aboutMe3.png" alt="Sudhanshu Ghosh" width={620} height={620}
              priority className={styles.portraitImg} />
            <CapsuleJarPhysics capsules={skillsCapsules} onSelect={setSkill} onDrag={setDragging} />
          </div>

          <div className={styles.contentCol} data-information="">
            <div className={styles.details}>
              <div className={styles.profile} aria-hidden={!!skill}>
                <div className={styles.hint}>
                  <svg viewBox="0 0 90 64" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M84 5Q30 11 6 56M10 36 6 56 27 51" />
                  </svg>
                  Drag a skill
                </div>
                <p className={styles.bioText}>
                  I&apos;m Sudhanshu Ghosh — a <strong>Full Stack + AI Developer</strong> focused on
                  building modern web applications and exploring how AI can make
                  digital products smarter and more useful. I enjoy working across
                  the frontend, backend and AI integration layers, turning ideas
                  into practical products.
                </p>
              </div>
              <div className={styles.live} aria-live="polite" aria-atomic="true">
                {skill && <SkillSpotlight key={skill.id} skill={skill} />}
              </div>
            </div>
            <div className={styles.signatureWrapper}>
              <Image src="/assets/sudhanshu-Signature.png" alt="Sudhanshu Ghosh Signature"
                width={389} height={61} className={styles.signatureImg} />
              <svg viewBox="0 0 126 17" aria-hidden="true">
                <path d="M2 15Q80 0 112 4Q115 5 91 12Q107 9 124 12" pathLength="1" />
              </svg>
            </div>
          </div>
        </div>

        <div className={styles.statsRow} data-stats="">
          {statsData.map(({ value, title, subtitle }) => (
            <div className={styles.statItem} key={title}>
              <span className={styles.statValue} aria-label={value}>
                {value === "∞" ? value : <><span data-count={parseInt(value, 10)}>{parseInt(value, 10)}</span>+</>}
              </span>
              <div className={styles.statTextGroup}>
                <span className={styles.statTitle}>{title}</span>
                <span className={styles.statSubtitle}>{subtitle}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutMeSection;
