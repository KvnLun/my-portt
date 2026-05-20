import { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// ── Portfolio Content ─────────────────────────────────────────────────────────
const P = {
  name: "Kevin Loun",
  first: "Kevin",
  location: "Denver, CO · USA",
  role: "Software Engineer",
  about:
    "Java Financial Services Engineer building backend systems that power modern banking. Specializing in Spring Boot microservices, REST APIs, and full-stack development with a background in mainframe COBOL systems.",
  services: [
    "Java & Spring Boot",
    "REST APIs & Microservices",
    "React & Full-Stack",
    "PostgreSQL & MongoDB",
    "COBOL & Legacy Systems",
  ],
  projects: [
    {
      name: "GitKev",
      tech: ["Java"],
      desc: "Custom Git implementation supporting init, hash-object, add, commit, log, checkout, and .gitignore — built from scratch to understand VCS internals.",
      accent: "#34bfff",
    },
    {
      name: "Banking App",
      tech: ["Java", "Spring Boot", "MongoDB"],
      desc: "Local banking REST API with embedded documents, service layers, and exception handling. SQL-to-NoSQL bridging in a financial context.",
      accent: "#ff8400",
    },
    {
      name: "DashBoard",
      tech: ["React", "Spring Boot", "PostgreSQL"],
      desc: "Full-stack dashboard deployed on Railway + Vercel with data visualization and a clean component architecture.",
      accent: "#234ba2",
    },
    {
      name: "Portfolio Site",
      tech: ["React", "Three.js"],
      desc: "Immersive 3D portfolio with real GLB models, matcap shaders, grid floor GLSL, and scroll-driven animations — inspired by david-hckh.com.",
      accent: "#34bfff",
    },
    {
      name: "Weather Pipeline",
      tech: ["Python", "Airflow", "Docker"],
      desc: "Data engineering pipeline for ingesting weather data using Airflow DAGs orchestrated in Docker containers.",
      accent: "#ff8400",
    },
  ],
  contact: {
    email: "kvn.loun@gmail.com",
    github: "github.com/KvnLun",
    linkedin: "linkedin.com/in/kevin-loun/",
  },
};

// ── GLSL: Grid Floor ──────────────────────────────────────────────────────────
const GRID_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  uniform float uTime;
  uniform float uProgress;

  #define CURVE     0.04
  #define CURVE_MIN 0.04

  void main() {
    vUv = uv;
    vec3 pos = position;
    float uvXCenter       = 0.5;
    float distToUXCenter  = abs(uv.x - uvXCenter);
    float xWeight         = distToUXCenter * 2.0;
    float dist            = sqrt(pos.x * pos.x * xWeight + pos.z * pos.z);
    float curve           = pow(dist, 2.0);
    vec2  bottomCenter    = vec2(0.5, 0.0);
    float dToBottom       = distance(uv, bottomCenter);
    curve *= dToBottom;
    pos.y += (curve * CURVE_MIN) + (curve * CURVE * uProgress);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    vNormal = normal;
  }
`;

const GRID_FRAG = /* glsl */ `
  #define CELLS      18.0
  #define LINE_WIDTH  0.01

  varying vec2 vUv;
  uniform float uTime;
  uniform float uProgress;
  uniform vec3  uColor;
  uniform vec3  uLineColor;
  uniform float uOpacity;

  void main() {
    vec2 coord = vUv * CELLS;
    coord.y   += uTime * 0.35;
    vec2  grid  = fract(coord);
    float lineX = step(1.0 - LINE_WIDTH, grid.x) + step(grid.x, LINE_WIDTH);
    float lineY = step(1.0 - LINE_WIDTH, grid.y) + step(grid.y, LINE_WIDTH);
    float dots  = lineX * lineY;
    float lines = max(lineX, lineY) * 0.1;
    float pat   = clamp(dots + lines, 0.0, 1.0);
    float efr   = mix(0.25, 0.5, uProgress);
    float dist  = distance(vUv, vec2(0.5, 0.5));
    float alpha = 1.0 - smoothstep(efr, efr + 0.15, dist);
    float cshad = smoothstep(0.4, 0.0, dist);
    vec3  sCol  = vec3(0.0, 0.0, 0.075);
    vec3  col   = mix(uColor, uLineColor, pat);
    col         = mix(col, sCol, cshad * 0.5);
    gl_FragColor = vec4(col, uOpacity * alpha);
  }
`;

// ── Three.js Scene ────────────────────────────────────────────────────────────
function initScene(canvas, onLoad) {
  const W = window.innerWidth;
  const H = window.innerHeight;

  // Renderer — beige clear colour matches the page
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(W, H);
  renderer.setClearColor(0xf5efe6, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping      = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  // 38° FOV matching original
  const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 100);
  camera.position.set(0, 2.8, 8.5);

  // Parallax group wraps camera
  const parallaxGroup = new THREE.Group();
  parallaxGroup.add(camera);
  scene.add(parallaxGroup);

  // ── Textures ────────────────────────────────────────────────────────────
  const txLoad = new THREE.TextureLoader();
  const load   = (p) => { const t = txLoad.load(p); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const loadFlip = (p) => { const t = txLoad.load(p); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; return t; };

  const roomTex     = loadFlip("/textures/room.webp");
  const desktopsTex = loadFlip("/textures/desktops.webp");
  const matBlack    = load("/textures/matcap-black.webp");
  const matGray     = load("/textures/matcap-gray.webp");
  const matSkin     = load("/textures/matcap-skin.webp");
  const matWhite    = load("/textures/matcap-white.webp");

  // Matcap materials (matched by mesh name, same as original)
  const mcMats = {
    black: new THREE.MeshMatcapMaterial({ matcap: matBlack }),
    gray:  new THREE.MeshMatcapMaterial({ matcap: matGray  }),
    skin:  new THREE.MeshMatcapMaterial({ matcap: matSkin  }),
    white: new THREE.MeshMatcapMaterial({ matcap: matWhite }),
  };

  // Room baked-texture material  (MeshBasicMaterial + flipY:false, matching original)
  const roomMat     = new THREE.MeshBasicMaterial({ map: roomTex });
  const desktopsMat = new THREE.MeshBasicMaterial({ map: desktopsTex });

  // ── Scene groups ─────────────────────────────────────────────────────────
  const roomGroup   = new THREE.Group();
  const avatarGroup = new THREE.Group();
  const labGroup    = new THREE.Group();
  scene.add(roomGroup, avatarGroup, labGroup);

  let roomScene   = null;
  let avatarScene = null;
  let chairMesh   = null;
  let loaded = 0;
  const total = 3;

  const checkLoaded = () => { if (++loaded >= total) onLoad?.(); };

  // ── GLTF Loader ──────────────────────────────────────────────────────────
  const gltf = new GLTFLoader();

  // Room: apply baked texture (MeshBasicMaterial, flipY:false)
  gltf.load("/models/room.glb", (g) => {
    roomScene = g.scene;
    roomScene.traverse((child) => {
      if (!child.isMesh) return;
      const n = child.name.toLowerCase();
      child.frustumCulled = false;
      if (n.includes("desktop") || n.includes("screen")) {
        child.material = desktopsMat;
      } else {
        child.material = roomMat;
      }
      if (n === "chair" || n.includes("chair")) chairMesh = child;
    });
    roomGroup.add(roomScene);
    checkLoaded();
  }, undefined, () => checkLoaded());

  // Avatar: apply matcap materials by mesh name (identical logic to original)
  gltf.load("/models/avatar.glb", (g) => {
    avatarScene = g.scene;
    avatarScene.traverse((child) => {
      if (!child.isMesh) return;
      const n = child.name.toLowerCase();
      child.frustumCulled = false;
      child.renderOrder   = n.includes("face") ? 25 : 24;
      if      (n.includes("black")) child.material = mcMats.black;
      else if (n.includes("skin"))  child.material = mcMats.skin;
      else if (n.includes("white")) child.material = mcMats.white;
      else                          child.material = mcMats.gray;
    });
    avatarGroup.add(avatarScene);
    checkLoaded();
  }, undefined, () => checkLoaded());

  // Lab: basic mesh, no baked texture — add simple emissive material
  gltf.load("/models/lab.glb", (g) => {
    g.scene.traverse((child) => {
      if (!child.isMesh) return;
      child.frustumCulled = false;
      child.material = new THREE.MeshStandardMaterial({
        color: 0x0086bb, emissive: 0x003355, emissiveIntensity: 0.8,
        metalness: 0.7, roughness: 0.2,
      });
    });
    labGroup.add(g.scene);
    checkLoaded();
  }, undefined, () => checkLoaded());

  // ── Grid Floor ───────────────────────────────────────────────────────────
  const gridGeom = new THREE.PlaneGeometry(18, 18, 40, 40);
  gridGeom.rotateX(-Math.PI / 2);
  const gridMat = new THREE.ShaderMaterial({
    vertexShader:   GRID_VERT,
    fragmentShader: GRID_FRAG,
    transparent:    true,
    depthWrite:     false,
    uniforms: {
      uTime:     { value: 0 },
      uProgress: { value: 0 },
      uColor:    { value: new THREE.Color(0xf0e8da) }, // warm beige (matches bg)
      uLineColor: { value: new THREE.Color(0x1a4070) }, // dark navy lines
      uOpacity:  { value: 0.0 },
    },
  });
  const gridMesh = new THREE.Mesh(gridGeom, gridMat);
  gridMesh.position.y = -0.05;
  scene.add(gridMesh);

  // Lab electric particle strip (recreates lab-particles effect)
  const labParticleCount = 800;
  const labPPos = new Float32Array(labParticleCount * 3);
  for (let i = 0; i < labParticleCount; i++) {
    labPPos[i*3]   = (Math.random() - 0.5) * 4;
    labPPos[i*3+1] = (Math.random() - 0.5) * 3 + 1.5;
    labPPos[i*3+2] = (Math.random() - 0.5) * 4;
  }
  const labPGeom = new THREE.BufferGeometry();
  labPGeom.setAttribute("position", new THREE.BufferAttribute(labPPos, 3));
  const labParticles = new THREE.Points(labPGeom, new THREE.PointsMaterial({
    size: 0.025, color: 0x34bfff, transparent: true, opacity: 0.0,
    sizeAttenuation: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  scene.add(labParticles);

  // ── Lights (for non-baked elements) ─────────────────────────────────────
  scene.add(new THREE.AmbientLight(0xfff5e8, 3));
  const ptCyan = new THREE.PointLight(0x34bfff, 0, 20);
  ptCyan.position.set(2, 3, 3);
  scene.add(ptCyan);

  // ── Camera waypoints (hero / about / contact) ─────────────────────────
  const WP = [
    { p: new THREE.Vector3(0, 2.8, 8.5),  t: new THREE.Vector3(0, 0.8, 0) },
    { p: new THREE.Vector3(0, 2.4, 7.5),  t: new THREE.Vector3(0, 0.6, 0) },
    { p: new THREE.Vector3(0.4, 3.2, 9.5), t: new THREE.Vector3(0, 0.8, 0) },
  ];
  const camCur  = WP[0].p.clone();
  const lookCur = WP[0].t.clone();
  const lookVec = new THREE.Vector3();

  // ── Mouse parallax ────────────────────────────────────────────────────
  const mouse  = { x: 0, y: 0 };
  const mTgt   = { x: 0, y: 0 };
  const onMouse = (e) => {
    mTgt.x = (e.clientX / window.innerWidth  - 0.5) * 0.4;
    mTgt.y = (e.clientY / window.innerHeight - 0.5) * -0.25;
  };
  window.addEventListener("mousemove", onMouse);

  // ── Scroll-driven state ───────────────────────────────────────────────
  let aboutW   = 0; // 0→1 as about section enters
  let contactW = 0;
  let chairRot = 0;

  const updateScroll = (pct, aPct, cPct) => {
    aboutW   = aPct;
    contactW = cPct;
    chairRot = pct * Math.PI * 1.5;

    // Grid fade + curve on about
    gridMat.uniforms.uProgress.value = aPct;
    gridMat.uniforms.uOpacity.value  = Math.min(1, aPct * 3);

    // Lab particles visibility
    labParticles.material.opacity = Math.min(0.7, aPct * 2);
    ptCyan.intensity = aPct * 12;

    // Camera blend between waypoints
    let targetP, targetT;
    if (cPct > 0) {
      targetP = WP[1].p.clone().lerp(WP[2].p, Math.min(cPct * 2, 1));
      targetT = WP[1].t.clone().lerp(WP[2].t, Math.min(cPct * 2, 1));
    } else if (aPct > 0) {
      targetP = WP[0].p.clone().lerp(WP[1].p, Math.min(aPct * 2, 1));
      targetT = WP[0].t.clone().lerp(WP[1].t, Math.min(aPct * 2, 1));
    } else {
      targetP = WP[0].p.clone();
      targetT = WP[0].t.clone();
    }
    camCur.lerp(targetP, 0.06);
    lookCur.lerp(targetT, 0.06);

    // Background colour: beigeLight ↔ beigeDark
    const bg = new THREE.Color(0xf5efe6).lerp(new THREE.Color(0xe9ded0), cPct);
    renderer.setClearColor(bg, 1);
  };

  // ── Render loop ───────────────────────────────────────────────────────
  const clock = new THREE.Clock();
  let raf;

  const tick = () => {
    raf = requestAnimationFrame(tick);
    const t = clock.getElapsedTime();

    gridMat.uniforms.uTime.value = t;

    // Mouse smooth
    mouse.x += (mTgt.x - mouse.x) * 0.05;
    mouse.y += (mTgt.y - mouse.y) * 0.05;
    parallaxGroup.position.x += (mouse.x - parallaxGroup.position.x) * 0.08;
    parallaxGroup.position.y += (mouse.y - parallaxGroup.position.y) * 0.08;

    // Camera
    camera.position.copy(camCur);
    lookVec.copy(lookCur);
    camera.lookAt(lookVec);

    // Chair rotation (scroll-synced, original behaviour)
    if (chairMesh) chairMesh.rotation.y = chairRot;

    // Lab particles drift
    labParticles.rotation.y = t * 0.05;

    renderer.render(scene, camera);
  };

  tick();

  // ── Resize ────────────────────────────────────────────────────────────
  const onResize = () => {
    const w = window.innerWidth, h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener("resize", onResize);

  return {
    updateScroll,
    destroy: () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("resize",    onResize);
      renderer.dispose();
    },
  };
}

// ── Components ────────────────────────────────────────────────────────────────

function Preloader({ onDone }) {
  const [n, setN]   = useState(0);
  const [out, setOut] = useState(false);
  useEffect(() => {
    let i = 0;
    const iv = setInterval(() => {
      i++;
      setN(i);
      if (i >= 100) {
        clearInterval(iv);
        setTimeout(() => { setOut(true); setTimeout(onDone, 700); }, 180);
      }
    }, 18);
    return () => clearInterval(iv);
  }, [onDone]);

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 1000,
        background: "#000f3d",
        display: "flex", alignItems: "flex-end", justifyContent: "space-between",
        padding: "40px 48px",
        opacity: out ? 0 : 1,
        visibility: out ? "hidden" : "visible",
        transition: "opacity 0.7s ease, visibility 0.7s ease",
      }}
    >
      {/* Progress bar */}
      <div style={{ position: "absolute", bottom: 0, left: 0, height: 2, background: "#34bfff", width: `${n}%`, transition: "width 0.1s linear" }} />
      <span style={{ fontFamily: "'Urbanist', sans-serif", fontSize: "clamp(14px,1.5vw,18px)", fontWeight: 500, letterSpacing: "0.25em", textTransform: "uppercase", color: "rgba(255,255,255,0.4)" }}>
        Loading
      </span>
      <span style={{ fontFamily: "'ProFontWindows','Courier New',monospace", fontSize: "clamp(100px,18vw,200px)", lineHeight: 1, color: "#fff", letterSpacing: "-0.04em" }}>
        {String(n).padStart(2, "0")}
      </span>
    </div>
  );
}

function Banner({ text, speed = 14 }) {
  const items = Array(8).fill(text);
  return (
    <div style={{
      display: "inline-flex", overflow: "hidden",
      background: "#263c70",
      outline: "1.5px solid #f5efe6",
      outlineOffset: "-1px",
      borderRadius: 3,
      padding: "5px 0",
    }}>
      <div style={{ display: "flex", whiteSpace: "nowrap", animation: `marquee ${speed}s linear infinite` }}>
        {[...items, ...items].map((t, i) => (
          <span key={i} style={{
            fontFamily: "'ProFontWindows','Courier New',monospace",
            fontSize: "clamp(10px,1.2vw,14px)",
            fontWeight: 400, letterSpacing: "0.18em", textTransform: "uppercase",
            color: "#fff", padding: "2px 20px",
          }}>
            {t}<span style={{ color: "#34bfff", padding: "0 6px" }}>◆</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function Header({ onContact }) {
  return (
    <header style={{
      position: "fixed", top: 0, left: 0, right: 0,
      zIndex: 100, height: "clamp(72px,8vw,96px)",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 clamp(24px,5vw,64px)",
      pointerEvents: "none",
    }}>
      <a href="#" style={{ pointerEvents: "all", fontFamily: "'Urbanist',sans-serif", fontSize: 14, fontWeight: 900, letterSpacing: "0.15em", textTransform: "uppercase", color: "#2d2a24", textDecoration: "none" }}>KL</a>
      <div style={{ pointerEvents: "all", display: "flex", alignItems: "center", gap: 32 }}>
        <a href="#projects" style={{ fontFamily: "'Urbanist',sans-serif", fontSize: 13, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#2d2a24", textDecoration: "none", opacity: 0.6 }}>Work</a>
        <a href="#contact" style={{ fontFamily: "'Urbanist',sans-serif", fontSize: 13, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#2d2a24", textDecoration: "none", opacity: 0.6 }}>Contact</a>
        <button onClick={onContact} style={{
          fontFamily: "'Urbanist',sans-serif", fontSize: 13, fontWeight: 700,
          letterSpacing: "0.08em", textTransform: "uppercase",
          background: "#2d2a24", color: "#f5efe6",
          border: "none", borderRadius: 100,
          padding: "11px 26px", cursor: "pointer",
          transition: "background 0.2s, transform 0.2s",
        }}
        onMouseEnter={e => { e.currentTarget.style.background = "#34bfff"; e.currentTarget.style.color = "#fff"; }}
        onMouseLeave={e => { e.currentTarget.style.background = "#2d2a24"; e.currentTarget.style.color = "#f5efe6"; }}>
          Get in touch
        </button>
      </div>
    </header>
  );
}

function HeroSection({ ready }) {
  return (
    <section id="hero" style={{
      minHeight: "100svh",
      position: "relative",
      display: "flex", flexDirection: "column", justifyContent: "flex-end",
      padding: "0 clamp(24px,5vw,64px) clamp(48px,7vw,80px)",
    }}>
      <h1 style={{
        fontFamily: "'Urbanist',sans-serif",
        fontSize: "clamp(72px,13vw,200px)",
        fontWeight: 900,
        lineHeight: 0.9,
        letterSpacing: "-0.04em",
        color: "#2d2a24",
        margin: 0,
        opacity: ready ? 1 : 0,
        transform: ready ? "none" : "translateY(30px)",
        transition: "opacity 1s cubic-bezier(0.16,1,0.3,1) 0.2s, transform 1s cubic-bezier(0.16,1,0.3,1) 0.2s",
      }}>
        {P.first}<br />Loun.
      </h1>

      {/* Rotated banner — bottom right, -5 deg, matching original exactly */}
      <div style={{
        position: "absolute", bottom: "clamp(48px,7vw,80px)", right: "clamp(24px,5vw,64px)",
        transform: "rotate(-5deg)", transformOrigin: "right bottom",
        opacity: ready ? 1 : 0, transition: "opacity 0.8s ease 0.9s",
      }}>
        <Banner text={P.role} />
      </div>

      {/* Scroll indicator */}
      <div style={{
        position: "absolute", bottom: 24, left: "50%", transform: "translateX(-50%)",
        display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
        opacity: ready ? 0.4 : 0, transition: "opacity 1s ease 1.6s",
      }}>
        <span style={{ fontFamily: "'Urbanist',sans-serif", fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase", color: "#2d2a24" }}>scroll</span>
        <div style={{ width: 1, height: 40, background: "linear-gradient(to bottom, #2d2a24, transparent)", animation: "slideDown 1.8s ease-in-out infinite" }} />
      </div>
    </section>
  );
}

function AboutSection({ scrollPct }) {
  return (
    <section id="about" style={{
      minHeight: "100vh",
      position: "relative",
      padding: "clamp(80px,12vw,140px) clamp(24px,5vw,64px) 80px",
    }}>
      {/* Glassmorphism overlay boxes — same layout as BoxDescription/BoxServices/BoxDetails */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%,300px),1fr))",
        gap: 16,
        maxWidth: 900,
      }}>

        {/* BoxDetails equivalent */}
        <div className="reveal" style={{
          background: "rgba(0,36,116,0.06)",
          border: "1px solid rgba(52,191,255,0.35)",
          borderRadius: 10,
          padding: "24px 28px",
          backdropFilter: "blur(8px)",
        }}>
          <p style={{ fontFamily: "'Urbanist',sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#0086bb", marginBottom: 14 }}>About</p>
          <h3 style={{ fontFamily: "'Urbanist',sans-serif", fontSize: "clamp(22px,3vw,30px)", fontWeight: 900, lineHeight: 1.1, letterSpacing: "-0.02em", color: "#2d2a24", marginBottom: 8 }}>
            {P.first}<br />
            <span style={{ color: "#5f5646", fontWeight: 500, fontSize: "0.55em" }}>{P.location}</span>
          </h3>
          <p style={{ fontFamily: "'Urbanist',sans-serif", fontSize: 14, color: "#5f5646", lineHeight: 1.75 }}>{P.about}</p>
        </div>

        {/* BoxServices equivalent */}
        <div className="reveal" style={{
          background: "rgba(0,36,116,0.06)",
          border: "1px solid rgba(52,191,255,0.35)",
          borderRadius: 10,
          padding: "24px 28px",
          backdropFilter: "blur(8px)",
          transitionDelay: "0.1s",
        }}>
          <p style={{ fontFamily: "'Urbanist',sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#0086bb", marginBottom: 14 }}>Services</p>
          <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
            {P.services.map((s) => (
              <li key={s} style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: "'Urbanist',sans-serif", fontSize: 15, fontWeight: 600, color: "#2d2a24" }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#34bfff", flexShrink: 0, display: "block" }} />
                {s}
              </li>
            ))}
          </ul>
        </div>

      </div>

      {/* Large scroll-progress counter (ProgressCount equivalent) */}
      <div style={{
        position: "absolute", bottom: 32, right: "clamp(24px,5vw,64px)",
        fontFamily: "'ProFontWindows','Courier New',monospace",
        fontSize: "clamp(60px,12vw,130px)",
        color: "rgba(45,42,36,0.07)",
        fontWeight: 400,
        letterSpacing: "-0.02em",
        pointerEvents: "none",
        userSelect: "none",
        lineHeight: 1,
      }}>
        {String(Math.round(scrollPct * 100)).padStart(2, "0")}
      </div>
    </section>
  );
}

function ProjectsSection() {
  return (
    <section id="projects" style={{
      background: "#f5efe6",
      padding: "clamp(80px,10vw,120px) clamp(24px,5vw,64px)",
      position: "relative",
    }}>
      {/* NotchSection equivalent — decorative label */}
      <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 48 }}>
        <div style={{ height: 1, flex: 1, background: "rgb(223,209,188)" }} />
        <span style={{ fontFamily: "'ProFontWindows','Courier New',monospace", fontSize: 11, letterSpacing: "0.22em", textTransform: "uppercase", color: "#5f5646" }}>Selected Work</span>
        <div style={{ height: 1, flex: 1, background: "rgb(223,209,188)" }} />
      </div>

      {/* Scrolling banner (same as original Projects section) */}
      <div style={{ marginBottom: 40, overflow: "hidden" }}>
        <Banner text="Projects · Portfolio · Engineering" speed={18} />
      </div>

      {/* Project grid — minmax(280px→360px) matching original */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(min(100%,300px),1fr))",
        gap: 2,
      }}>
        {P.projects.map((proj, i) => (
          <article
            key={proj.name}
            className="reveal"
            style={{ transitionDelay: `${i * 0.07}s` }}
          >
            <div
              style={{
                background: "#fff",
                border: "1px solid rgb(233,222,208)",
                padding: "32px 28px",
                position: "relative",
                overflow: "hidden",
                height: "100%",
                cursor: "default",
                transition: "background 0.2s ease",
              }}
              onMouseEnter={e => { e.currentTarget.style.background = "#f5efe6"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "#fff"; }}
            >
              {/* Accent top border */}
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: proj.accent }} />
              <div style={{ fontFamily: "'ProFontWindows','Courier New',monospace", fontSize: 11, color: "#a9b0b7", letterSpacing: "0.1em", marginBottom: 18 }}>
                {String(i + 1).padStart(2, "0")}
              </div>
              <h3 style={{ fontFamily: "'Urbanist',sans-serif", fontSize: "clamp(20px,2.5vw,26px)", fontWeight: 900, lineHeight: 1.1, letterSpacing: "-0.02em", color: "#2d2a24", marginBottom: 12 }}>
                {proj.name}
              </h3>
              <p style={{ fontFamily: "'Urbanist',sans-serif", fontSize: 14, color: "#5f5646", lineHeight: 1.75, marginBottom: 20 }}>{proj.desc}</p>
              <div>
                {proj.tech.map((t) => (
                  <span key={t} style={{
                    display: "inline-block",
                    padding: "4px 12px",
                    border: `1px solid ${proj.accent}55`,
                    borderRadius: 100,
                    fontSize: 11, fontWeight: 700, letterSpacing: "0.06em",
                    color: proj.accent,
                    background: `${proj.accent}10`,
                    marginRight: 6, marginBottom: 6,
                    fontFamily: "'Urbanist',sans-serif",
                  }}>{t}</span>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function ContactSection() {
  const links = [
    { label: "Email",    icon: "✉",  href: `mailto:${P.contact.email}`,                   val: P.contact.email },
    { label: "GitHub",   icon: "⌥",  href: `https://${P.contact.github}`,                  val: P.contact.github },
    { label: "LinkedIn", icon: "in", href: `https://${P.contact.linkedin}`,                val: P.contact.linkedin },
  ];
  return (
    <>
      <section id="contact" style={{
        background: "#000f3d",
        padding: "clamp(80px,10vw,140px) clamp(24px,5vw,64px) clamp(60px,8vw,100px)",
        minHeight: "70vh", display: "flex", flexDirection: "column", justifyContent: "center",
      }}>
        <div style={{ fontFamily: "'ProFontWindows','Courier New',monospace", fontSize: 11, letterSpacing: "0.25em", textTransform: "uppercase", color: "rgba(255,255,255,0.3)", marginBottom: 40 }}>
          Let's connect
        </div>
        <h2 className="reveal" style={{
          fontFamily: "'Urbanist',sans-serif",
          fontSize: "clamp(52px,10vw,150px)",
          fontWeight: 900, lineHeight: 0.92,
          letterSpacing: "-0.04em",
          color: "#fff",
          marginBottom: 64,
          maxWidth: 900,
        }}>
          Let's work<br />
          <span style={{ color: "#34bfff" }}>together.</span>
        </h2>

        <div className="reveal" style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          {links.map(({ label, href, val }) => (
            <a key={label} href={href} target="_blank" rel="noreferrer" style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "14px 26px",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 100,
              fontFamily: "'Urbanist',sans-serif",
              fontSize: 13, fontWeight: 600, letterSpacing: "0.06em",
              color: "rgba(255,255,255,0.65)",
              textDecoration: "none", textTransform: "uppercase",
              transition: "border-color 0.2s, color 0.2s, background 0.2s, transform 0.2s",
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "#34bfff"; e.currentTarget.style.color = "#34bfff"; e.currentTarget.style.background = "rgba(52,191,255,0.06)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)"; e.currentTarget.style.color = "rgba(255,255,255,0.65)"; e.currentTarget.style.background = "transparent"; e.currentTarget.style.transform = ""; }}>
              <span>{label}</span>
              <span style={{ opacity: 0.3, fontSize: 12 }}>·</span>
              <span style={{ color: "#34bfff", fontSize: 11, fontWeight: 500 }}>{val}</span>
              <span style={{ fontSize: 14, opacity: 0.5 }}>↗</span>
            </a>
          ))}
        </div>
      </section>

      <footer style={{
        background: "#000f3d",
        borderTop: "1px solid rgba(255,255,255,0.05)",
        padding: "20px clamp(24px,5vw,64px)",
        display: "flex", justifyContent: "space-between",
        fontFamily: "'Urbanist',sans-serif", fontSize: 12, letterSpacing: "0.06em",
        color: "rgba(255,255,255,0.2)",
      }}>
        <span>© 2025 Kevin Loun</span>
        <span>React · Three.js · GLB</span>
      </footer>
    </>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const canvasRef = useRef(null);
  const sceneRef  = useRef(null);
  const lenisRef  = useRef(null);
  const [ready, setReady] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);

  const onPreloaderDone = useCallback(() => setReady(true), []);

  // Init Three.js (before ready so models load during preloader)
  useEffect(() => {
    if (!canvasRef.current) return;
    sceneRef.current = initScene(canvasRef.current, () => {
      // models loaded — could signal preloader here if needed
    });
    return () => sceneRef.current?.destroy();
  }, []);

  // Lenis + scroll tracking
  useEffect(() => {
    if (!ready) return;
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenisRef.current = lenis;
    let rafId;
    const loop = (t) => { lenis.raf(t); rafId = requestAnimationFrame(loop); };
    rafId = requestAnimationFrame(loop);

    lenis.on("scroll", ({ progress }) => {
      const sy       = progress * (document.body.scrollHeight - window.innerHeight);
      const aboutEl  = document.getElementById("about");
      const contactEl = document.getElementById("contact");
      const aboutTop = aboutEl?.offsetTop   ?? 0;
      const aboutH   = aboutEl?.offsetHeight ?? window.innerHeight;
      const contTop  = contactEl?.offsetTop  ?? 0;

      const aPct = Math.max(0, Math.min(1, (sy - aboutTop + window.innerHeight * 0.3) / aboutH));
      const cPct = Math.max(0, Math.min(1, (sy - contTop  + window.innerHeight * 0.5) / (window.innerHeight * 0.8)));

      setScrollPct(progress);
      sceneRef.current?.updateScroll(progress, aPct, cPct);
    });

    // Scroll reveal
    const els = document.querySelectorAll(".reveal");
    const obs = new IntersectionObserver(
      (entries) => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("visible"); }),
      { threshold: 0.1 }
    );
    els.forEach(el => obs.observe(el));

    return () => { cancelAnimationFrame(rafId); lenis.destroy(); obs.disconnect(); };
  }, [ready]);

  const scrollToContact = useCallback(() =>
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" }), []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Urbanist:wght@400;500;600;700;900&display=swap');
        @keyframes marquee { from{transform:translateX(0)} to{transform:translateX(-50%)} }
        @keyframes slideDown { 0%,100%{transform:scaleY(1);opacity:0.4} 50%{transform:scaleY(0.5);opacity:0.1} }
        .reveal { opacity:0; transform:translateY(28px); transition:opacity 0.9s cubic-bezier(0.16,1,0.3,1), transform 0.9s cubic-bezier(0.16,1,0.3,1); }
        .reveal.visible { opacity:1; transform:translateY(0); }
      `}</style>

      <Preloader onDone={onPreloaderDone} />

      {/* Three.js canvas — beige background matches HTML, seamless blend */}
      <canvas ref={canvasRef} style={{
        position: "fixed", top: 0, left: 0,
        width: "100vw", height: "100vh",
        zIndex: 0, display: "block",
      }} />

      {ready && (
        <div style={{ position: "relative", zIndex: 1 }}>
          <Header onContact={scrollToContact} />
          <main>
            <HeroSection ready={ready} />
            <AboutSection scrollPct={scrollPct} />
            <ProjectsSection />
            <ContactSection />
          </main>
        </div>
      )}
    </>
  );
}
