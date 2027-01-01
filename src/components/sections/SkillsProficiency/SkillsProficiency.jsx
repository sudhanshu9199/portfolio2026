import BrandIcon from "@/components/common/BrandIcon";
import LeafAccent from "@/components/common/LeafAccent";
import { skillsData } from "@/data/skillsData";
import SkillGrid from "./SkillGrid";
import styles from "./SkillsProficiency.module.scss";

export default function SkillsProficiency({ skills = skillsData, heading: Heading = "h2" }) {
  return (
    <section id="skills" aria-labelledby="stack-title" className={styles.skillsProficiency}>
      <div className={styles.container}>
        <div className={styles.smallLabel}>
          <BrandIcon size={34} circleColor="#18181b" semicircleColor="#fe9f0a" />
          <span className={styles.labelText}>My Tech Stack</span>
        </div>
        <Heading id="stack-title" className={styles.heading}>
          <span className={styles.accentRow}>
            The Technology
            <LeafAccent className={styles.headingLeaf} color="#18181b" />
          </span>
          <span className={styles.darkRow}>Behind My Builds</span>
        </Heading>
        <SkillGrid skills={skills} />
      </div>
    </section>
  );
}
