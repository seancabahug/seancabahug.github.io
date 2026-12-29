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

export type EducationEraId = "high-school" | "college";

export interface ExperienceEntry {
  company: string;
  role: string;
  periods: Period[];
  current?: boolean;
  era?: EducationEraId;
  bullets: string[];
  skills: string[];
}

export const educationEras: Array<{ id: EducationEraId; label: string; range: string }> = [
  { id: "high-school", label: "High school", range: "2018 – Spring 2022" },
  { id: "college", label: "College", range: "Fall 2022 – Spring 2026" },
];

export interface ProjectDemo {
  src: string;
  poster: string;
}

export interface ProjectMedia {
  type: "image" | "video";
  src: string;
  poster?: string;
  alt: string;
}

export interface ProjectAward {
  label: string;
  proof?: string;
}

export interface Project {
  id: string;
  name: string;
  tagline: string;
  description: string;
  resumeDescription?: string;
  highlights: string[];
  tech: string[];
  repo?: string;
  live?: string;
  watch?: string;
  caseStudy?: string;
  featured?: boolean;
  media: ProjectMedia;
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
  title: "Software Engineer",
  employer: "State Farm",
  role: "Software Engineer",
  description:
    "Sean Cabahug is a software engineer at State Farm in Arizona, building full-stack, AI, VR, and infrastructure systems.",
  copyright: "© 2026 Sean Cabahug · Arizona",
} as const;

export const hero = {
  kicker: "HELLO, MY NAME IS",
  eyebrow: "SOFTWARE ENGINEER · ARIZONA",
  lede: "Software Engineer at State Farm. I build across full-stack, AI, VR, and infrastructure systems.",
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
    bullets: [
      "Ship full-stack, cloud-native software at State Farm, turning internal requirements into reliable, observable services with TypeScript, React, Node.js, AWS, Terraform, Kubernetes, and CI/CD.",
    ],
    skills: [
      "TypeScript",
      "React",
      "Node.js",
      "REST APIs",
      "AWS",
      "Terraform",
      "Kubernetes",
      "Docker",
      "CI/CD",
      "Agile",
    ],
  },
  {
    company: "State Farm",
    role: "Enterprise Technology Software Engineer Intern",
    periods: [
      { startLabel: "May 2024", start: "2024-05", endLabel: "Jun 2026", end: "2026-06" },
      { startLabel: "May 2023", start: "2023-05", endLabel: "Aug 2023", end: "2023-08" },
    ],
    era: "college",
    bullets: [
      "Built an internal Backstage plugin that replaced a manual remote-repository request workflow for State Farm developers, removing friction from the developer-tooling experience.",
      "Shipped a REST API as a serverless AWS application, codifying deployments with Terraform to make releases repeatable and easier to operate.",
      "Led frontend development for a 10-intern full-stack project from concept to MVP, containerized the application, and deployed it to an on-premises Kubernetes cluster while unblocking teammates across the stack.",
    ],
    skills: [
      "TypeScript",
      "React",
      "Node.js",
      "REST APIs",
      "AWS",
      "Terraform",
      "Serverless",
      "Kubernetes",
      "Docker",
      "Backstage",
      "Agile/Scrum",
      "Full-Stack Development",
    ],
  },
  {
    company: "Robotics Club",
    role: "Software Engineer",
    periods: [{ startLabel: "2018", start: "2018", endLabel: "2022", end: "2022" }],
    era: "high-school",
    bullets: [
      "Led robot-code development and integration, coordinating the team's codebase so features shipped cleanly through the season.",
      "Taught robotics programming and computer-science fundamentals to under-resourced learners, helping them build working robot code from scratch.",
      "Ramped up on the team's robotics API in under a month and contributed to the shared codebase from the start.",
    ],
    skills: [
      "Robotics Programming",
      "API Integration",
      "Codebase Ownership",
      "Mentoring",
      "Technical Instruction",
      "Software Design",
    ],
  },
];

const foodSeekProof =
  "https://hack-the-world-2020.devpost.com/submissions/search?utf8=%E2%9C%93&terms=foodSeek&sort=";

export const projects: Project[] = [
  {
    id: "homelab",
    name: "Home Datacenter",
    tagline: "Segmented, infrastructure-as-code private cloud",
    description:
      "A two-node Proxmox datacenter rebuilt as a segmented, infrastructure-as-code platform with OPNsense zones, BIND9 DNS/RPZ, Caddy TLS proxies, WireGuard, Portainer, restic backups, and OpenTofu + Ansible automation.",
    resumeDescription:
      "Rebuilt a two-node Proxmox cluster as a zone-segmented, infrastructure-as-code platform with OPNsense firewalling, BIND9 DNS/RPZ, Caddy TLS proxies, WireGuard, central Portainer, restic backups, OpenTofu/Ansible automation, CI/drift checks, and end-to-end local validation.",
    highlights: [
      "Five-zone OPNsense network with DMZ isolation and least-privilege firewall paths",
      "OpenTofu + Ansible + SOPS/age with CI validation and daily drift detection",
      "Encrypted restic backups, restore drills, and a 16-step end-to-end proof harness",
    ],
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
    media: {
      type: "image",
      src: "/projects/media/homelab.webp",
      alt: "Diagram of the five network zones: LAN, MGMT, SVC, DMZ, and WG-ADMIN.",
    },
    caseStudy: "/projects/homelab/",
    featured: true,
  },
  {
    id: "devilsona",
    name: "DeVILSona",
    tagline: "VR customer-archetype learning platform",
    description:
      "Collaborative ASU computer science capstone: an Unreal Engine 5 and Meta Quest VR learning platform where engineering students interview an AI-driven customer archetype and play through realistic daily-life scenarios.",
    resumeDescription:
      "Collaborative ASU CS capstone: Unreal Engine 5 + Meta Quest VR learning platform with real-time AI customer interviews and realistic daily-life scenarios. I wrote the handwritten C++ AI orchestration layer and built the AWS/Terraform backend and DeVILStarter deployment launcher.",
    highlights: [
      "Wrote the handwritten C++ AI orchestration layer for real-time voice interviews",
      "Built the AWS/Terraform backend and DeVILStarter deployment launcher",
      "Integrated MetaHuman lip sync and a 23-objective VR driving scenario",
    ],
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
    media: {
      type: "image",
      src: "/projects/devilsona/driving-scenario-objective7.webp",
      alt: "In-car VR view of the Driving to a Job Interview scenario showing objective 7 of 23.",
    },
    caseStudy: "/projects/devilsona/",
    repo: "https://github.com/craicher88/DeVILSona-VR-Capstone",
    watch: "https://www.youtube.com/watch?v=BZ-0NvRNGX0",
    featured: true,
  },
  {
    id: "sundevilconnect",
    name: "SunDevilConnect",
    tagline: "Club and event management for ASU students",
    description:
      "Full-stack club and event platform with a NestJS/PostgreSQL API and a React 19 + TanStack Router/Query frontend. Supports club requests, events and registrations, announcements, and JWT authentication.",
    highlights: [
      "React 19 + TanStack Router/Query frontend with MUI",
      "NestJS + TypeORM + PostgreSQL API with JWT authentication",
      "Club requests, event registration, announcements, and Docker setup",
    ],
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
    media: {
      type: "image",
      src: "/projects/media/sundevilconnect.webp",
      alt: "SunDevilConnect project cover showing upcoming events and club discovery cards.",
    },
    repo: "https://github.com/seancabahug/SunDevilConnect",
  },
  {
    id: "rust-chip8",
    name: "rust-chip8",
    tagline: "CHIP-8 emulator written in Rust",
    description:
      "CHIP-8 emulator in Rust using SDL2, with working opcode tests, keypad input, audio, and a playable Space Invaders ROM.",
    highlights: [
      "Complete opcode test suite passing",
      "Keypad input, audio, and SDL2 display",
      "Playable Space Invaders ROM",
    ],
    tech: ["Rust", "SDL2", "CHIP-8"],
    media: {
      type: "image",
      src: "/projects/media/rust-chip8.webp",
      alt: "rust-chip8 project cover with a pixel-art Space Invaders scene and test results.",
    },
    repo: "https://github.com/seancabahug/rust-chip8",
  },
  {
    id: "prcpt",
    name: "PRCPT",
    tagline: "Immersive product site for a fictitious eyewear brand",
    description: "A creatively designed website for a fictitious glasses company.",
    highlights: [
      "Three.js and React interactive product experience",
      "Motion-driven layout with Framer Motion",
      "Live demo and recorded walkthrough",
    ],
    tech: ["React", "Three.js", "Framer Motion", "HTML", "CSS", "JSX"],
    media: {
      type: "video",
      src: "/videos/prcpt.mp4",
      poster: "/videos/prcpt-poster.webp",
      alt: "PRCPT demo video showing the eyewear brand website.",
    },
    repo: "https://github.com/seancabahug/prcpt-react",
    live: "https://prcpt.netlify.app",
    demo: { src: "/videos/prcpt.mp4", poster: "/videos/prcpt-poster.webp" },
  },
  {
    id: "nearlink",
    name: "NearLink",
    tagline: "Turn phones into PC gamepads",
    description:
      "Turns phones into gamepads so friends can play in-person PC games together without extra controllers.",
    highlights: [
      "Express.js + WebSocket gamepad bridge",
      "C# virtual peripheral driver",
      "Winner, 2019 Congressional App Challenge (AZ-03)",
    ],
    tech: ["HTML", "CSS", "JavaScript", "C#", "Express.js", "WebSocket"],
    media: {
      type: "video",
      src: "/videos/nearlink.mp4",
      poster: "/videos/nearlink-poster.webp",
      alt: "NearLink demo video showing a phone used as a PC gamepad.",
    },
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
    tagline: "Coordinate food donations in a week",
    description:
      "Full-stack web app built in a week to help coordinate food distribution to people in need, featuring React, an authenticated REST API, and MongoDB.",
    highlights: [
      "React frontend with a JWT-authenticated REST API",
      "MongoDB-backed coordination tools",
      "2nd Place, Humanitarian Track, Hack the World 2020",
    ],
    tech: ["React", "Express.js", "MongoDB", "JWT"],
    media: {
      type: "video",
      src: "/videos/foodseek.mp4",
      poster: "/videos/foodseek-poster.webp",
      alt: "foodSeek demo video showing the food-distribution app.",
    },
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
    items: [
      "TypeScript",
      "JavaScript",
      "HTML",
      "CSS",
      "C++",
      "Java",
      "C#",
      "Python",
      "Rust",
      "Go",
      "SQL",
      "Bash",
      "PowerShell",
    ],
  },
  {
    title: "Frontend",
    items: [
      "React",
      "JSX",
      "React Three Fiber",
      "Three.js",
      "Astro",
      "Vite",
      "TanStack Router",
      "TanStack Query",
      "MUI",
      "Framer Motion",
      "WebGL",
      "Responsive UI",
      "Accessibility",
    ],
  },
  {
    title: "Backend & Data",
    items: [
      "Node.js",
      "Express.js",
      "NestJS",
      "REST APIs",
      "WebSockets",
      "JWT Authentication",
      "PostgreSQL",
      "MySQL",
      "MongoDB",
      "Redis",
      "TypeORM",
      "Database Design",
      "API Design",
      "Serverless",
    ],
  },
  {
    title: "Cloud, DevOps & Tools",
    items: [
      "AWS",
      "AWS API Gateway",
      "AWS Lambda",
      "DynamoDB",
      "Route 53",
      "ACM",
      "Terraform",
      "Docker",
      "Kubernetes",
      "Git",
      "GitHub Actions",
      "CI/CD",
      "Backstage",
      "Linux",
      "Windows",
      "Visual Studio",
      "Xcode",
      "Figma",
      "Autodesk Maya",
      "Agile/Scrum",
      "MkDocs",
    ],
  },
  {
    title: "XR, AI & Realtime",
    items: [
      "Unreal Engine 5",
      "Blueprints",
      "Meta Quest",
      "MetaHuman",
      "OVRLipSync",
      "Niagara",
      "Meta Horizon Link",
      "OpenAI Realtime API",
      "Realtime Audio Streaming",
      "Function Calling",
      "Wails",
      "Android Packaging",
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
      "RPZ Filtering",
      "Caddy",
      "Cloudflare Tunnel",
      "Cloudflare DNS",
      "WireGuard",
      "wg-easy",
      "Portainer",
      "restic",
      "SOPS + age",
      "Gatus",
      "VLAN Segmentation",
      "Firewall Design",
      "Reverse Proxy",
      "TLS / ACME",
      "DNS Design",
      "Backup & Recovery",
    ],
  },
  {
    title: "Cybersecurity",
    items: [
      "GIAC GFACT",
      "Web Exploitation",
      "Forensics",
      "Cryptography",
      "Reverse Engineering",
      "Binary Exploitation",
      "Web Application Security",
      "Linux & Windows Administration",
      "Penetration Testing",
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
