export const PORTFOLIO = {
  name: "Kevin Loun",
  title: "Software Engineer",
  tagline: "Building backend systems that bridge legacy and modern.",
  location: "Denver, CO",
  github: "https://github.com/KvnLun",
  linkedin: "https://linkedin.com/in/kevin-loun/",
  email: "kvn.loun@gmail.com",

  about: [
    "Java Financial Services Engineer with hands-on experience building and supporting backend systems in Java-based environments — from enterprise applications to production-grade microservices.",
    "Focused on Spring Boot, REST APIs, and full-stack development with React. Brief background in mainframe COBOL systems, now transitioning toward modern Java and cloud-native architectures.",
    "Passionate about scalable, maintainable financial systems and modernizing legacy infrastructure with clean, efficient code.",
  ],

  stats: [
    { label: "Years in industry", value: "2+" },
    { label: "Languages", value: "5" },
    { label: "Shipped projects", value: "5" },
    { label: "Cups of coffee", value: "∞" },
  ],

  skills: [
    { category: "Languages",  items: ["Java", "COBOL", "JavaScript", "Python", "SQL"] },
    { category: "Backend",    items: ["Spring Boot", "REST APIs", "Microservices", "Node.js"] },
    { category: "Frontend",   items: ["React", "HTML/CSS", "Tailwind", "Three.js"] },
    { category: "Data",       items: ["MongoDB", "PostgreSQL", "Apache Airflow", "Docker"] },
    { category: "Tools",      items: ["Git", "Maven", "Railway", "Vercel"] },
    { category: "Legacy",     items: ["Mainframe", "JCL", "VSAM", "CICS"] },
  ],

  projects: [
    {
      name: "GitKev",
      tech: ["Java"],
      desc: "Custom Git implementation in Java supporting init, hash-object, add, commit, log, checkout, status, and .gitignore — built from scratch to deeply understand version control internals.",
      status: "complete",
      year: "2024",
    },
    {
      name: "Banking App",
      tech: ["Java", "Spring Boot", "MongoDB"],
      desc: "Local banking REST API with embedded documents, service layers, and exception handling. Demonstrates SQL-to-NoSQL conceptual bridging in a financial context.",
      status: "active",
      year: "2024",
    },
    {
      name: "DashBoard",
      tech: ["React", "Spring Boot", "PostgreSQL"],
      desc: "Full-stack dashboard app deployed on Railway (backend) and Vercel (frontend). Features data visualization and a clean component architecture.",
      status: "complete",
      year: "2024",
    },
    {
      name: "Portfolio Site",
      tech: ["React", "Three.js"],
      desc: "This portfolio — a modern, interactive single-page site with a custom Three.js ocean scene, animated reveals, and a responsive design system.",
      status: "active",
      year: "2026",
    },
    {
      name: "Weather Pipeline",
      tech: ["Python", "Airflow", "Docker"],
      desc: "Data engineering pipeline for ingesting and processing weather data. Uses Airflow DAGs orchestrated in Docker containers.",
      status: "complete",
      year: "2023",
    },
  ],

  experience: [
    {
      role: "Software Engineer",
      company: "FirstBank",
      period: "2024 — Present",
      points: [
        "Develop and support Java-based backend services in a financial services environment, focusing on Spring Boot and REST APIs.",
        "Maintain and troubleshoot microservices and web service integrations across distributed systems.",
        "Bridge mainframe COBOL, VSAM, and JCL workflows with modern Java and API-driven architectures.",
        "Collaborate on incident response and system reliability for critical banking systems.",
      ],
    },
  ],

  education: [
    {
      degree: "B.A. Computer Science & Mathematics",
      school: "Pomona College",
      period: "2020 — 2024",
      highlights: [
        "Systems analysis, database design, and software development.",
        "Data structures, algorithms, machine learning, computational statistics.",
        "Foundational work in Java, SQL, and Python.",
      ],
    },
  ],
};

export const NAV_SECTIONS = [
  { id: "home",       label: "Home" },
  { id: "about",      label: "About" },
  { id: "skills",     label: "Skills" },
  { id: "projects",   label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "contact",    label: "Contact" },
];
