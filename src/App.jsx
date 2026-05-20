import { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";

// ── Portfolio Data ──────────────────────────────────────────────────────────
const P = {
  name: "Kevin Loun",
  title: "Software Engineer",
  subtitle: "Backend · Financial Systems · Full-Stack",
  location: "Denver, CO",
  github: "https://github.com/KvnLun",
  email: "kvn.loun@gmail.com",
  linkedin: "https://linkedin.com/in/kevin-loun/",
  about: `Java Financial Services Engineer with hands-on experience building and supporting backend systems in Java-based environments. Experienced in developing and maintaining web services and microservices, with a growing focus on Spring Boot, REST APIs, and full-stack development. Background in mainframe COBOL systems, now transitioning toward modern Java and cloud-native architectures.`,

  skills: {
    Languages: ["Java", "COBOL", "JavaScript", "Python", "SQL"],
    Backend:   ["Spring Boot", "REST APIs", "Microservices", "Node.js"],
    Frontend:  ["React", "HTML/CSS", "Tailwind", "Three.js"],
    Data:      ["MongoDB", "PostgreSQL", "Apache Airflow", "Docker"],
    Tools:     ["Git", "Maven", "Railway", "Vercel", "VS Code"],
    Legacy:    ["Mainframe", "JCL", "VSAM", "CICS"],
  },

  projects: [
    {
      name: "GitKev",
      tech: ["Java"],
      desc: "Custom Git implementation supporting init, hash-object, add, commit, log, checkout, status, and .gitignore — built from scratch to understand VCS internals.",
      color: "#00d4ff",
    },
    {
      name: "Banking App",
      tech: ["Java", "Spring Boot", "MongoDB"],
      desc: "Local banking REST API with embedded documents, service layers, and exception handling. Demonstrates SQL-to-NoSQL bridging in a financial context.",
      color: "#bd93f9",
    },
    {
      name: "DashBoard",
      tech: ["React", "Spring Boot", "PostgreSQL"],
      desc: "Full-stack dashboard deployed on Railway + Vercel. Features data visualization and a clean component architecture.",
      color: "#50fa7b",
    },
    {
      name: "Portfolio Site",
      tech: ["React", "Three.js"],
      desc: "Immersive 3D developer portfolio with WebGL particle systems, interactive geometry, and scroll-driven animations.",
      color: "#ff79c6",
    },
    {
      name: "Weather Pipeline",
      tech: ["Python", "Apache Airflow", "Docker"],
      desc: "Data engineering pipeline for ingesting and processing weather data using Airflow DAGs orchestrated in Docker containers.",
      color: "#ffb86c",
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
        "Bridge mainframe COBOL, VSAM, and JCL workflows with modern Java and API-driven architectures",
        "Collaborate on incident response and system reliability for critical banking systems",
      ],
    },
  ],

  education: [
    {
      degree: "B.A. Computer Science & Mathematics",
      school: "Pomona College",
      period: "2020 — 2024",
      highlights: [
        "Systems analysis, database design, and software development",
        "Data structures, algorithms, machine learning, computational statistics",
        "Foundational skills in Java, SQL, and Python",
      ],
    },
  ],
};

// ── Three.js Scene ──────────────────────────────────────────────────────────
function initThreeScene(canvas) {
  const W = window.innerWidth;
  const H = window.innerHeight;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(W, H);
  renderer.setClearColor(0x050510, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050510, 0.018);

  const camera = new THREE.PerspectiveCamera(65, W / H, 0.1, 200);
  camera.position.set(0, 0, 8);

  // ── Galaxy Particles ──────────────────────────────────────────────────
  const COUNT = 9000;
  const gPositions = new Float32Array(COUNT * 3);
  const gColors    = new Float32Array(COUNT * 3);
  const gSizes     = new Float32Array(COUNT);
  const BRANCHES   = 3;
  const SPIN       = 1.2;
  const RANDOMNESS = 0.25;

  const c1 = new THREE.Color("#00d4ff");
  const c2 = new THREE.Color("#bd93f9");

  for (let i = 0; i < COUNT; i++) {
    const r      = Math.random() * 18;
    const branch = (i % BRANCHES) / BRANCHES * Math.PI * 2;
    const spin   = r * SPIN;
    const rx     = (Math.random() ** 3) * RANDOMNESS * r * (Math.random() < 0.5 ? 1 : -1);
    const ry     = (Math.random() ** 3) * RANDOMNESS * r * (Math.random() < 0.5 ? 1 : -1) * 0.4;
    const rz     = (Math.random() ** 3) * RANDOMNESS * r * (Math.random() < 0.5 ? 1 : -1);

    gPositions[i*3]   = Math.cos(branch + spin) * r + rx;
    gPositions[i*3+1] = ry;
    gPositions[i*3+2] = Math.sin(branch + spin) * r + rz;

    const mixColor = c1.clone().lerp(c2, r / 18);
    gColors[i*3]   = mixColor.r;
    gColors[i*3+1] = mixColor.g;
    gColors[i*3+2] = mixColor.b;
    gSizes[i]      = Math.random() * 2 + 0.5;
  }

  const galaxyGeom = new THREE.BufferGeometry();
  galaxyGeom.setAttribute("position", new THREE.BufferAttribute(gPositions, 3));
  galaxyGeom.setAttribute("color",    new THREE.BufferAttribute(gColors, 3));
  galaxyGeom.setAttribute("size",     new THREE.BufferAttribute(gSizes, 1));

  const galaxyMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPixelRatio: { value: renderer.getPixelRatio() } },
    vertexShader: `
      attribute float size;
      attribute vec3 color;
      varying vec3 vColor;
      uniform float uTime;
      uniform float uPixelRatio;
      void main() {
        vColor = color;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = size * uPixelRatio * (80.0 / -mvPos.z);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      void main() {
        float d = distance(gl_PointCoord, vec2(0.5));
        if (d > 0.5) discard;
        float alpha = 1.0 - smoothstep(0.2, 0.5, d);
        gl_FragColor = vec4(vColor, alpha * 0.85);
      }
    `,
    transparent: true,
    vertexColors: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const galaxy = new THREE.Points(galaxyGeom, galaxyMat);
  galaxy.rotation.x = 0.3;
  scene.add(galaxy);

  // ── Background Stars ──────────────────────────────────────────────────
  const starCount = 3000;
  const starPos   = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount * 3; i++) starPos[i] = (Math.random() - 0.5) * 150;
  const starGeom = new THREE.BufferGeometry();
  starGeom.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  const starMat  = new THREE.PointsMaterial({ size: 0.05, color: 0xffffff, transparent: true, opacity: 0.6 });
  scene.add(new THREE.Points(starGeom, starMat));

  // ── Floating Geometry ─────────────────────────────────────────────────
  const makeWireframeMesh = (geom, color) => {
    const mat  = new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.4 });
    const mesh = new THREE.Mesh(geom, mat);
    return mesh;
  };
  const makeSolidMesh = (geom, color, emissive) => {
    const mat  = new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 0.4, metalness: 0.8, roughness: 0.15 });
    const mesh = new THREE.Mesh(geom, mat);
    return mesh;
  };

  // Torus knot — hero focus
  const torusKnot = makeSolidMesh(
    new THREE.TorusKnotGeometry(0.9, 0.28, 120, 20),
    0x00d4ff, 0x003850
  );
  torusKnot.position.set(3.2, 0.2, 1.5);
  scene.add(torusKnot);

  // Wireframe icosahedron
  const ico = makeWireframeMesh(new THREE.IcosahedronGeometry(1.1, 1), 0xbd93f9);
  ico.position.set(-3.0, 0.8, 0.5);
  scene.add(ico);

  // Solid octahedron
  const octa = makeSolidMesh(
    new THREE.OctahedronGeometry(0.7),
    0xff79c6, 0x330022
  );
  octa.position.set(2.0, -2.0, -1.0);
  scene.add(octa);

  // Wireframe dodecahedron
  const dodeca = makeWireframeMesh(new THREE.DodecahedronGeometry(0.8), 0x50fa7b);
  dodeca.position.set(-2.2, -1.8, 0.5);
  scene.add(dodeca);

  // Small floating spheres
  const floaters = [];
  const floaterData = [
    { pos: [1.5, 2.5, -0.5], r: 0.15, color: 0x00d4ff },
    { pos: [-1.5, 1.5, 0.5], r: 0.12, color: 0xbd93f9 },
    { pos: [0.5, -2.0, 0.8], r: 0.1,  color: 0xff79c6 },
    { pos: [-0.8, -1.0, 1.5], r: 0.08, color: 0x50fa7b },
    { pos: [3.0, -0.5, -1.0], r: 0.18, color: 0xffb86c },
  ];
  for (const d of floaterData) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(d.r, 8, 8),
      new THREE.MeshStandardMaterial({ color: d.color, emissive: d.color, emissiveIntensity: 0.7, metalness: 1, roughness: 0 })
    );
    m.position.set(...d.pos);
    scene.add(m);
    floaters.push(m);
  }

  // ── Lights ────────────────────────────────────────────────────────────
  scene.add(new THREE.AmbientLight(0x112244, 3));
  const pL1 = new THREE.PointLight(0x00d4ff, 15, 30);
  pL1.position.set(3, 3, 5);
  scene.add(pL1);
  const pL2 = new THREE.PointLight(0xbd93f9, 10, 30);
  pL2.position.set(-3, -2, 4);
  scene.add(pL2);
  const pL3 = new THREE.PointLight(0xff79c6, 8, 20);
  pL3.position.set(0, -3, 2);
  scene.add(pL3);

  // ── Mouse / Scroll State ──────────────────────────────────────────────
  let mouse  = { x: 0, y: 0 };
  let target = { x: 0, y: 0 };
  let scrollY = window.scrollY;

  const onMouse = (e) => {
    target.x = (e.clientX / window.innerWidth  - 0.5) * 2;
    target.y = (e.clientY / window.innerHeight - 0.5) * -2;
  };
  const onScroll = () => { scrollY = window.scrollY; };
  window.addEventListener("mousemove", onMouse);
  window.addEventListener("scroll",    onScroll);

  // ── Animation Loop ────────────────────────────────────────────────────
  const clock = new THREE.Clock();
  let raf;

  const animate = () => {
    raf = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    galaxyMat.uniforms.uTime.value = t;

    // Smooth mouse lerp
    mouse.x += (target.x - mouse.x) * 0.04;
    mouse.y += (target.y - mouse.y) * 0.04;

    // Galaxy slow rotation
    galaxy.rotation.y = t * 0.03;

    // Floating geometry rotation
    torusKnot.rotation.x = t * 0.28;
    torusKnot.rotation.y = t * 0.18;
    ico.rotation.x       = t * 0.15;
    ico.rotation.z       = t * 0.22;
    octa.rotation.x      = t * 0.25;
    octa.rotation.y      = t * 0.35;
    dodeca.rotation.y    = t * 0.18;
    dodeca.rotation.z    = t * 0.12;

    // Float up/down
    torusKnot.position.y = 0.2  + Math.sin(t * 0.6)         * 0.35;
    ico.position.y       = 0.8  + Math.sin(t * 0.5 + 1.2)   * 0.3;
    octa.position.y      = -2.0 + Math.sin(t * 0.7 + 2.5)   * 0.25;
    dodeca.position.y    = -1.8 + Math.sin(t * 0.45 + 0.8)  * 0.28;

    // Floaters pulse
    for (let i = 0; i < floaters.length; i++) {
      floaters[i].position.y += Math.sin(t * 0.8 + i * 1.3) * 0.003;
      const s = 1 + Math.sin(t * 1.5 + i) * 0.1;
      floaters[i].scale.setScalar(s);
    }

    // Light animation
    pL1.position.x = Math.sin(t * 0.5) * 4 + 2;
    pL1.position.y = Math.cos(t * 0.4) * 3 + 2;
    pL2.position.x = Math.cos(t * 0.6) * 4 - 2;
    pL2.position.y = Math.sin(t * 0.35) * 3 - 1;

    // Camera parallax from mouse
    const scrollPct = scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight);
    const camTargetX = mouse.x * 0.6;
    const camTargetY = mouse.y * 0.4 + scrollPct * -1.5;
    const camTargetZ = 8 - scrollPct * 3;

    camera.position.x += (camTargetX - camera.position.x) * 0.05;
    camera.position.y += (camTargetY - camera.position.y) * 0.05;
    camera.position.z += (camTargetZ - camera.position.z) * 0.05;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  };

  animate();

  // ── Resize ────────────────────────────────────────────────────────────
  const onResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    galaxyMat.uniforms.uPixelRatio.value = renderer.getPixelRatio();
  };
  window.addEventListener("resize", onResize);

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("mousemove", onMouse);
    window.removeEventListener("scroll",    onScroll);
    window.removeEventListener("resize",    onResize);
    renderer.dispose();
  };
}

// ── Hooks ────────────────────────────────────────────────────────────────────
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal, .reveal-left, .reveal-right");
    const obs = new IntersectionObserver(
      (entries) => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("visible"); }),
      { threshold: 0.12 }
    );
    els.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  });
}

// ── Sub-components ────────────────────────────────────────────────────────────

function Nav({ active }) {
  const links = ["about", "skills", "projects", "experience", "contact"];
  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "18px 40px",
      background: "rgba(5,5,16,0.6)",
      backdropFilter: "blur(20px)",
      borderBottom: "1px solid rgba(255,255,255,0.05)",
    }}>
      <a href="#hero" style={{ textDecoration: "none" }}>
        <span style={{
          fontSize: "1.1rem", fontWeight: 700, letterSpacing: "0.1em",
          background: "linear-gradient(135deg, #00d4ff, #bd93f9)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
        }}>KL</span>
      </a>
      <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
        {links.map(s => (
          <a key={s} href={`#${s}`} style={{
            textDecoration: "none", fontSize: "0.82rem", letterSpacing: "0.1em",
            textTransform: "uppercase", fontWeight: 500,
            color: active === s ? "#00d4ff" : "rgba(255,255,255,0.45)",
            transition: "color 0.3s",
          }}>{s}</a>
        ))}
      </div>
    </nav>
  );
}

function GlassCard({ children, style = {}, className = "" }) {
  return (
    <div className={className} style={{
      background: "rgba(255,255,255,0.03)",
      border: "1px solid rgba(255,255,255,0.07)",
      borderRadius: 16,
      backdropFilter: "blur(10px)",
      padding: "28px 32px",
      ...style,
    }}>
      {children}
    </div>
  );
}

function SectionLabel({ children }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 16, marginBottom: 56,
    }}>
      <div style={{ height: 1, flex: 1, background: "rgba(255,255,255,0.08)" }} />
      <span style={{
        fontSize: "0.72rem", letterSpacing: "0.25em", textTransform: "uppercase",
        color: "#00d4ff", fontWeight: 600,
      }}>{children}</span>
      <div style={{ height: 1, flex: 1, background: "rgba(255,255,255,0.08)" }} />
    </div>
  );
}

function Tag({ children, color = "#00d4ff" }) {
  return (
    <span style={{
      display: "inline-block",
      padding: "3px 10px",
      background: color + "15",
      border: `1px solid ${color}30`,
      borderRadius: 6,
      fontSize: "0.72rem",
      color,
      fontWeight: 500,
      marginRight: 6,
      marginBottom: 6,
      letterSpacing: "0.05em",
    }}>{children}</span>
  );
}

// ── Sections ──────────────────────────────────────────────────────────────────

function HeroSection() {
  const [typed, setTyped] = useState("");
  const full = P.title;

  useEffect(() => {
    let i = 0;
    const iv = setInterval(() => {
      setTyped(full.slice(0, i + 1));
      i++;
      if (i >= full.length) clearInterval(iv);
    }, 80);
    return () => clearInterval(iv);
  }, []);

  return (
    <section id="hero" style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "flex-start",
      padding: "0 10vw",
      position: "relative",
    }}>
      <div style={{ animation: "fadeUp 1s ease 0.2s both" }}>
        <div style={{
          fontSize: "0.8rem", letterSpacing: "0.3em", textTransform: "uppercase",
          color: "#00d4ff", marginBottom: 20, fontWeight: 500,
        }}>
          <span style={{ marginRight: 10, opacity: 0.5 }}>▸</span>
          {P.location}
        </div>

        <h1 style={{
          fontSize: "clamp(3rem, 9vw, 7rem)",
          fontWeight: 800,
          lineHeight: 1.0,
          letterSpacing: "-0.03em",
          margin: 0,
          background: "linear-gradient(135deg, #ffffff 0%, #94a3b8 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}>
          {P.name}
        </h1>

        <div style={{
          fontSize: "clamp(1.1rem, 3vw, 1.8rem)",
          color: "#00d4ff",
          fontWeight: 400,
          marginTop: 16,
          minHeight: "2.2rem",
          fontFamily: "'JetBrains Mono', monospace",
        }}>
          {typed}
          <span style={{ animation: "blink 1s step-end infinite", marginLeft: 2 }}>_</span>
        </div>

        <p style={{
          fontSize: "1rem",
          color: "rgba(255,255,255,0.4)",
          marginTop: 12,
          letterSpacing: "0.15em",
          textTransform: "uppercase",
          fontWeight: 400,
        }}>
          {P.subtitle}
        </p>

        <div style={{ display: "flex", gap: 16, marginTop: 48 }}>
          <a href="#projects" style={{
            padding: "14px 36px",
            background: "linear-gradient(135deg, #00d4ff, #0080ff)",
            borderRadius: 8,
            color: "#050510",
            textDecoration: "none",
            fontWeight: 700,
            fontSize: "0.88rem",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            transition: "opacity 0.2s, transform 0.2s",
          }}
          onMouseEnter={e => { e.currentTarget.style.opacity = "0.85"; e.currentTarget.style.transform = "translateY(-2px)"; }}
          onMouseLeave={e => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = ""; }}>
            View Work
          </a>
          <a href="#contact" style={{
            padding: "14px 36px",
            background: "transparent",
            border: "1px solid rgba(255,255,255,0.15)",
            borderRadius: 8,
            color: "rgba(255,255,255,0.7)",
            textDecoration: "none",
            fontWeight: 500,
            fontSize: "0.88rem",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            transition: "border-color 0.2s, color 0.2s, transform 0.2s",
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "#00d4ff"; e.currentTarget.style.color = "#00d4ff"; e.currentTarget.style.transform = "translateY(-2px)"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)"; e.currentTarget.style.color = "rgba(255,255,255,0.7)"; e.currentTarget.style.transform = ""; }}>
            Contact
          </a>
        </div>

        {/* Scroll indicator */}
        <div style={{
          position: "absolute", bottom: 40, left: "50%", transform: "translateX(-50%)",
          display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
          color: "rgba(255,255,255,0.25)", fontSize: "0.7rem", letterSpacing: "0.15em",
          textTransform: "uppercase",
        }}>
          <span>Scroll</span>
          <div style={{
            width: 1, height: 50,
            background: "linear-gradient(to bottom, rgba(0,212,255,0.5), transparent)",
            animation: "float 2s ease-in-out infinite",
          }} />
        </div>
      </div>
    </section>
  );
}

function AboutSection() {
  return (
    <section id="about" style={{ padding: "120px 10vw", minHeight: "60vh" }}>
      <SectionLabel>About</SectionLabel>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 48, alignItems: "center" }}>
        <div className="reveal-left">
          <h2 style={{
            fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 700,
            lineHeight: 1.15, color: "#fff", marginBottom: 24, letterSpacing: "-0.02em",
          }}>
            Building systems that{" "}
            <span style={{
              background: "linear-gradient(135deg, #00d4ff, #bd93f9)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>matter</span>
          </h2>
          <p style={{
            fontSize: "1.05rem", color: "rgba(255,255,255,0.5)",
            lineHeight: 1.8, fontWeight: 400,
          }}>
            {P.about}
          </p>
        </div>

        <div className="reveal-right" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {[
            { label: "Java / Spring Boot", value: 85, color: "#00d4ff" },
            { label: "REST APIs / Microservices", value: 80, color: "#bd93f9" },
            { label: "React / Full-Stack", value: 72, color: "#ff79c6" },
            { label: "COBOL / Mainframe", value: 70, color: "#50fa7b" },
            { label: "Cloud / DevOps", value: 60, color: "#ffb86c" },
          ].map(({ label, value, color }) => (
            <div key={label}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: "0.82rem", color: "rgba(255,255,255,0.6)", fontWeight: 500 }}>{label}</span>
                <span style={{ fontSize: "0.75rem", color, fontWeight: 600 }}>{value}%</span>
              </div>
              <div style={{ height: 3, background: "rgba(255,255,255,0.06)", borderRadius: 2, overflow: "hidden" }}>
                <div style={{
                  height: "100%", width: `${value}%`,
                  background: `linear-gradient(90deg, ${color}, ${color}88)`,
                  borderRadius: 2,
                  transition: "width 1.2s ease",
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SkillsSection() {
  const tagColors = ["#00d4ff","#bd93f9","#ff79c6","#50fa7b","#ffb86c","#f1fa8c"];
  return (
    <section id="skills" style={{ padding: "120px 10vw" }}>
      <SectionLabel>Skills</SectionLabel>
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
        gap: 20,
      }}>
        {Object.entries(P.skills).map(([cat, items], ci) => (
          <GlassCard key={cat} className="reveal" style={{ transitionDelay: `${ci * 0.08}s` }}>
            <div style={{
              fontSize: "0.7rem", letterSpacing: "0.2em", textTransform: "uppercase",
              color: tagColors[ci % tagColors.length], fontWeight: 700, marginBottom: 16,
            }}>
              {cat}
            </div>
            <div>
              {items.map(sk => (
                <Tag key={sk} color={tagColors[ci % tagColors.length]}>{sk}</Tag>
              ))}
            </div>
          </GlassCard>
        ))}
      </div>
    </section>
  );
}

function ProjectsSection() {
  return (
    <section id="projects" style={{ padding: "120px 10vw" }}>
      <SectionLabel>Projects</SectionLabel>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 24 }}>
        {P.projects.map((proj, i) => (
          <GlassCard key={proj.name} className="reveal" style={{
            transitionDelay: `${i * 0.1}s`,
            borderTop: `2px solid ${proj.color}`,
            position: "relative",
            overflow: "hidden",
            cursor: "default",
          }}>
            {/* Glow accent */}
            <div style={{
              position: "absolute", top: 0, left: 0, right: 0, height: 60,
              background: `radial-gradient(ellipse at top, ${proj.color}18, transparent)`,
              pointerEvents: "none",
            }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
              <h3 style={{
                fontSize: "1.15rem", fontWeight: 700, color: "#fff",
                letterSpacing: "-0.01em",
              }}>{proj.name}</h3>
              <div style={{
                width: 8, height: 8, borderRadius: "50%",
                background: proj.color,
                boxShadow: `0 0 8px ${proj.color}`,
                marginTop: 6,
                flexShrink: 0,
              }} />
            </div>
            <div style={{ marginBottom: 14 }}>
              {proj.tech.map(t => <Tag key={t} color={proj.color}>{t}</Tag>)}
            </div>
            <p style={{
              fontSize: "0.87rem", color: "rgba(255,255,255,0.45)",
              lineHeight: 1.75, fontWeight: 400,
            }}>{proj.desc}</p>
          </GlassCard>
        ))}
      </div>
    </section>
  );
}

function ExperienceSection() {
  return (
    <section id="experience" style={{ padding: "120px 10vw" }}>
      <SectionLabel>Experience</SectionLabel>
      <div style={{ maxWidth: 720 }}>
        {P.experience.map((exp, i) => (
          <div key={i} className="reveal" style={{ position: "relative", paddingLeft: 32 }}>
            {/* Timeline line */}
            <div style={{
              position: "absolute", left: 0, top: 8, bottom: 0,
              width: 1, background: "rgba(0,212,255,0.2)",
            }} />
            <div style={{
              position: "absolute", left: -4, top: 6,
              width: 9, height: 9, borderRadius: "50%",
              background: "#00d4ff",
              boxShadow: "0 0 12px #00d4ff",
            }} />

            <div style={{ marginBottom: 8 }}>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 700, color: "#fff", marginBottom: 4 }}>
                {exp.role}
              </h3>
              <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 20 }}>
                <span style={{ color: "#00d4ff", fontWeight: 600, fontSize: "0.9rem" }}>{exp.company}</span>
                <span style={{ color: "rgba(255,255,255,0.25)", fontSize: "0.8rem" }}>·</span>
                <span style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.82rem" }}>{exp.period}</span>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 40 }}>
              {exp.points.map((pt, j) => (
                <div key={j} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <span style={{ color: "#00d4ff", flexShrink: 0, marginTop: 2, fontSize: "0.75rem" }}>▸</span>
                  <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.9rem", lineHeight: 1.7 }}>{pt}</span>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Education inline */}
        {P.education.map((edu, i) => (
          <div key={i} className="reveal" style={{ position: "relative", paddingLeft: 32, marginTop: 24 }}>
            <div style={{
              position: "absolute", left: 0, top: 8, bottom: 0,
              width: 1, background: "rgba(189,147,249,0.2)",
            }} />
            <div style={{
              position: "absolute", left: -4, top: 6,
              width: 9, height: 9, borderRadius: "50%",
              background: "#bd93f9",
              boxShadow: "0 0 12px #bd93f9",
            }} />
            <div style={{ marginBottom: 8 }}>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "#fff", marginBottom: 4 }}>
                {edu.degree}
              </h3>
              <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
                <span style={{ color: "#bd93f9", fontWeight: 600, fontSize: "0.9rem" }}>{edu.school}</span>
                <span style={{ color: "rgba(255,255,255,0.25)", fontSize: "0.8rem" }}>·</span>
                <span style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.82rem" }}>{edu.period}</span>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {edu.highlights.map((h, j) => (
                <div key={j} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <span style={{ color: "#bd93f9", flexShrink: 0, marginTop: 2, fontSize: "0.75rem" }}>▸</span>
                  <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.9rem", lineHeight: 1.7 }}>{h}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ContactSection() {
  const links = [
    { label: "GitHub",   value: "KvnLun",            href: P.github,   color: "#00d4ff" },
    { label: "Email",    value: "kvn.loun@gmail.com", href: `mailto:${P.email}`, color: "#bd93f9" },
    { label: "LinkedIn", value: "kevin-loun",         href: P.linkedin, color: "#ff79c6" },
  ];

  return (
    <section id="contact" style={{ padding: "120px 10vw 160px" }}>
      <SectionLabel>Contact</SectionLabel>
      <div style={{ textAlign: "center", maxWidth: 560, margin: "0 auto" }}>
        <h2 className="reveal" style={{
          fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 700,
          lineHeight: 1.15, color: "#fff", letterSpacing: "-0.03em", marginBottom: 16,
        }}>
          Let's build something{" "}
          <span style={{
            background: "linear-gradient(135deg, #00d4ff, #bd93f9)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>great</span>
        </h2>
        <p className="reveal" style={{
          color: "rgba(255,255,255,0.35)", fontSize: "1rem",
          lineHeight: 1.7, marginBottom: 48,
        }}>
          Open to opportunities, collaborations, or just a good conversation about Java and distributed systems.
        </p>

        <div className="reveal" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {links.map(({ label, value, href, color }) => (
            <a key={label} href={href} target="_blank" rel="noreferrer" style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "18px 28px",
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: 12,
              textDecoration: "none",
              color: "inherit",
              transition: "border-color 0.2s, background 0.2s, transform 0.2s",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = color + "50";
              e.currentTarget.style.background = color + "08";
              e.currentTarget.style.transform = "translateY(-2px)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)";
              e.currentTarget.style.background = "rgba(255,255,255,0.03)";
              e.currentTarget.style.transform = "";
            }}>
              <span style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.3)", letterSpacing: "0.15em", textTransform: "uppercase" }}>
                {label}
              </span>
              <span style={{ fontSize: "0.9rem", color, fontWeight: 500 }}>{value}</span>
              <span style={{ color: "rgba(255,255,255,0.2)", fontSize: "0.8rem" }}>→</span>
            </a>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div style={{
        marginTop: 100, paddingTop: 32,
        borderTop: "1px solid rgba(255,255,255,0.05)",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        color: "rgba(255,255,255,0.2)", fontSize: "0.78rem",
      }}>
        <span>© 2025 Kevin Loun</span>
        <span>Built with React + Three.js</span>
      </div>
    </section>
  );
}

// ── Nav active section tracker ────────────────────────────────────────────────
function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
        }
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [ids]);
  return active;
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const canvasRef = useRef(null);
  const active    = useActiveSection(["hero", "about", "skills", "projects", "experience", "contact"]);

  useEffect(() => {
    if (!canvasRef.current) return;
    const cleanup = initThreeScene(canvasRef.current);
    return cleanup;
  }, []);

  useReveal();

  return (
    <div style={{ background: "#050510", minHeight: "100vh", position: "relative" }}>
      {/* Three.js canvas — fixed behind everything */}
      <canvas
        ref={canvasRef}
        style={{
          position: "fixed",
          top: 0, left: 0,
          width: "100vw", height: "100vh",
          zIndex: 0,
          display: "block",
        }}
      />

      {/* Radial gradient overlay to ease content readability */}
      <div style={{
        position: "fixed",
        top: 0, left: 0, right: 0, bottom: 0,
        background: "radial-gradient(ellipse at center, rgba(5,5,16,0) 0%, rgba(5,5,16,0.5) 100%)",
        zIndex: 1,
        pointerEvents: "none",
      }} />

      {/* All HTML content sits above canvas */}
      <div style={{ position: "relative", zIndex: 2 }}>
        <Nav active={active} />
        <HeroSection />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <ExperienceSection />
        <ContactSection />
      </div>
    </div>
  );
}
