import { useState, useEffect, useRef, useCallback } from "react";

const CYAN = "#00d4ff";
const PURPLE = "#bd93f9";
const GREEN = "#50fa7b";
const YELLOW = "#f1fa8c";
const ORANGE = "#ffb86c";
const RED = "#ff5555";
const PINK = "#ff79c6";
const BG = "#0d1117";
const BG2 = "#161b22";
const BG3 = "#21262d";
const BORDER = "#30363d";
const TEXT = "#c9d1d9";
const DIM = "#6e7681";

const PORTFOLIO = {
  name: "Kevin Loun",
  title: "Software Engineer",
  location: "Denver CO, USA",
  github: "github.com/KvnLun",
  email: "kvn.loun@gmail.com",
  about: `Java Financial Services Engineer with hands-on experience building and supporting backend systems in Java-based environments, with exposure to enterprise and production-grade applications.
Experienced in developing and maintaining web services and microservices, with a growing focus on Spring Boot, REST APIs, and full-stack development using React.
Brief background in mainframe COBOL systems, now transitioning toward modern Java and cloud-native architectures.  Passionate about building scalable, maintainable financial systems and modernizing legacy infrastructure through clean, efficient Java-based solutions.`,

  skills: {
    "Languages": ["Java", "COBOL", "JavaScript", "Python", "SQL"],
    "Backend":   ["Spring Boot", "REST APIs", "Microservices", "Node.js"],
    "Frontend":  ["React", "HTML/CSS", "Tailwind"],
    "Data":      ["MongoDB", "PostgreSQL", "Apache Airflow", "Docker"],
    "Tools":     ["Git", "VS Code", "Maven", "Railway", "Vercel"],
    "Legacy":    ["Mainframe", "JCL", "VSAM", "CICS"],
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
      tech: ["React"],
      desc: "Developer portfolio with custom UI components, hero section, and icon system. Built to showcase modern frontend skills alongside backend experience.",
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
      role: "Software Enginner",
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
        "Coursework in data structures, algorithms, object-oriented programming, machine leraning, computational statisics, and applied mathematics",
        "Developed foundational skills in Java, SQL, and Python",
      ],
    },
  ],

  contact: {
    github: "github.com/KvnLun",
    email:  "kvn.loun@gmail.com",
    linkedin: "linkedin.com/in/kevin-loun/",
  },
};

const COMMANDS = {
  help:       "Show available commands",
  about:      "About me",
  skills:     "Technical skills",
  projects:   "Project showcase",
  experience: "Work experience",
  education:  "Education background",
  contact:    "Contact information",
  clear:      "Clear terminal",
  whoami:     "Current user info",
  ls:         "List all sections",
  banner:     "Show welcome banner",
};

const ASCIIBanner = () => (
  <pre style={{ color: CYAN, fontSize: "0.55rem", lineHeight: 1.2, margin: 0, fontFamily: "inherit" }}>
{`
██╗  ██╗███████╗██╗   ██╗██╗███╗   ██╗    ██╗      ██████╗ ██╗   ██╗███╗   ██╗
██║ ██╔╝██╔════╝██║   ██║██║████╗  ██║    ██║     ██╔═══██╗██║   ██║████╗  ██║
█████╔╝ █████╗  ██║   ██║██║██╔██╗ ██║    ██║     ██║   ██║██║   ██║██╔██╗ ██║
██╔═██╗ ██╔══╝  ╚██╗ ██╔╝██║██║╚██╗██║    ██║     ██║   ██║██║   ██║██║╚██╗██║
██║  ██╗███████╗ ╚████╔╝ ██║██║ ╚████║    ███████╗╚██████╔╝╚██████╔╝██║ ╚████║
╚═╝  ╚═╝╚══════╝  ╚═══╝  ╚═╝╚═╝  ╚═══╝    ╚══════╝ ╚═════╝  ╚═════╝ ╚═╝  ╚═══╝
`}
  </pre>
);

const Tag = ({ children, color = CYAN }) => (
  <span style={{
    background: color + "18",
    color,
    border: `1px solid ${color}44`,
    borderRadius: 4,
    padding: "1px 7px",
    fontSize: "0.72rem",
    fontFamily: "inherit",
    marginRight: 5,
    marginBottom: 4,
    display: "inline-block",
  }}>{children}</span>
);

const StatusDot = ({ status }) => {
  const color = status === "active" ? GREEN : DIM;
  return (
    <span style={{ color, marginRight: 6 }}>
      {status === "active" ? "◉" : "◎"}
    </span>
  );
};

function renderOutput(cmd) {
  switch (cmd.trim().toLowerCase()) {

    case "banner":
      return (
        <div>
          <ASCIIBanner />
          <div style={{ color: TEXT, marginTop: 4 }}>
            <span style={{ color: PURPLE }}>  {PORTFOLIO.title}</span>
            <span style={{ color: DIM }}> @ </span>
            <span style={{ color: CYAN }}>{PORTFOLIO.location}</span>
          </div>
          <div style={{ color: DIM, fontSize: "0.8rem", marginTop: 4 }}>
            Type <span style={{ color: YELLOW }}>'help'</span> to see available commands.
          </div>
        </div>
      );

    case "help":
      return (
        <div>
          <div style={{ color: PURPLE, marginBottom: 8 }}>╭─ Available Commands ─────────────────────────╮</div>
          {Object.entries(COMMANDS).map(([cmd, desc]) => (
            <div key={cmd} style={{ display: "flex", gap: 0 }}>
              <span style={{ color: DIM }}>│ </span>
              <span style={{ color: CYAN, width: 110, display: "inline-block", minWidth: 110 }}>  {cmd}</span>
              <span style={{ color: DIM }}>— </span>
              <span style={{ color: TEXT }}>{desc}</span>
            </div>
          ))}
          <div style={{ color: PURPLE, marginTop: 2 }}>╰──────────────────────────────────────────────╯</div>
        </div>
      );

    case "whoami":
      return (
        <div style={{ lineHeight: 1.9 }}>
          <div><span style={{ color: DIM }}>user</span><span style={{ color: BORDER }}>@</span><span style={{ color: CYAN }}>portfolio</span></div>
          <div style={{ borderBottom: `1px solid ${BORDER}`, marginBottom: 8, width: 200 }} />
          <div><span style={{ color: PURPLE }}>name       </span><span style={{ color: TEXT }}>: {PORTFOLIO.name}</span></div>
          <div><span style={{ color: PURPLE }}>title      </span><span style={{ color: TEXT }}>: {PORTFOLIO.title}</span></div>
          <div><span style={{ color: PURPLE }}>location   </span><span style={{ color: TEXT }}>: {PORTFOLIO.location}</span></div>
          <div><span style={{ color: PURPLE }}>github     </span><span style={{ color: CYAN }}>: {PORTFOLIO.github}</span></div>
        </div>
      );

    case "about":
      return (
        <div>
          <div style={{ color: CYAN, marginBottom: 10, fontSize: "0.85rem" }}>
            ── About Me ─────────────────────────────
          </div>
          {PORTFOLIO.about.split("\n").map((line, i) => (
            <div key={i} style={{ color: TEXT, lineHeight: 1.8, marginBottom: 2 }}>
              <span style={{ color: PURPLE, marginRight: 8 }}>▸</span>{line}
            </div>
          ))}
        </div>
      );

    case "skills":
      return (
        <div>
          <div style={{ color: CYAN, marginBottom: 10, fontSize: "0.85rem" }}>
            ── Technical Skills ──────────────────────
          </div>
          {Object.entries(PORTFOLIO.skills).map(([cat, items]) => (
            <div key={cat} style={{ marginBottom: 10 }}>
              <div style={{ color: PURPLE, marginBottom: 5, fontSize: "0.8rem" }}>
                <span style={{ color: DIM }}>[ </span>{cat}<span style={{ color: DIM }}> ]</span>
              </div>
              <div style={{ paddingLeft: 12 }}>
                {items.map(skill => {
                  const colors = [CYAN, GREEN, YELLOW, ORANGE, PINK];
                  const c = colors[Object.keys(PORTFOLIO.skills).indexOf(cat) % colors.length];
                  return <Tag key={skill} color={c}>{skill}</Tag>;
                })}
              </div>
            </div>
          ))}
        </div>
      );

    case "projects":
      return (
        <div>
          <div style={{ color: CYAN, marginBottom: 10, fontSize: "0.85rem" }}>
            ── Projects ──────────────────────────────
          </div>
          {PORTFOLIO.projects.map((p, i) => (
            <div key={i} style={{
              marginBottom: 14,
              borderLeft: `2px solid ${p.status === "active" ? GREEN : BORDER}`,
              paddingLeft: 12,
            }}>
              <div style={{ display: "flex", alignItems: "center", marginBottom: 4 }}>
                <StatusDot status={p.status} />
                <span style={{ color: YELLOW, fontWeight: "bold", fontSize: "0.9rem" }}>{p.name}</span>
                <span style={{ color: DIM, fontSize: "0.7rem", marginLeft: 8 }}>
                  [{p.status}]
                </span>
              </div>
              <div style={{ marginBottom: 6 }}>
                {p.tech.map(t => <Tag key={t} color={PURPLE}>{t}</Tag>)}
              </div>
              <div style={{ color: TEXT, fontSize: "0.82rem", lineHeight: 1.7 }}>{p.desc}</div>
            </div>
          ))}
        </div>
      );

    case "experience":
      return (
        <div>
          <div style={{ color: CYAN, marginBottom: 10, fontSize: "0.85rem" }}>
            ── Work Experience ───────────────────────
          </div>
          {PORTFOLIO.experience.map((exp, i) => (
            <div key={i} style={{ marginBottom: 16 }}>
              <div style={{ color: YELLOW, fontSize: "0.9rem", fontWeight: "bold" }}>{exp.role}</div>
              <div style={{ color: PURPLE, fontSize: "0.82rem", marginBottom: 2 }}>
                {exp.company}
                <span style={{ color: DIM }}> · {exp.period}</span>
              </div>
              <div style={{ borderBottom: `1px dashed ${BORDER}`, margin: "6px 0 8px" }} />
              {exp.points.map((pt, j) => (
                <div key={j} style={{ color: TEXT, fontSize: "0.82rem", lineHeight: 1.75 }}>
                  <span style={{ color: GREEN, marginRight: 8 }}>✓</span>{pt}
                </div>
              ))}
            </div>
          ))}
        </div>
      );

    case "education":
      return (
        <div>
          <div style={{ color: CYAN, marginBottom: 10, fontSize: "0.85rem" }}>
            ── Education ─────────────────────────────
          </div>
          {PORTFOLIO.education.map((edu, i) => (
            <div key={i} style={{ marginBottom: 16 }}>
              <div style={{ color: YELLOW, fontSize: "0.9rem", fontWeight: "bold" }}>{edu.degree}</div>
              <div style={{ color: PURPLE, fontSize: "0.82rem", marginBottom: 2 }}>
                {edu.school}
                <span style={{ color: DIM }}> · {edu.period}</span>
              </div>
              <div style={{ borderBottom: `1px dashed ${BORDER}`, margin: "6px 0 8px" }} />
              {edu.highlights.map((pt, j) => (
                <div key={j} style={{ color: TEXT, fontSize: "0.82rem", lineHeight: 1.75 }}>
                  <span style={{ color: CYAN, marginRight: 8 }}>◆</span>{pt}
                </div>
              ))}
            </div>
          ))}
        </div>
      );

    case "contact":
      return (
        <div>
          <div style={{ color: CYAN, marginBottom: 10, fontSize: "0.85rem" }}>
            ── Contact ────────────────────────────────
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {Object.entries(PORTFOLIO.contact).map(([key, val]) => (
              <div key={key} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ color: PURPLE, width: 80, display: "inline-block" }}>{key}</span>
                <span style={{ color: DIM }}>→</span>
                <span style={{ color: CYAN }}>{val}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 14, color: DIM, fontSize: "0.78rem" }}>
            Reach out for collaboration, opportunities, or just to connect.
          </div>
        </div>
      );

    case "ls":
      return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
          {["about", "skills", "projects", "experience", "education", "contact"].map(s => (
            <span key={s} style={{ color: CYAN }}>{s}/</span>
          ))}
        </div>
      );

    // ── Easter Eggs ──────────────────────────────────────────────────────────

    case "sudo rm -rf /":
      return (
        <div>
          <div style={{ color: RED, fontWeight: "bold", marginBottom: 6 }}>████████████████████████████████████████</div>
          <div style={{ color: RED }}>  FATAL: Filesystem destruction initiated...</div>
          <div style={{ color: ORANGE, marginTop: 6 }}>  Deleting /home/kvnlun/projects/ ████████ 100%</div>
          <div style={{ color: ORANGE }}>  Deleting /usr/bin/ ░░░░░░░░░░░░░░░░░░░░ 0%</div>
          <div style={{ color: ORANGE, marginTop: 4 }}>  Deleting /etc/passwd...</div>
          <div style={{ color: YELLOW, marginTop: 10, fontSize: "0.85rem" }}>
            {"┌─────────────────────────────────────────────────────────┐"}
          </div>
          <div style={{ color: YELLOW, fontSize: "0.85rem" }}>
            {"│  Just kidding. Nice try though. This is a sandbox 😄   │"}
          </div>
          <div style={{ color: YELLOW, fontSize: "0.85rem" }}>
            {"└─────────────────────────────────────────────────────────┘"}
          </div>
          <div style={{ color: DIM, fontSize: "0.78rem", marginTop: 6 }}>
            Tip: real devs use <span style={{ color: CYAN }}>git</span> before doing anything destructive.
          </div>
        </div>
      );

    case "hack":
    case "hack the planet": {
      const lines = [
        "Initializing exploit framework...",
        "Scanning open ports: 22, 80, 443, 8080...",
        "Bypassing firewall [████████████████] 100%",
        "Injecting payload into mainframe...",
        "Accessing COBOL legacy system... nice, I know this one",
        "Uploading 10,000 lines of spaghetti COBOL...",
        "Routing through 7 proxies...",
        "LEET MODE ACTIVATED",
        "just kidding. go touch grass 🌿",
      ];
      return (
        <div>
          {lines.map((l, i) => (
            <div key={i} style={{
              color: i === lines.length - 1 ? YELLOW : i % 2 === 0 ? GREEN : CYAN,
              fontStyle: i === lines.length - 1 ? "italic" : "normal",
              lineHeight: 1.8,
            }}>
              {i < lines.length - 1 && <span style={{ color: DIM }}>[{String(i).padStart(2,"0")}] </span>}
              {l}
            </div>
          ))}
        </div>
      );
    }

    case "cobol":
      return (
        <div>
          <div style={{ color: YELLOW, marginBottom: 8 }}>── My First Love (professionally speaking) ──</div>
          <pre style={{ color: GREEN, fontSize: "0.75rem", lineHeight: 1.6, margin: 0 }}>{`       IDENTIFICATION DIVISION.
       PROGRAM-ID. KEVIN-PORTFOLIO.

       DATA DIVISION.
       WORKING-STORAGE SECTION.
       01 WS-SKILLS.
          05 WS-LEGACY    PIC X(6)  VALUE 'COBOL '.
          05 WS-MODERN    PIC X(4)  VALUE 'JAVA'.
          05 WS-FRONTEND  PIC X(5)  VALUE 'REACT'.

       PROCEDURE DIVISION.
           DISPLAY 'HELLO, WORLD. STILL RUNNING AFTER 60 YEARS.'
           DISPLAY 'JAVA IS FINE BUT COBOL NEVER CRASHES.'
           DISPLAY WS-SKILLS
           STOP RUN.`}
          </pre>
          <div style={{ color: DIM, fontSize: "0.78rem", marginTop: 10 }}>
            <span style={{ color: PURPLE }}>fun fact:</span> COBOL processes an estimated{" "}
            <span style={{ color: CYAN }}>$3 trillion</span> in commerce daily. respect the classics. 🗿
          </div>
        </div>
      );

    case "vim":
      return (
        <div>
          <div style={{ background: BG3, border: `1px solid ${BORDER}`, borderRadius: 6, padding: 12 }}>
            <div style={{ color: TEXT, marginBottom: 8 }}>{"~"}<br/>{"~"}<br/>{"~"}<br/>{"~"}</div>
            <div style={{ color: DIM, fontSize: "0.75rem" }}>"portfolio.sh" 420L, 13337C</div>
          </div>
          <div style={{ color: YELLOW, marginTop: 10, fontSize: "0.82rem" }}>You are now in vim. Good luck getting out.</div>
          <div style={{ color: DIM, fontSize: "0.78rem", marginTop: 4 }}>
            hint: <span style={{ color: CYAN }}>:q!</span> to quit · or just close the tab like everyone else
          </div>
        </div>
      );

    case "git blame":
      return (
        <div>
          <div style={{ color: DIM, marginBottom: 6, fontSize: "0.78rem" }}>$ git blame portfolio.sh</div>
          {[
            { hash: "a1f3c9b", time: "2 weeks ago",  line: 'const name = "Kevin Loun";' },
            { hash: "b2e8d7a", time: "3 weeks ago",  line: "// TODO: add more projects" },
            { hash: "c3f1e2d", time: "1 month ago",  line: 'const skills = ["Java", "React", ...];' },
            { hash: "d4a9c8b", time: "1 month ago",  line: "// NOTE: yes all of this was me" },
            { hash: "e5b2f7a", time: "2 months ago", line: "// blame kvnlun for everything" },
            { hash: "f6c3d1e", time: "always",       line: "console.log('it was kevin')" },
          ].map((row, i) => (
            <div key={i} style={{ display: "flex", gap: 12, lineHeight: 1.7, fontSize: "0.78rem" }}>
              <span style={{ color: ORANGE }}>{row.hash}</span>
              <span style={{ color: PURPLE, width: 70 }}>(kvnlun</span>
              <span style={{ color: DIM, width: 110 }}>{row.time})</span>
              <span style={{ color: TEXT }}>{row.line}</span>
            </div>
          ))}
        </div>
      );

    case "cat /dev/random":
    case "fortune": {
      const quotes = [
        { text: "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.", attr: "— Martin Fowler" },
        { text: "First, solve the problem. Then, write the code.", attr: "— John Johnson" },
        { text: "The best error message is the one that never shows up.", attr: "— Thomas Fuchs" },
        { text: "COBOL is like a dead star — still exerting gravitational pull long after everyone expected it to collapse.", attr: "— Anonymous mainframer" },
        { text: "It works on my machine.", attr: "— Every developer, ever" },
        { text: "Legacy code is code without tests. And also code I didn't write.", attr: "— Michael Feathers (paraphrased)" },
        { text: "The most disastrous thing that you can ever learn is your first programming language.", attr: "— Alan Kay" },
      ];
      const pick = quotes[Math.floor(Math.random() * quotes.length)];
      return (
        <div style={{ borderLeft: `3px solid ${PURPLE}`, paddingLeft: 14 }}>
          <div style={{ color: TEXT, fontStyle: "italic", lineHeight: 1.8, marginBottom: 6 }}>"{pick.text}"</div>
          <div style={{ color: PURPLE, fontSize: "0.8rem" }}>{pick.attr}</div>
          <div style={{ color: DIM, fontSize: "0.72rem", marginTop: 8 }}>run again for another quote</div>
        </div>
      );
    }

    case "uname -a":
      return (
        <div style={{ color: TEXT, lineHeight: 1.8 }}>
          <span style={{ color: CYAN }}>Portfolio</span>{" "}
          <span style={{ color: GREEN }}>kvnlun-dev</span>{" "}
          <span style={{ color: YELLOW }}>6.1.0-portfolio</span>{" "}
          <span style={{ color: DIM }}>#1 SMP PREEMPT_DYNAMIC built-with-love</span>{" "}
          <span style={{ color: ORANGE }}>x86_64</span>{" "}
          <span style={{ color: PURPLE }}>Java/React/COBOL</span>{" "}
          <span style={{ color: PINK }}>GNU/Kevin</span>
        </div>
      );

    case "coffee":
    case "brew coffee":
      return (
        <div>
          <pre style={{ color: ORANGE, fontSize: "0.8rem", lineHeight: 1.5, margin: 0 }}>{`
        ) ) )
       ( ( (
      ________)
   .-'---------|
  ( C|/\\/\\/\\/\\/|    
   '-./\\/\\/\\/\\/|
     '_________'
      '-------'
`}</pre>
          <div style={{ color: YELLOW, marginTop: 4 }}>☕  Coffee ready. Productivity += 200%.</div>
          <div style={{ color: DIM, fontSize: "0.78rem", marginTop: 4 }}>
            Current caffeine level: <span style={{ color: ORANGE }}>OPTIMAL</span>
          </div>
        </div>
      );

    case "clear":
      return null;

    case "":
      return null;

    default:
      return (
        <div>
          <span style={{ color: RED }}>bash: </span>
          <span style={{ color: TEXT }}>{cmd}: </span>
          <span style={{ color: DIM }}>command not found. Type </span>
          <span style={{ color: YELLOW }}>'help'</span>
          <span style={{ color: DIM }}> for available commands.</span>
        </div>
      );
  }
}

const SUGGESTIONS = Object.keys(COMMANDS);

export default function Portfolio() {
  const [history, setHistory] = useState([]);
  const [input, setInput] = useState("");
  const [cmdHistory, setCmdHistory] = useState([]);
  const [histIdx, setHistIdx] = useState(-1);
  const [suggestion, setSuggestion] = useState("");
  const [booted, setBooted] = useState(false);
  const [bootLines, setBootLines] = useState([]);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const BOOT_SEQUENCE = [
    { text: "Initializing kernel modules...", color: DIM, delay: 120 },
    { text: "Loading portfolio.conf", color: DIM, delay: 200 },
    { text: `[  OK  ] Loaded user: ${PORTFOLIO.name}`, color: GREEN, delay: 280 },
    { text: `[  OK  ] Mounted /projects (5 entries)`, color: GREEN, delay: 380 },
    { text: `[  OK  ] Loaded skills.db`, color: GREEN, delay: 460 },
    { text: `[  OK  ] Network interfaces up`, color: GREEN, delay: 540 },
    { text: "Starting portfolio session...", color: CYAN, delay: 660 },
  ];

  useEffect(() => {
    let timeouts = [];
    BOOT_SEQUENCE.forEach((line, i) => {
      const t = setTimeout(() => {
        setBootLines(prev => [...prev, line]);
        if (i === BOOT_SEQUENCE.length - 1) {
          setTimeout(() => {
            setBooted(true);
            setHistory([{
              type: "output",
              content: renderOutput("banner"),
              id: Date.now(),
            }]);
          }, 400);
        }
      }, line.delay);
      timeouts.push(t);
    });
    return () => timeouts.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, bootLines]);

  useEffect(() => {
    if (booted) inputRef.current?.focus();
  }, [booted]);

  const handleInput = useCallback((e) => {
    const val = e.target.value;
    setInput(val);
    setHistIdx(-1);
    if (val) {
      const match = SUGGESTIONS.find(s => s.startsWith(val) && s !== val);
      setSuggestion(match ? match.slice(val.length) : "");
    } else {
      setSuggestion("");
    }
  }, []);

  const submit = useCallback(() => {
    const cmd = input.trim();
    setSuggestion("");
    setInput("");

    if (cmd === "clear") {
      setHistory([]);
      setCmdHistory(prev => [cmd, ...prev]);
      setHistIdx(-1);
      return;
    }

    const output = renderOutput(cmd);
    setCmdHistory(prev => cmd ? [cmd, ...prev] : prev);
    setHistIdx(-1);
    setHistory(prev => [
      ...prev,
      { type: "input", cmd, id: Date.now() + Math.random() },
      ...(output !== null ? [{ type: "output", content: output, id: Date.now() + Math.random() + 1 }] : []),
    ]);
  }, [input]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === "Enter") {
      submit();
    } else if (e.key === "Tab") {
      e.preventDefault();
      if (suggestion) setInput(input + suggestion);
      setSuggestion("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const idx = Math.min(histIdx + 1, cmdHistory.length - 1);
      setHistIdx(idx);
      setInput(cmdHistory[idx] || "");
      setSuggestion("");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const idx = Math.max(histIdx - 1, -1);
      setHistIdx(idx);
      setInput(idx === -1 ? "" : cmdHistory[idx] || "");
      setSuggestion("");
    }
  }, [submit, suggestion, input, cmdHistory, histIdx]);

  const containerStyle = {
    background: BG,
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    padding: "24px 16px",
    fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', 'Consolas', monospace",
    boxSizing: "border-box",
  };

  const terminalStyle = {
    width: "100%",
    maxWidth: 820,
    background: BG2,
    border: `1px solid ${BORDER}`,
    borderRadius: 12,
    overflow: "hidden",
    boxShadow: `0 0 0 1px ${BORDER}, 0 24px 80px rgba(0,0,0,0.6), 0 0 60px rgba(0,212,255,0.04)`,
  };

  const titleBarStyle = {
    background: BG3,
    borderBottom: `1px solid ${BORDER}`,
    padding: "10px 16px",
    display: "flex",
    alignItems: "center",
    gap: 8,
  };

  const bodyStyle = {
    padding: "16px 20px",
    minHeight: 500,
    maxHeight: "80vh",
    overflowY: "auto",
    fontSize: "0.83rem",
    lineHeight: 1.7,
  };

  if (!booted) {
    return (
      <div style={containerStyle}>
        <div style={terminalStyle}>
          <div style={titleBarStyle}>
            <span style={{ width: 12, height: 12, borderRadius: "50%", background: RED, display: "inline-block" }} />
            <span style={{ width: 12, height: 12, borderRadius: "50%", background: YELLOW, display: "inline-block" }} />
            <span style={{ width: 12, height: 12, borderRadius: "50%", background: GREEN, display: "inline-block" }} />
            <span style={{ color: DIM, fontSize: "0.75rem", marginLeft: 10 }}>portfolio — bash — 80×24</span>
          </div>
          <div style={{ ...bodyStyle, minHeight: 300 }}>
            {bootLines.map((line, i) => (
              <div key={i} style={{ color: line.color, marginBottom: 2 }}>{line.text}</div>
            ))}
            {bootLines.length > 0 && (
              <span style={{ color: CYAN, animation: "blink 1s step-end infinite" }}>█</span>
            )}
          </div>
        </div>
        <style>{`@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }`}</style>
      </div>
    );
  }

  return (
    <div style={containerStyle} onClick={() => inputRef.current?.focus()}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;600&display=swap');
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: ${BG}; }
        ::-webkit-scrollbar-thumb { background: ${BORDER}; border-radius: 3px; }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(4px)} to{opacity:1;transform:translateY(0)} }
        .term-entry { animation: fadeIn 0.15s ease-out both; }
      `}</style>

      <div style={terminalStyle}>
        {/* Title bar */}
        <div style={titleBarStyle}>
          <span style={{ width: 12, height: 12, borderRadius: "50%", background: RED, display: "inline-block" }} />
          <span style={{ width: 12, height: 12, borderRadius: "50%", background: YELLOW, display: "inline-block" }} />
          <span style={{ width: 12, height: 12, borderRadius: "50%", background: GREEN, display: "inline-block" }} />
          <span style={{ color: DIM, fontSize: "0.75rem", marginLeft: 10 }}>
            <span style={{ color: CYAN }}>kvnlun</span>
            <span style={{ color: BORDER }}>@</span>
            <span style={{ color: PURPLE }}>portfolio</span>
            <span style={{ color: DIM }}>  ~/dev  bash</span>
          </span>
          <div style={{ flex: 1 }} />
          <span style={{ color: DIM, fontSize: "0.7rem" }}>80×24</span>
        </div>

        {/* Tabs */}
        <div style={{
          background: BG,
          borderBottom: `1px solid ${BORDER}`,
          display: "flex",
          padding: "0 20px",
          gap: 2,
        }}>
          {["portfolio.sh", "README.md"].map((tab, i) => (
            <div key={tab} style={{
              padding: "5px 14px",
              fontSize: "0.72rem",
              color: i === 0 ? TEXT : DIM,
              borderBottom: i === 0 ? `2px solid ${CYAN}` : "2px solid transparent",
              cursor: "default",
            }}>{tab}</div>
          ))}
        </div>

        {/* Output body */}
        <div style={bodyStyle}>
          {history.map((entry) => (
            <div key={entry.id} className="term-entry" style={{ marginBottom: entry.type === "input" ? 4 : 14 }}>
              {entry.type === "input" ? (
                <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
                  <span style={{ color: GREEN }}>kvnlun</span>
                  <span style={{ color: DIM }}>@</span>
                  <span style={{ color: PURPLE }}>portfolio</span>
                  <span style={{ color: DIM }}>:</span>
                  <span style={{ color: CYAN }}>~</span>
                  <span style={{ color: DIM }}>$ </span>
                  <span style={{ color: TEXT, marginLeft: 4 }}>{entry.cmd}</span>
                </div>
              ) : (
                <div style={{ paddingLeft: 0, color: TEXT }}>{entry.content}</div>
              )}
            </div>
          ))}

          {/* Active input line */}
          <div style={{ display: "flex", alignItems: "center", marginTop: 4 }} className="term-entry">
            <span style={{ color: GREEN, flexShrink: 0 }}>kvnlun</span>
            <span style={{ color: DIM, flexShrink: 0 }}>@</span>
            <span style={{ color: PURPLE, flexShrink: 0 }}>portfolio</span>
            <span style={{ color: DIM, flexShrink: 0 }}>:</span>
            <span style={{ color: CYAN, flexShrink: 0 }}>~</span>
            <span style={{ color: DIM, flexShrink: 0 }}>$ </span>
            <div style={{ position: "relative", flex: 1, display: "flex", alignItems: "center", marginLeft: 4 }}>
              <span style={{ color: TEXT, whiteSpace: "pre" }}>{input}</span>
              <span style={{ color: DIM, whiteSpace: "pre" }}>{suggestion}</span>
              <span style={{
                color: TEXT,
                animation: "blink 1.1s step-end infinite",
                marginLeft: 0,
                position: "absolute",
                left: `${input.length}ch`,
              }}>█</span>
              <input
                ref={inputRef}
                value={input}
                onChange={handleInput}
                onKeyDown={handleKeyDown}
                style={{
                  position: "absolute",
                  opacity: 0,
                  width: "100%",
                  height: "100%",
                  cursor: "text",
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  fontFamily: "inherit",
                  fontSize: "inherit",
                }}
                autoFocus
                spellCheck={false}
                autoComplete="off"
              />
            </div>
          </div>

          <div ref={bottomRef} />
        </div>

        {/* Status bar */}
        <div style={{
          background: CYAN,
          padding: "3px 16px",
          display: "flex",
          alignItems: "center",
          gap: 16,
          fontSize: "0.7rem",
          color: BG,
          fontWeight: 600,
        }}>
          <span>NORMAL</span>
          <span style={{ opacity: 0.6 }}>|</span>
          <span>portfolio.sh</span>
          <div style={{ flex: 1 }} />
          <span>{cmdHistory.length} cmds</span>
          <span style={{ opacity: 0.6 }}>|</span>
          <span>Tab: autocomplete  ↑↓: history</span>
        </div>
      </div>
    </div>
  );
}
