import { About, Blog, Gallery, Home, Newsletter, Person, Social, Work } from "@/types";
import { SmartLink, Text } from "@once-ui-system/core";

const person: Person = {
  firstName: "m0rgxn",
  lastName: "",
  name: `m0rgxn`,
  role: "Junior Penetration Tester",
  avatar: "/images/dexter_cyberpunk.jpeg",
  email: "marwenbenahmed89@gmail.com",
  location: "Africa/Tunis", // Expecting the IANA time zone identifier, e.g., 'Europe/Vienna'
  languages: ["English", "French", "Arabic"],
  // optional: Leave the array empty if you don't want to display languages
  cv: "/files/marouan-ben-hmed-cv.pdf",
};

const newsletter: Newsletter = {
  display: false,
  title: <>Subscribe to {person.firstName}'s Newsletter</>,
  description: <>My weekly newsletter about creativity and engineering</>,
};

const social: Social = [
  // Links are automatically displayed.
  // Import new icons in /once-ui/icons.ts
  // Set essentials: true for links you want to show on the about page
  {
    name: "GitHub",
    icon: "github",
    link: "https://github.com/MarwenOnGit",
    essential: true,
  },
  {
    name: "LinkedIn",
    icon: "linkedin",
    link: "https://www.linkedin.com/in/marouan-ben-hmed-338b07389/",
    essential: true,
  },
  {
    name: "Email",
    icon: "email",
    link: `mailto:${person.email}`,
    essential: true,
  },
];

const home: Home = {
  path: "/",
  label: "Home",
  title: `${person.name}'s Portfolio`,
  description: `Portfolio website showcasing my work as a ${person.role}`,
  intro:
    "I'm Marouan Ben Hmed, a junior penetration tester in Tunis. I break into machines, with permission, and keep a slide from each one.",
  // Under the slide box. The slides themselves come from the writeups.
  legend:
    "Every writeup adds a slide. The bigger the drop, the harder the machine. #161 means I was the 161st person to solve it.",
  code: {
    title: "Harry's code",
    rules: [
      "Get permission, in writing.",
      "Stay in scope.",
      "Leave things the way I found them.",
      "Write everything down.",
    ],
  },
  // The list fills itself from notes that have `tool:` in their frontmatter.
  tools: { label: "Tools", title: "Tools I built" },
  // In the blood at the bottom of every page, next to the social links.
  signoff: "Need something broken into?",
};

const about: About = {
  path: "/about",
  label: "About",
  title: `About – ${person.name}`,
  description: `Meet ${person.name}, ${person.role} from ${person.location}`,
  facts: [
    { label: "Role", value: person.role },
    { label: "Based in", value: "Tunis" },
    { label: "HackTheBox", value: "Top 5 in Tunisia" },
    { label: "Solved", value: "80+ machines" },
    { label: "Speaks", value: person.languages?.join(", ") ?? "" },
  ],
  tableOfContent: {
    display: true,
    subItems: false,
  },
  avatar: {
    display: true,
  },
  calendar: {
    display: false,
    link: "https://cal.com",
  },
  intro: {
    display: true,
    title: "Introduction",
    description: (
      <Text as="span">
        I am a passionate cybersecurity enthusiast and a dedicated software engineering student. My
        journey in the tech world has been driven by a deep curiosity for understanding how systems
        work and a strong desire to create secure and efficient solutions. I thrive on challenges
        that allow me to apply my knowledge and skills to protect digital assets and contribute to
        the advancement of technology. I am currently ranked{" "}
        <Text as="span" weight="strong">
          Top 5 in Tunisia on HackTheBox
        </Text>
        . You can find my full CV <SmartLink href="/files/marouan-ben-hmed-cv.pdf">here</SmartLink>.
      </Text>
    ),
  },
  work: {
    display: false, // set to false to hide this section
    title: "Professional Experience",
    experiences: [],
  },
  studies: {
    display: true, // set to false to hide this section
    title: "Studies",
    institutions: [
      {
        name: "National Engineering School of Tunis (El Manar, Tunisia)",
        description: <>Engineering Degree in Computer Science, Sept 2023 &ndash; present.</>,
      },
      {
        name: "Preparatory Institute for Engineering Studies El Manar (El Manar, Tunisia)",
        description: (
          <>
            Preparatory Studies for Engineering in Physics and Technology, Sept 2020 &ndash; Jul
            2023. Ranked top 8% in the National Entrance Exam to Engineering Schools.
          </>
        ),
      },
    ],
  },
  technical: {
    display: true, // set to false to hide this section
    title: "Technical skills",
    skills: [
      {
        title: "Web & Active Directory Penetration Testing",
        description: (
          <>
            Currently focusing on AD and web application penetration testing through HackTheBox
            active machines, ranked Top 5 nationally with 80+ machines solved. I publish writeups
            for the labs I find most enjoyable and challenging while preparing for the CPTS
            certification.
          </>
        ),
        tags: [
          { name: "HackTheBox", icon: "hackthebox" },
          { name: "Burp Suite", icon: "burpsuite" },
          { name: "Nmap" },
        ],
        images: [],
      },
      {
        title: "Red Teaming",
        description: (
          <>
            Building out red team infrastructure on AWS: C2 frameworks, redirectors, and OPSEC-safe
            tooling. I use it to simulate lateral movement and privilege escalation across hybrid
            Active Directory / EntraID environments.
          </>
        ),
        tags: [
          { name: "AWS", icon: "aws" },
          { name: "Terraform", icon: "terraform" },
          { name: "Ansible", icon: "ansible" },
        ],
        images: [],
      },
      {
        title: "Azure Red Teaming & Offensive Tooling",
        description: (
          <>
            During a red-team internship I've been mapping cloud attack paths, abusing Azure RBAC,
            managed identities, and service principals to turn a single foothold into tenant-wide
            access across hybrid AD / EntraID. I like turning what I find into tooling. The most
            recent is <SmartLink href="/work/fenrir-azure-managed-identity">Fenrir</SmartLink>, a
            Python CLI that automates the managed-identity attack chain from recon through to
            post-exploitation.
          </>
        ),
        tags: [
          { name: "Azure" },
          { name: "Managed Identities" },
          { name: "Python", icon: "python" },
        ],
        images: [],
      },
      {
        title: "AI for Security",
        description: (
          <>
            Experience building NLP models and data pipelines, which I'm now applying toward
            AI-assisted security tooling, from automating recon and log triage to experimenting with
            LLMs for vulnerability analysis.
          </>
        ),
        tags: [{ name: "Python", icon: "python" }, { name: "NLP" }],
        images: [],
      },
    ],
  },
};

const blog: Blog = {
  path: "/blog",
  label: "Writeups",
  title: "Writeups",
  description: `Capture box walkthroughs and security notes by ${person.name}`,
  intro: "Every machine I've written up so far, newest first.",
  // New writeup: npm run new:writeup "Machine name" (see templates/README.md)
};

const work: Work = {
  path: "/work",
  label: "Notes",
  title: `Notes – ${person.name}`,
  description: `Security notes and tool write-ups by ${person.name}`,
  intro: "What I learned along the way, and how I built my own tools.",
  // New note: npm run new:note "Title" (see templates/README.md)
};

const gallery: Gallery = {
  path: "/gallery",
  label: "Gallery",
  title: `Photo gallery – ${person.name}`,
  description: `A photo collection by ${person.name}`,
  // Images by https://lorant.one
  // These are placeholder images, replace with your own
  images: [
    {
      src: "/images/gallery/horizontal-1.jpg",
      alt: "image",
      orientation: "horizontal",
    },
    {
      src: "/images/gallery/vertical-4.jpg",
      alt: "image",
      orientation: "vertical",
    },
    {
      src: "/images/gallery/horizontal-3.jpg",
      alt: "image",
      orientation: "horizontal",
    },
    {
      src: "/images/gallery/vertical-1.jpg",
      alt: "image",
      orientation: "vertical",
    },
    {
      src: "/images/gallery/vertical-2.jpg",
      alt: "image",
      orientation: "vertical",
    },
    {
      src: "/images/gallery/horizontal-2.jpg",
      alt: "image",
      orientation: "horizontal",
    },
    {
      src: "/images/gallery/horizontal-4.jpg",
      alt: "image",
      orientation: "horizontal",
    },
    {
      src: "/images/gallery/vertical-3.jpg",
      alt: "image",
      orientation: "vertical",
    },
  ],
};

export { person, social, newsletter, home, about, blog, work, gallery };
