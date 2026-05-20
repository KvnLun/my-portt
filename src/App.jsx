import { useEffect, useState, useRef, Suspense, lazy } from "react";
import { PORTFOLIO } from "./data/portfolio";
import "./App.css";

const HeroScene = lazy(() => import("./three/HeroScene.jsx"));
const SkillOrbit = lazy(() => import("./three/SkillOrbit.jsx"));

const NAV = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
];

function Nav({ active }) {
  return (
    <nav className="nav">
      <a href="#home" className="nav-logo">
        <span className="logo-dot" />
        <span>kvnlun<span className="accent">.dev</span></span>
      </a>
      <ul className="nav-links">
        {NAV.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className={active === item.id ? "active" : ""}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
      <a href={`mailto:${PORTFOLIO.email}`} className="nav-cta">
        Get in touch
      </a>
    </nav>
  );
}

function Hero() {
  return (
    <section id="home" className="hero">
      <div className="hero-canvas">
        <Suspense fallback={<div className="three-fallback">Loading 3D scene…</div>}>
          <HeroScene />
        </Suspense>
      </div>
      <div className="hero-overlay">
        <div className="hero-pill">
          <span className="pulse" /> Available for opportunities
        </div>
        <h1 className="hero-title">
          <span className="hero-line">Hi, I'm <span className="grad-text">Kevin</span>.</span>
          <span className="hero-line">
            I build <span className="accent">Java</span> services
          </span>
          <span className="hero-line">for the financial world.</span>
        </h1>
        <p className="hero-sub">{PORTFOLIO.tagline}</p>
        <div className="hero-actions">
          <a href="#projects" className="btn btn-primary">View Projects</a>
          <a href="#contact" className="btn btn-ghost">Contact me</a>
        </div>
        <div className="hero-meta">
          <div><span className="meta-dim">Location</span><span>{PORTFOLIO.location}</span></div>
          <div className="meta-sep" />
          <div><span className="meta-dim">Stack</span><span>Java · Spring Boot · React</span></div>
          <div className="meta-sep" />
          <div><span className="meta-dim">Years</span><span>2+</span></div>
        </div>
      </div>
      <div className="scroll-hint">
        <span>scroll</span>
        <span className="scroll-line" />
      </div>
    </section>
  );
}

function Section({ id, eyebrow, title, children }) {
  return (
    <section id={id} className="section">
      <div className="section-head">
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
      </div>
      {children}
    </section>
  );
}

function About() {
  const stats = [
    { label: "Languages", value: "5+" },
    { label: "Projects", value: "5" },
    { label: "Frameworks", value: "Spring Boot" },
    { label: "Domain", value: "FinTech" },
  ];
  const paragraphs = PORTFOLIO.about.split("\n\n");
  return (
    <Section id="about" eyebrow="01 — About" title="A backend dev who codes with coffee in hand.">
      <div className="about-grid">
        <div className="about-text">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <div className="about-card">
          <div className="card-glow" />
          <div className="card-header">
            <span className="dot red" />
            <span className="dot yellow" />
            <span className="dot green" />
            <span className="card-title">Profile.java</span>
          </div>
          <pre className="code-block">
{`public class Developer {
  String name     = "Kevin Loun";
  String role     = "Java Engineer";
  String location = "Denver, CO";
  String[] stack  = {
    "Java", "Spring Boot",
    "React", "PostgreSQL"
  };

  public boolean availableForWork() {
    return true;
  }
}`}
          </pre>
          <div className="stats">
            {stats.map((s) => (
              <div key={s.label} className="stat">
                <div className="stat-val">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}

function Skills() {
  return (
    <Section id="skills" eyebrow="02 — Skills" title="Stack I orbit around.">
      <div className="skills-grid">
        <div className="skills-orbit">
          <Suspense fallback={<div className="three-fallback">Loading…</div>}>
            <SkillOrbit />
          </Suspense>
        </div>
        <div className="skills-list">
          {Object.entries(PORTFOLIO.skills).map(([cat, items]) => (
            <div key={cat} className="skill-cat">
              <div className="skill-cat-head">
                <span className="skill-cat-dot" />
                <h3>{cat}</h3>
              </div>
              <div className="chips">
                {items.map((item) => (
                  <span key={item} className="chip">{item}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

function ProjectCard({ project, index }) {
  const ref = useRef(null);
  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) - 0.5;
    const y = ((e.clientY - r.top) / r.height) - 0.5;
    el.style.setProperty("--rx", `${-y * 8}deg`);
    el.style.setProperty("--ry", `${x * 10}deg`);
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  const onLeave = () => {
    if (!ref.current) return;
    ref.current.style.setProperty("--rx", `0deg`);
    ref.current.style.setProperty("--ry", `0deg`);
  };
  return (
    <article
      ref={ref}
      className="project-card"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      <div className="project-spotlight" />
      <div className="project-head">
        <span className="project-num">{String(index + 1).padStart(2, "0")}</span>
        <span className={`status-pill ${project.status}`}>
          <span className="status-dot" /> {project.status}
        </span>
      </div>
      <h3 className="project-title">{project.name}</h3>
      <p className="project-desc">{project.desc}</p>
      <div className="project-tech">
        {project.tech.map((t) => (
          <span key={t} className="tech-tag">{t}</span>
        ))}
      </div>
    </article>
  );
}

function Projects() {
  return (
    <Section id="projects" eyebrow="03 — Projects" title="Things I've shipped.">
      <div className="projects-grid">
        {PORTFOLIO.projects.map((p, i) => (
          <ProjectCard key={p.name} project={p} index={i} />
        ))}
      </div>
    </Section>
  );
}

function Experience() {
  return (
    <Section id="experience" eyebrow="04 — Experience" title="Where I've worked.">
      <div className="timeline">
        {PORTFOLIO.experience.map((exp, i) => (
          <div key={i} className="timeline-item">
            <div className="timeline-marker">
              <div className="timeline-dot" />
              <div className="timeline-line" />
            </div>
            <div className="timeline-content">
              <div className="exp-head">
                <div>
                  <h3>{exp.role}</h3>
                  <p className="exp-company">{exp.company}</p>
                </div>
                <span className="period">{exp.period}</span>
              </div>
              <ul className="exp-points">
                {exp.points.map((pt, j) => (
                  <li key={j}>{pt}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Education() {
  return (
    <Section id="education" eyebrow="05 — Education" title="Where I learned the basics.">
      <div className="edu-grid">
        {PORTFOLIO.education.map((edu, i) => (
          <div key={i} className="edu-card">
            <h3>{edu.degree}</h3>
            <div className="edu-meta">
              <span className="edu-school">{edu.school}</span>
              <span className="period">{edu.period}</span>
            </div>
            <ul className="edu-highlights">
              {edu.highlights.map((h, j) => (
                <li key={j}>{h}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Contact() {
  return (
    <Section id="contact" eyebrow="06 — Contact" title="Let's build something.">
      <div className="contact-wrap">
        <p className="contact-lead">
          Open to opportunities in Java backend, full-stack, or financial systems engineering.
          Drop a line — I read everything.
        </p>
        <div className="contact-links">
          <a href={`mailto:${PORTFOLIO.email}`} className="contact-link primary">
            <div>
              <div className="contact-label">Email</div>
              <div className="contact-val">{PORTFOLIO.email}</div>
            </div>
            <span className="arrow">↗</span>
          </a>
          <a href={`https://${PORTFOLIO.github}`} target="_blank" rel="noreferrer" className="contact-link">
            <div>
              <div className="contact-label">GitHub</div>
              <div className="contact-val">{PORTFOLIO.github}</div>
            </div>
            <span className="arrow">↗</span>
          </a>
          <a href={`https://${PORTFOLIO.linkedin}`} target="_blank" rel="noreferrer" className="contact-link">
            <div>
              <div className="contact-label">LinkedIn</div>
              <div className="contact-val">{PORTFOLIO.linkedin}</div>
            </div>
            <span className="arrow">↗</span>
          </a>
        </div>
      </div>
    </Section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div>© {new Date().getFullYear()} Kevin Loun. Built with React, Three.js, and ☕.</div>
      <div className="footer-meta">
        <span>v2.0</span>
        <span>·</span>
        <span>Denver, CO</span>
      </div>
    </footer>
  );
}

export default function App() {
  const [active, setActive] = useState("home");

  useEffect(() => {
    const sections = NAV.map((n) => document.getElementById(n.id)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="app">
      <div className="bg-grid" />
      <div className="bg-glow" />
      <Nav active={active} />
      <main>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Education />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
