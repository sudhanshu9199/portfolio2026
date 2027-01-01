import { githubHandle, social } from "./profile";

const url = "https://sudhanshu-portfolio26.netlify.app/";

export const siteConfig = {
  name: "Sudhanshu Ghosh",
  handle: githubHandle,
  title: "Sudhanshu Ghosh | AI & Full-Stack Developer Portfolio",
  shortTitle: "Sudhanshu Ghosh | AI & Full-Stack Developer",
  description:
    "Sudhanshu Ghosh (@" + githubHandle + ") is an AI and full-stack developer in India. Explore his real-time web apps, AI projects and source code.",
  url,
  ogImage: new URL("/assets/aboutMe3.png", url).href,
  locale: "en_US",
  author: {
    name: "Sudhanshu Ghosh",
    role: "AI & Full-Stack Developer",
    location: "India",
    email: "shudhanshukumar9713@gmail.com",
    availableForHire: true,
  },
  social,
};

export const faqData = [
  {
    question: "Who is Sudhanshu Ghosh?",
    answer: `I’m Sudhanshu Ghosh, a full-stack and AI developer based in India. I build real-time apps and AI tools. My code is on GitHub under @${githubHandle}.`,
  },
  {
    question: "What’s your tech stack?",
    answer: "I use React, Next.js, Node.js and MongoDB, with WebRTC and AI APIs for real-time features.",
  },
  {
    question: "What have you built?",
    answer: "I built ConnectX for chat and video calls, AURA for AI conversations, and Caption Generator AI for turning photos into social captions.",
  },
  {
    question: "What sets you apart?",
    answer: "I connect live audio, video and messaging with AI. In ConnectX, for example, people can get suggested replies while they chat.",
  },
  {
    question: "Are you available for work?",
    answer: "Yes. I’m open to full-time roles in India, remote work and select collaborations. Reach me through the contact form below or on LinkedIn.",
  },
];

// Keep one identity across the homepage, work samples and public profiles.
export function generateJsonLd(projects) {
  const { name, handle, author, description, ogImage, title } = siteConfig;
  const person = { "@id": url + "#person" };
  const website = { "@id": url + "#website" };
  const page = { "@id": url + "#profilepage" };
  const works = { "@id": url + "#projects" };
  const faq = { "@id": url + "#faq" };
  const items = projects.map((project, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item: {
      "@type": project.githubUrl ? "SoftwareSourceCode" : "CreativeWork",
      name: project.fullTitle,
      description: project.description || project.summary || undefined,
      url: project.liveDemoUrl || project.githubUrl || undefined,
      codeRepository: project.githubUrl || undefined,
      image: project.image ? new URL(project.image, url).href : undefined,
      author: person,
    },
  }));

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...person,
        "@type": "Person",
        name,
        alternateName: handle,
        givenName: "Sudhanshu",
        familyName: "Ghosh",
        jobTitle: author.role,
        description,
        url,
        mainEntityOfPage: page,
        image: ogImage,
        sameAs: Object.values(social),
        homeLocation: { "@type": "Country", name: author.location },
        knowsAbout: [
          "Full-stack web development", "Generative AI", "React", "Next.js",
          "Node.js", "MongoDB", "Socket.IO", "WebRTC", "JavaScript", "TypeScript",
        ],
      },
      {
        ...website,
        "@type": "WebSite",
        url,
        name,
        alternateName: handle,
        description,
        publisher: person,
        inLanguage: "en",
      },
      {
        ...page,
        "@type": "ProfilePage",
        url,
        name: title,
        description,
        isPartOf: website,
        mainEntity: person,
        about: person,
        primaryImageOfPage: { "@type": "ImageObject", contentUrl: ogImage },
        hasPart: [faq],
        mentions: items.length ? works : undefined,
        inLanguage: "en",
      },
      ...(items.length ? [{
        ...works,
        "@type": "ItemList",
        name: name + " — Featured Projects",
        numberOfItems: items.length,
        itemListElement: items,
      }] : []),
      {
        ...faq,
        "@type": "FAQPage",
        mainEntity: faqData.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    ],
  };
}
