import { useRef } from "react";
import { PORTFOLIO } from "../data/portfolio.js";
import Reveal from "./Reveal.jsx";

// ── Hero ──────────────────────────────────────────────────────────────────
export function Hero() {
  return (
    <section id="home" className="hero">
      <div className="hero__content">
        <Reveal as="span" className="hero__eyebrow">
          <span className="hero__pulse" /> Available for new opportunities
        </Reveal>

        <Reveal as="h1" className="hero__title" delay={120}>
          Hi, I'm <span className="grad-text">{PORTFOLIO.name.split(" ")[0]}</span>.<br />
          I build software for <span className="grad-text">finance</span>.
        </Reveal>

        <Reveal as="p" className="hero__lede" delay={240}>
          {PORTFOLIO.tagline} Java & Spring Boot by day, modernizing COBOL by trade.
          Currently based in {PORTFOLIO.location}.
        </Reveal>

        <Reveal className="hero__cta" delay={360}>
          <a href="#projects" className="btn btn--primary"
             onClick={(e) => { e.preventDefault(); document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" }); }}>
            View projects
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 5l7 7-7 7"/>
            </svg>
          </a>
          <a href={`mailto:${PORTFOLIO.email}`} className="btn btn--ghost">
            Get in touch
          </a>
        </Reveal>

        <Reveal className="hero__scroll" delay={520}>
          <span>Scroll</span>
          <span className="hero__scroll-line" />
        </Reveal>
      </div>
    </section>
  );
}

// ── About ─────────────────────────────────────────────────────────────────
export function About() {
  return (
    <section id="about" className="section">
      <Reveal>
        <SectionHeader number="01" label="About">About Me</SectionHeader>
      </Reveal>

      <div className="about__grid">
        <div className="about__copy">
          {PORTFOLIO.about.map((p, i) => (
            <Reveal as="p" key={i} delay={i * 80}>{p}</Reveal>
          ))}
        </div>

        <Reveal className="about__stats" delay={200}>
          {PORTFOLIO.stats.map((s) => (
            <div key={s.label} className="stat">
              <div className="stat__value grad-text">{s.value}</div>
              <div className="stat__label">{s.label}</div>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

// ── Skills ────────────────────────────────────────────────────────────────
export function Skills() {
  return (
    <section id="skills" className="section">
      <Reveal>
        <SectionHeader number="02" label="Skills">Technical Stack</SectionHeader>
      </Reveal>

      <div className="skills__grid">
        {PORTFOLIO.skills.map((group, i) => (
          <Reveal key={group.category} className="skill-card" delay={i * 80}>
            <div className="skill-card__head">
              <span className="skill-card__num">{String(i + 1).padStart(2, "0")}</span>
              <h3>{group.category}</h3>
            </div>
            <ul>
              {group.items.map((item) => (
                <li key={item}>
                  <span className="skill-card__bullet" />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

// ── Projects ──────────────────────────────────────────────────────────────
function ProjectCard({ project, index }) {
  const cardRef = useRef(null);

  const onMove = (e) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - y) * 8;
    const ry = (x - 0.5) * 10;
    card.style.setProperty("--rx", `${rx}deg`);
    card.style.setProperty("--ry", `${ry}deg`);
    card.style.setProperty("--mx", `${x * 100}%`);
    card.style.setProperty("--my", `${y * 100}%`);
  };

  const reset = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
  };

  return (
    <Reveal delay={index * 80} className="project-wrap">
      <article
        ref={cardRef}
        className={`project ${project.status === "active" ? "project--active" : ""}`}
        onMouseMove={onMove}
        onMouseLeave={reset}
      >
        <div className="project__shine" />
        <div className="project__head">
          <span className="project__num">/ {String(index + 1).padStart(2, "0")}</span>
          <span className={`project__status project__status--${project.status}`}>
            <span className="project__dot" />
            {project.status}
          </span>
        </div>

        <h3 className="project__title">{project.name}</h3>
        <p className="project__desc">{project.desc}</p>

        <div className="project__foot">
          <div className="project__tags">
            {project.tech.map((t) => (
              <span key={t} className="tag">{t}</span>
            ))}
          </div>
          <span className="project__year">{project.year}</span>
        </div>
      </article>
    </Reveal>
  );
}

export function Projects() {
  return (
    <section id="projects" className="section">
      <Reveal>
        <SectionHeader number="03" label="Projects">Selected Work</SectionHeader>
      </Reveal>

      <div className="projects__grid">
        {PORTFOLIO.projects.map((p, i) => (
          <ProjectCard key={p.name} project={p} index={i} />
        ))}
      </div>
    </section>
  );
}

// ── Experience ────────────────────────────────────────────────────────────
export function Experience() {
  return (
    <section id="experience" className="section">
      <Reveal>
        <SectionHeader number="04" label="Experience">Experience & Education</SectionHeader>
      </Reveal>

      <div className="timeline">
        {PORTFOLIO.experience.map((exp, i) => (
          <Reveal key={i} className="timeline__item" delay={i * 100}>
            <div className="timeline__marker" />
            <div className="timeline__card">
              <div className="timeline__period">{exp.period}</div>
              <h3 className="timeline__role">{exp.role}</h3>
              <div className="timeline__org">{exp.company}</div>
              <ul className="timeline__points">
                {exp.points.map((pt, j) => <li key={j}>{pt}</li>)}
              </ul>
            </div>
          </Reveal>
        ))}

        {PORTFOLIO.education.map((edu, i) => (
          <Reveal key={`edu-${i}`} className="timeline__item" delay={(PORTFOLIO.experience.length + i) * 100}>
            <div className="timeline__marker timeline__marker--edu" />
            <div className="timeline__card">
              <div className="timeline__period">{edu.period}</div>
              <h3 className="timeline__role">{edu.degree}</h3>
              <div className="timeline__org">{edu.school}</div>
              <ul className="timeline__points">
                {edu.highlights.map((pt, j) => <li key={j}>{pt}</li>)}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

// ── Contact ───────────────────────────────────────────────────────────────
export function Contact() {
  return (
    <section id="contact" className="section section--contact">
      <Reveal>
        <SectionHeader number="05" label="Contact">Let's Connect</SectionHeader>
      </Reveal>

      <Reveal className="contact__card" delay={120}>
        <h3 className="contact__heading">
          Have a project in mind, or just want to say hi?
        </h3>
        <p className="contact__lede">
          I'm always open to interesting conversations about backend systems,
          fintech, or modernizing legacy infrastructure.
        </p>

        <div className="contact__links">
          <a href={`mailto:${PORTFOLIO.email}`} className="btn btn--primary">
            {PORTFOLIO.email}
          </a>
          <div className="contact__socials">
            <a href={PORTFOLIO.github} target="_blank" rel="noreferrer" className="social">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 .5a11.5 11.5 0 0 0-3.63 22.42c.58.1.79-.25.79-.55v-2c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.78 1.2 1.78 1.2 1.03 1.78 2.71 1.27 3.37.97.1-.75.41-1.27.74-1.56-2.55-.3-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.2-3.1-.12-.3-.52-1.48.1-3.08 0 0 .97-.31 3.18 1.18.92-.26 1.92-.39 2.9-.39s1.98.13 2.9.39c2.21-1.49 3.18-1.18 3.18-1.18.62 1.6.23 2.78.12 3.08.75.81 1.2 1.84 1.2 3.1 0 4.43-2.7 5.4-5.26 5.69.42.36.79 1.07.79 2.16v3.2c0 .31.21.66.8.55A11.5 11.5 0 0 0 12 .5z"/>
              </svg>
              GitHub
            </a>
            <a href={PORTFOLIO.linkedin} target="_blank" rel="noreferrer" className="social">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 0H5a5 5 0 0 0-5 5v14a5 5 0 0 0 5 5h14a5 5 0 0 0 5-5V5a5 5 0 0 0-5-5zM8 19H5V8h3v11zM6.5 6.7a1.8 1.8 0 1 1 0-3.5 1.8 1.8 0 0 1 0 3.5zM20 19h-3v-5.6c0-3.4-4-3.1-4 0V19h-3V8h3v1.8c1.4-2.6 7-2.8 7 2.5V19z"/>
              </svg>
              LinkedIn
            </a>
          </div>
        </div>
      </Reveal>

      <footer className="footer">
        <span>© {new Date().getFullYear()} {PORTFOLIO.name}</span>
        <span className="footer__sep">·</span>
        <span>Designed & built with React & Three.js</span>
      </footer>
    </section>
  );
}

// ── Helper ────────────────────────────────────────────────────────────────
function SectionHeader({ number, label, children }) {
  return (
    <div className="section__header">
      <span className="section__num">{number}</span>
      <span className="section__label">{label}</span>
      <h2 className="section__title">{children}</h2>
    </div>
  );
}
