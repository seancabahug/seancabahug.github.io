export type IconName = "github" | "linkedin" | "mail";

export interface SocialLink {
  label: string;
  href: string;
  icon: IconName;
  external?: boolean;
}

export interface Period {
  startLabel: string;
  start: string;
  endLabel?: string;
  end?: string;
}

export interface ExperienceEntry {
  company: string;
  role: string;
  periods: Period[];
  current?: boolean;
  bullets: string[];
}

export interface ProjectDemo {
  src: string;
  poster: string;
}

export interface ProjectAward {
  label: string;
  proof?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  resumeDescription?: string;
  tech: string[];
  repo?: string;
  live?: string;
  watch?: string;
  caseStudy?: string;
  featured?: boolean;
  highlight?: string;
  demo?: ProjectDemo;
  award?: ProjectAward;
}

export interface Award {
  year: string;
  event: string;
  result: string;
  details?: string;
  proof?: string;
}

export interface SkillGroup {
  title: string;
  items: string[];
}

export interface EducationEntry {
  credential: string;
  school: string;
  periods: Period[];
  note?: string;
}

export interface Certification {
  name: string;
  issuedLabel: string;
  issued: string;
}

export const site = {
  name: "Sean Cabahug",
  url: "https://seancabahug.com",
  email: "Sean.L.Cabahug@gmail.com",
  github: "https://github.com/seancabahug",
  linkedin: "https://www.linkedin.com/in/sean-cabahug/",
  resumePdf: "/Sean_Cabahug_Resume.pdf",
  resumePage: "/resume",
  location: "Arizona",
  title: "Full-Stack Developer",
  employer: "State Farm",
  role: "Software Engineer",
  description:
    "Sean Cabahug is a software engineer at State Farm and full-stack developer based in Arizona, building thoughtful web experiences and dependable systems.",
  copyright: "© 2026 Sean Cabahug · Arizona",
} as const;

export const hero = {
  kicker: "HELLO, MY NAME IS",
  eyebrow: "FULL-STACK DEVELOPER · ARIZONA",
  lede: "Software Engineer at State Farm. Full-stack developer based in Arizona, building thoughtful web experiences and dependable systems.",
  primaryCta: { label: "View work", href: "#projects" },
  resumeCta: "Download résumé",
} as const;

export const socialLinks: SocialLink[] = [
  { label: "GitHub", href: site.github, icon: "github", external: true },
  { label: "LinkedIn", href: site.linkedin, icon: "linkedin", external: true },
  { label: "Email", href: `mailto:${site.email}`, icon: "mail" },
];

export const experience: ExperienceEntry[] = [
  {
    company: "State Farm",
    role: "Software Engineer",
    periods: [{ startLabel: "Jun 2026", start: "2026-06", endLabel: "Present" }],
    current: true,
    bullets: [],
  },
  {
    company: "State Farm",
    role: "Enterprise Technology Software Engineer Intern",
    periods: [
      { startLabel: "May 2024", start: "2024-05", endLabel: "Jun 2026", end: "2026-06" },
      { startLabel: "May 2023", start: "2023-05", endLabel: "Aug 2023", end: "2023-08" },
    ],
    bullets: [
      "Revamped an internal remote repository request process by writing an internal plugin for the open-source Backstage developer portal.",
      "Deployed a REST API as a serverless AWS application and streamlined cloud deployments with Terraform.",
      "Led frontend development for a full-stack web app with a team of 10 interns, reaching MVP, containerizing and deploying it to an on-premises Kubernetes cluster; supported teammates with full-stack web development.",
    ],
  },
  {
    company: "Robotics Club",
    role: "Senior Software Engineer",
    periods: [{ startLabel: "2018", start: "2018", endLabel: "2022", end: "2022" }],
    bullets: [
      "Oversaw the team's robot code development process.",
      "Taught robotics programming and CS concepts to under-resourced learners.",
      "Adapted to the team's robotics API within one month.",
    ],
  },
];

const foodSeekProof =
  "https://hack-the-world-2020.devpost.com/submissions/search?utf8=%E2%9C%93&terms=foodSeek&sort=";

export const projects: Project[] = [
  {
    id: "homelab",
    name: "Homelab Revamp",
    description:
      "Two-node Proxmox homelab rebuilt as a segmented, infrastructure-as-code platform. The revamp replaces ad-hoc setup with OPNsense VLAN zones, BIND9 DNS/RPZ, internal and public Caddy TLS proxies, WireGuard admin access, central Portainer management, encrypted restic backups, and OpenTofu + Ansible automation with CI, drift detection, and an end-to-end local proof harness.",
    resumeDescription:
      "Rebuilt a two-node Proxmox cluster as a zone-segmented, infrastructure-as-code platform with OPNsense firewalling, BIND9 DNS/RPZ, Caddy TLS proxies, WireGuard, central Portainer, restic backups, OpenTofu/Ansible automation, CI/drift checks, and end-to-end local validation.",
    highlight:
      "Infrastructure as code with a real end-to-end proof — three pinned OpenTofu roots (Proxmox, OPNsense, Cloudflare), Ansible roles, SOPS/age secrets, CI + daily drift checks, and a 16-step E2E harness that proved all ten plan phases against disposable Proxmox/OPNsense replicas.",
    tech: [
      "Proxmox VE",
      "OpenTofu",
      "Ansible",
      "OPNsense",
      "BIND9",
      "Caddy",
      "Cloudflare",
      "WireGuard",
      "Portainer",
      "restic",
      "SOPS + age",
      "Debian 13",
      "GitHub Actions",
    ],
    caseStudy: "/projects/homelab/",
    featured: true,
  },
  {
    id: "devilsona",
    name: "DeVILSona",
    description:
      "VR Customer Archetype Learning Platform — a collaborative three-person ASU computer science capstone built in Unreal Engine 5 for Meta Quest. Engineering students interview an AI-driven customer archetype and play through realistic daily-life scenarios. I wrote the handwritten C++ AI orchestration layer powering the real-time interview, built the AWS/Terraform backend and DeVILStarter deployment launcher, and contributed to VR integration and technical documentation.",
    resumeDescription:
      "Collaborative ASU CS capstone: Unreal Engine 5 + Meta Quest VR learning platform with real-time AI customer interviews and realistic daily-life scenarios. I wrote the handwritten C++ AI orchestration layer and built the AWS/Terraform backend and DeVILStarter deployment launcher.",
    highlight:
      "Handwritten C++ AI orchestration — 24kHz PCM16 audio capture, persistent WebSocket transport to the OpenAI Realtime API, streamed response routing, function-call interpretation, microphone gating, and MetaHuman lip-sync integration.",
    tech: [
      "Unreal Engine 5",
      "C++",
      "Blueprints",
      "OpenAI Realtime API",
      "Meta Quest",
      "MetaHuman",
      "OVRLipSync",
      "Terraform",
      "AWS",
      "Go",
      "React",
      "TypeScript",
      "MkDocs",
    ],
    caseStudy: "/projects/devilsona/",
    repo: "https://github.com/craicher88/DeVILSona-VR-Capstone",
    watch: "https://www.youtube.com/watch?v=BZ-0NvRNGX0",
    featured: true,
  },
  {
    id: "sundevilconnect",
    name: "SunDevilConnect",
    description:
      "Full-stack club and event platform with a NestJS/PostgreSQL API and a React 19 + TanStack Router/Query frontend. Supports club requests, events and registrations, announcements, and JWT authentication.",
    tech: [
      "TypeScript",
      "React",
      "TanStack Query",
      "MUI",
      "NestJS",
      "TypeORM",
      "PostgreSQL",
      "JWT",
      "Docker",
    ],
    repo: "https://github.com/seancabahug/SunDevilConnect",
  },
  {
    id: "rust-chip8",
    name: "rust-chip8",
    description:
      "CHIP-8 emulator in Rust using SDL2, with working opcode tests, keypad input, audio, and a playable Space Invaders ROM.",
    tech: ["Rust", "SDL2", "CHIP-8"],
    repo: "https://github.com/seancabahug/rust-chip8",
  },
  {
    id: "midifuc",
    name: "midifuc",
    description:
      "MIDI-based programming language inspired by Brainfuck, with a Rust interpreter that reads programs from MIDI tracks and emphasizes musicality over functionality.",
    tech: ["Rust", "MIDI"],
    repo: "https://github.com/seancabahug/midifuc",
  },
  {
    id: "prcpt",
    name: "PRCPT",
    description: "A creatively designed website for a fictitious glasses company.",
    tech: ["React", "Three.js", "Framer Motion", "HTML", "CSS", "JSX"],
    repo: "https://github.com/seancabahug/prcpt-react",
    live: "https://prcpt.netlify.app",
    demo: { src: "/videos/prcpt.mp4", poster: "/videos/prcpt-poster.webp" },
  },
  {
    id: "nearlink",
    name: "NearLink",
    description:
      "Turns phones into gamepads so friends can play in-person PC games together without extra controllers.",
    tech: ["HTML", "CSS", "JavaScript", "C#", "Express.js", "WebSocket"],
    repo: "https://github.com/seancabahug/NearLink-source",
    watch: "https://youtu.be/rozb-hcB_Ik",
    demo: { src: "/videos/nearlink.mp4", poster: "/videos/nearlink-poster.webp" },
    award: {
      label: "Winner, 2019 Congressional App Challenge (AZ-03)",
      proof: "https://www.congressionalappchallenge.us/19-az03/",
    },
  },
  {
    id: "foodseek",
    name: "foodSeek",
    description:
      "Full-stack web app built in a week to help coordinate food distribution to people in need, featuring React, an authenticated REST API, and MongoDB.",
    tech: ["React", "Express.js", "MongoDB", "JWT"],
    repo: "https://github.com/seancabahug/foodseek",
    demo: { src: "/videos/foodseek.mp4", poster: "/videos/foodseek-poster.webp" },
    award: {
      label: "2nd Place, Humanitarian Track, Hack the World 2020",
      proof: foodSeekProof,
    },
  },
];

export const awards: Award[] = [
  {
    year: "2022",
    event: "FBLA Nationals",
    result: "4th Place, Computer Problem Solving",
    details:
      "Demonstrated nationally competitive Windows/Linux system administration proficiency.",
  },
  {
    year: "2021",
    event: "National Cyber Scholarship",
    result: "Scholar; 40th of 3,200",
    details:
      "Top-tier winner; $2,500 scholarship and opportunity to earn a GIAC certification.",
    proof: "https://nationalcyberscholarship.org/ncsf-winners-2021",
  },
  {
    year: "2020",
    event: "Hack the World (synHacks)",
    result: "2nd Place, Humanitarian Track",
    details: "Led a five-person team over a week to build foodSeek.",
    proof: foodSeekProof,
  },
  {
    year: "2019",
    event: "Congressional App Challenge",
    result: "Winner, AZ-03",
    details:
      "Built NearLink using Express.js, WebSocket, and a C# virtual gamepad wrapper.",
    proof: "https://www.congressionalappchallenge.us/19-az03/",
  },
  {
    year: "2019",
    event: "FBLA Regionals",
    result: "1st Place, Computer Problem Solving; 3rd Place, Website Design",
  },
];

export const skills: SkillGroup[] = [
  {
    title: "Languages",
    items: ["TypeScript", "JavaScript", "HTML", "CSS", "C++", "Java", "C#", "Python", "Rust"],
  },
  {
    title: "Frontend",
    items: ["React", "JSX", "TanStack Router", "TanStack Query", "MUI", "Three.js", "Framer Motion"],
  },
  {
    title: "Backend & Data",
    items: [
      "Node.js",
      "Express.js",
      "NestJS",
      "REST APIs",
      "JWT Authentication",
      "PostgreSQL",
      "MongoDB",
      "TypeORM",
    ],
  },
  {
    title: "Tools & Platforms",
    items: ["AWS", "Terraform", "Docker", "Kubernetes", "Git", "CI/CD", "Backstage", "Linux", "Bash", "PowerShell"],
  },
  {
    title: "XR, AI & Cloud",
    items: [
      "Unreal Engine 5",
      "Blueprints",
      "Meta Quest",
      "MetaHuman",
      "OVRLipSync",
      "Niagara",
      "OpenAI Realtime API",
      "WebSockets",
      "AWS API Gateway",
      "AWS Lambda",
      "DynamoDB",
      "Route 53",
      "Go",
      "Wails",
      "MkDocs",
    ],
  },
  {
    title: "Infrastructure & Networking",
    items: [
      "Proxmox VE",
      "OpenTofu",
      "Ansible",
      "OPNsense",
      "BIND9",
      "Caddy",
      "Cloudflare Tunnel",
      "WireGuard",
      "Portainer",
      "restic",
      "SOPS + age",
      "GitHub Actions",
      "Gatus",
    ],
  },
];

export const education: EducationEntry[] = [
  {
    credential: "BS Computer Science",
    school: "Arizona State University",
    periods: [{ startLabel: "2024", start: "2024", endLabel: "2026", end: "2026" }],
  },
  {
    credential: "AS Computer Science",
    school: "Estrella Mountain Community College",
    periods: [{ startLabel: "May 2024", start: "2024-05" }],
    note: "3.7 GPA",
  },
];

export const certifications: Certification[] = [
  {
    name: "GIAC Foundational Cybersecurity Technologies (GFACT)",
    issuedLabel: "Jan 2022",
    issued: "2022-01",
  },
];

export const contact = {
  eyebrow: "06 / CONTACT",
  heading: "Get in touch",
  copy: "Have a question or opportunity? Email me.",
  primaryLabel: "Email Sean",
} as const;
