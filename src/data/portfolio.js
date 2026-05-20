export const PORTFOLIO = {
  name: "Kevin Loun",
  title: "Java Software Engineer",
  tagline: "Building scalable financial systems & modernizing legacy infrastructure",
  location: "Denver, CO",
  github: "github.com/KvnLun",
  email: "kvn.loun@gmail.com",
  linkedin: "linkedin.com/in/kevin-loun/",
  about: `Java Financial Services Engineer with hands-on experience building and supporting backend systems in Java-based environments, with exposure to enterprise and production-grade applications.

Experienced in developing and maintaining web services and microservices, with a growing focus on Spring Boot, REST APIs, and full-stack development using React.

Brief background in mainframe COBOL systems, now transitioning toward modern Java and cloud-native architectures. Passionate about building scalable, maintainable financial systems and modernizing legacy infrastructure through clean, efficient Java-based solutions.`,

  skills: {
    Languages: ["Java", "COBOL", "JavaScript", "Python", "SQL"],
    Backend: ["Spring Boot", "REST APIs", "Microservices", "Node.js"],
    Frontend: ["React", "HTML/CSS", "Tailwind"],
    Data: ["MongoDB", "PostgreSQL", "Apache Airflow", "Docker"],
    Tools: ["Git", "VS Code", "Maven", "Railway", "Vercel"],
    Legacy: ["Mainframe", "JCL", "VSAM", "CICS"],
  },

  projects: [
    {
      name: "GitKev",
      tech: ["Java"],
      desc: "Custom Git implementation in Java supporting init, hash-object, add, commit, log, checkout, status, and .gitignore — built from scratch to deeply understand VCS internals.",
      status: "complete",
    },
    {
      name: "Banking App",
      tech: ["Java", "Spring Boot", "MongoDB"],
      desc: "Local banking REST API with embedded documents, service layers, and exception handling. Demonstrates SQL-to-NoSQL conceptual bridging in a financial context.",
      status: "active",
    },
    {
      name: "DashBoard",
      tech: ["React", "Spring Boot", "PostgreSQL"],
      desc: "Full-stack dashboard app deployed on Railway (backend) and Vercel (frontend). Features data visualization and a clean component architecture.",
      status: "complete",
    },
    {
      name: "Portfolio Site",
      tech: ["React", "Three.js"],
      desc: "Interactive 3D developer portfolio with WebGL hero scene, animated sections, and modern UI. Built to showcase modern frontend skills alongside backend experience.",
      status: "active",
    },
    {
      name: "Weather Pipeline",
      tech: ["Python", "Apache Airflow", "Docker"],
      desc: "Data engineering pipeline for ingesting and processing weather data. Uses Airflow DAGs orchestrated in Docker containers.",
      status: "complete",
    },
  ],

  experience: [
    {
      role: "Software Engineer",
      company: "FirstBank",
      period: "2024 — Present",
      points: [
        "Develop and support Java-based backend services in a financial services environment, focusing on Spring Boot and REST APIs",
        "Maintain and troubleshoot microservices and web service integrations across distributed systems",
        "Support modernization efforts by bridging mainframe COBOL, VSAM, and JCL workflows with modern Java and API-driven architectures",
        "Collaborate on incident response and system reliability for critical banking systems",
      ],
    },
  ],

  education: [
    {
      degree: "Bachelor of Arts, Computer Science and Mathematics",
      school: "Pomona College",
      period: "2020 — 2024",
      highlights: [
        "Focused on systems analysis, database design, and software development",
        "Coursework in data structures, algorithms, object-oriented programming, machine learning, computational statistics, and applied mathematics",
        "Developed foundational skills in Java, SQL, and Python",
      ],
    },
  ],
};
