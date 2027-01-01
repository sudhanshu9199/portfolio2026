import SkillsProficiency from "@/components/sections/SkillsProficiency/SkillsProficiency";
import { skillsData } from "./previewSkills";

export const metadata = {
  title: "My Tech Stack V2",
  robots: { index: false, follow: false },
};

export default function SkillsPreview() {
  return (
    <main>
      <SkillsProficiency heading="h1" skills={skillsData} />
    </main>
  );
}
