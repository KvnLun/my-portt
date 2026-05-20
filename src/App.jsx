import { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import Lenis from "lenis";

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

// ── GLSL: Grid Floor (exact from davidhckh/portfolio-2025) ────────────────────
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
    float uvXCenter      = 0.5;
    float distToUXCenter = abs(uv.x - uvXCenter);
    float xWeight        = distToUXCenter * 2.0;
    float dist           = sqrt(pos.x * pos.x * xWeight + pos.z * pos.z);
    float curve          = pow(dist, 2.0);
    vec2  bottomCenter   = vec2(0.5, 0.0);
    float dToBottom      = distance(uv, bottomCenter);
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

// ── Helpers ───────────────────────────────────────────────────────────────────
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const isPortrait = () => window.innerWidth < window.innerHeight || window.innerWidth < 840;

// Exact camera waypoints from davidhckh/portfolio-2025 waypoints-data.ts
function getWaypoints() {
  const portrait = isPortrait();
  return [
    // [0] Hero
    {
      p: new THREE.Vector3(portrait ? 0 : 0, portrait ? 8.2 : 6, portrait ? 16 : 10),
      t: new THREE.Vector3(portrait ? 0 : 0, portrait ? 5.2 : 3, 0),
    },
    // [1] About
    {
      p: new THREE.Vector3(0, portrait ? 4.75 : 4.5, portrait ? 19.5 : 15.5),
      t: new THREE.Vector3(0, portrait ? 0.8 : 2.2, 6),
    },
    // [2] Contact
    {
      p: new THREE.Vector3(0, -8.5, 9),
      t: new THREE.Vector3(0, -11.5, 0),
    },
  ];
}

// ── Three.js Scene ────────────────────────────────────────────────────────────
function initScene(canvas, onLoad) {
  const W = window.innerWidth;
  const H = window.innerHeight;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(W, H);
  renderer.setClearColor(0xf5efe6, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();

  // 38° FOV — matches original
  const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 200);

  // Parallax group wraps camera (PARALLAX_SPEED formula from original)
  const parallaxGroup = new THREE.Group();
  parallaxGroup.add(camera);
  scene.add(parallaxGroup);

  // ── Textures ──────────────────────────────────────────────────────────────
  const txLoad = new THREE.TextureLoader();
  const loadTex = (p, flip = true) => {
    const t = txLoad.load(p);
    t.colorSpace = THREE.SRGBColorSpace;
    t.flipY = flip;
    return t;
  };

  // flipY:false — baked textures exported with Y already flipped
  const roomTex     = loadTex("/textures/room.webp",    false);
  const contactTex  = loadTex("/textures/contact.webp", false);
  const matBlack    = loadTex("/textures/matcap-black.webp");
  const matGray     = loadTex("/textures/matcap-gray.webp");
  const matSkin     = loadTex("/textures/matcap-skin.webp");
  const matWhite    = loadTex("/textures/matcap-white.webp");

  // Materials
  const roomMat    = new THREE.MeshBasicMaterial({ map: roomTex });
  const contactMat = new THREE.MeshBasicMaterial({ map: contactTex });
  const mcMats = {
    black: new THREE.MeshMatcapMaterial({ matcap: matBlack }),
    gray:  new THREE.MeshMatcapMaterial({ matcap: matGray  }),
    skin:  new THREE.MeshMatcapMaterial({ matcap: matSkin  }),
    white: new THREE.MeshMatcapMaterial({ matcap: matWhite }),
  };

  // ── Scene object groups ───────────────────────────────────────────────────
  const roomGroup    = new THREE.Group();
  const avatarGroup  = new THREE.Group();
  const labGroup     = new THREE.Group();
  const contactGroup = new THREE.Group();

  // Contact model: exact position/rotation from original three/objects/contact/index.ts
  contactGroup.position.set(1, -13, 0);
  contactGroup.rotation.set(0, -0.8, 0);

  scene.add(roomGroup, avatarGroup, labGroup, contactGroup);

  let chairMesh = null;
  let loaded = 0;
  const total = 4;
  const checkLoaded = () => { if (++loaded >= total) onLoad?.(); };

  const gltf = new GLTFLoader();

  // Room — MeshBasicMaterial + room.webp (flipY:false), matching original exactly
  gltf.load("/models/room.glb", (g) => {
    g.scene.traverse((child) => {
      if (!child.isMesh) return;
      child.frustumCulled = false;
      child.material = roomMat;
      const n = child.name.toLowerCase();
      if (n === "chair" || n.startsWith("chair")) chairMesh = child;
    });
    roomGroup.add(g.scene);
    checkLoaded();
  }, undefined, () => checkLoaded());

  // Avatar — MeshMatcapMaterial by mesh name (exact logic from original)
  gltf.load("/models/avatar.glb", (g) => {
    g.scene.traverse((child) => {
      if (!child.isMesh) return;
      child.frustumCulled = false;
      const n = child.name.toLowerCase();
      child.renderOrder = n.includes("face") ? 25 : 24;
      if      (n.includes("black")) child.material = mcMats.black;
      else if (n.includes("skin"))  child.material = mcMats.skin;
      else if (n.includes("white")) child.material = mcMats.white;
      else                          child.material = mcMats.gray;
    });
    avatarGroup.add(g.scene);
    checkLoaded();
  }, undefined, () => checkLoaded());

  // Lab — holographic blue-ish
  gltf.load("/models/lab.glb", (g) => {
    g.scene.traverse((child) => {
      if (!child.isMesh) return;
      child.frustumCulled = false;
      child.material = new THREE.MeshStandardMaterial({
        color: 0x0086bb, emissive: 0x003366,
        emissiveIntensity: 1.2, metalness: 0.8, roughness: 0.15,
      });
    });
    labGroup.add(g.scene);
    checkLoaded();
  }, undefined, () => checkLoaded());

  // Contact — baked contact.webp texture
  gltf.load("/models/contact.glb", (g) => {
    g.scene.traverse((child) => {
      if (!child.isMesh) return;
      child.frustumCulled = false;
      child.material = contactMat;
    });
    contactGroup.add(g.scene);
    checkLoaded();
  }, undefined, () => checkLoaded());

  // ── Grid Floor ────────────────────────────────────────────────────────────
  const gridGeom = new THREE.PlaneGeometry(18, 18, 40, 40);
  gridGeom.rotateX(-Math.PI / 2);
  const gridMat = new THREE.ShaderMaterial({
    vertexShader:   GRID_VERT,
    fragmentShader: GRID_FRAG,
    transparent:    true,
    depthWrite:     false,
    uniforms: {
      uTime:      { value: 0 },
      uProgress:  { value: 0 },
      uColor:     { value: new THREE.Color(0xf0e8da) },
      uLineColor: { value: new THREE.Color(0x1a4070) },
      uOpacity:   { value: 0.0 },
    },
  });
  const gridMesh = new THREE.Mesh(gridGeom, gridMat);
  gridMesh.position.y = -0.05;
  scene.add(gridMesh);

  // ── Lights ────────────────────────────────────────────────────────────────
  scene.add(new THREE.AmbientLight(0xfff5e8, 3));
  const ptCyan = new THREE.PointLight(0x34bfff, 0, 20);
  ptCyan.position.set(2, 3, 3);
  scene.add(ptCyan);

  // ── Camera state ──────────────────────────────────────────────────────────
  let WP = getWaypoints();
  const camCur  = WP[0].p.clone();
  const lookCur = WP[0].t.clone();
  const camTgt  = WP[0].p.clone();
  const lookTgt = WP[0].t.clone();

  // Set initial camera
  camera.position.copy(camCur);
  camera.lookAt(lookCur);

  // ── Mouse parallax ────────────────────────────────────────────────────────
  const mouse  = { x: 0, y: 0 };
  const mTgt   = { x: 0, y: 0 };
  const onMouse = (e) => {
    mTgt.x = (e.clientX / window.innerWidth  - 0.5) * 0.35;
    mTgt.y = (e.clientY / window.innerHeight - 0.5) * -0.2;
  };
  window.addEventListener("mousemove", onMouse);

  // ── Room animation targets (from about.ts) ────────────────────────────────
  // Landscape: scale→0.85, pos→(4.5,5.7,0), portrait: scale→0.75, pos→(0,2,0)
  const roomScaleTgt  = { v: 1 };
  const roomPosTgt    = new THREE.Vector3(0, 0, 0);
  const roomScaleCur  = { v: 1 };
  const roomPosCur    = new THREE.Vector3(0, 0, 0);

  // Chair rotation targets (exact from about.ts)
  const chairTgt = new THREE.Euler(0, 0, 0);
  const chairCur = new THREE.Euler(0, 0, 0);

  // Colors for bg transition
  const colBeige = new THREE.Color(0xf5efe6);
  const colNavy  = new THREE.Color(0x000f3d);
  const colCur   = colBeige.clone();

  // ── Scroll update ─────────────────────────────────────────────────────────
  const updateScroll = (aboutPct, contactPct) => {
    WP = getWaypoints();

    // Camera target from waypoints
    if (contactPct > 0) {
      // Blend about→contact
      const t = clamp01(contactPct);
      camTgt.lerpVectors(WP[1].p, WP[2].p, t);
      lookTgt.lerpVectors(WP[1].t, WP[2].t, t);
    } else {
      // Blend hero→about
      const t = clamp01(aboutPct);
      camTgt.lerpVectors(WP[0].p, WP[1].p, t);
      lookTgt.lerpVectors(WP[0].t, WP[1].t, t);
    }

    // Grid floor: appears and curves during about
    gridMat.uniforms.uProgress.value = aboutPct;
    gridMat.uniforms.uOpacity.value  = clamp01(aboutPct * 3);

    // Lab light intensity
    ptCyan.intensity = aboutPct * 12;

    // Room animation targets — exact from about.ts
    const portrait = isPortrait();
    if (aboutPct > 0) {
      roomScaleTgt.v = portrait ? lerp(1, 0.75, aboutPct) : lerp(1, 0.85, aboutPct);
      if (!portrait) {
        roomPosTgt.set(
          lerp(0, 4.5, aboutPct),
          lerp(0, 5.7, aboutPct),
          0
        );
      } else {
        roomPosTgt.set(0, lerp(0, 2, aboutPct), 0);
      }
    } else {
      roomScaleTgt.v = 1;
      roomPosTgt.set(0, 0, 0);
    }

    // Chair rotation targets — exact values from about.ts
    if (aboutPct > 0) {
      chairTgt.y = lerp(0, -1.1, aboutPct);
      chairTgt.x = lerp(0, -0.9, aboutPct);
      chairTgt.z = lerp(0, -1.3, aboutPct);
    } else {
      chairTgt.set(0, 0, 0);
    }

    // Background: beige → dark navy on contact
    colCur.lerpColors(colBeige, colNavy, clamp01(contactPct * 1.5));
  };

  // ── Render loop ───────────────────────────────────────────────────────────
  const clock = new THREE.Clock();
  let raf;

  const tick = () => {
    raf = requestAnimationFrame(tick);
    const t = clock.getElapsedTime();
    const dt = clock.getDelta ? 0.016 : 0.016;

    gridMat.uniforms.uTime.value = t;

    // Smooth mouse parallax
    mouse.x += (mTgt.x - mouse.x) * 0.05;
    mouse.y += (mTgt.y - mouse.y) * 0.05;
    parallaxGroup.position.x += (mouse.x - parallaxGroup.position.x) * 0.08;
    parallaxGroup.position.y += (mouse.y - parallaxGroup.position.y) * 0.08;

    // Smooth camera position + lookAt
    camCur.lerp(camTgt, 0.05);
    lookCur.lerp(lookTgt, 0.05);
    camera.position.copy(camCur);
    camera.lookAt(lookCur);

    // Smooth room scale + position (from about.ts)
    roomScaleCur.v += (roomScaleTgt.v - roomScaleCur.v) * 0.05;
    roomPosCur.lerp(roomPosTgt, 0.05);
    roomGroup.scale.setScalar(roomScaleCur.v);
    roomGroup.position.copy(roomPosCur);
    avatarGroup.scale.setScalar(roomScaleCur.v);
    avatarGroup.position.copy(roomPosCur);

    // Smooth chair rotation — exact targets from about.ts
    if (chairMesh) {
      chairMesh.rotation.x += (chairTgt.x - chairMesh.rotation.x) * 0.05;
      chairMesh.rotation.y += (chairTgt.y - chairMesh.rotation.y) * 0.05;
      chairMesh.rotation.z += (chairTgt.z - chairMesh.rotation.z) * 0.05;
    }

    // Smooth background color
    renderer.setClearColor(colCur, 1);

    renderer.render(scene, camera);
  };

  tick();

  // ── Resize ────────────────────────────────────────────────────────────────
  const onResize = () => {
    const w = window.innerWidth, h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    WP = getWaypoints();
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
  const [n, setN]     = useState(0);
  const [out, setOut] = useState(false);

  useEffect(() => {
    let i = 0;
    const iv = setInterval(() => {
      i++;
      setN(i);
      if (i >= 100) {
        clearInterval(iv);
        setTimeout(() => { setOut(true); setTimeout(onDone, 700); }, 200);
      }
    }, 18);
    return () => clearInterval(iv);
  }, [onDone]);

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 1000,
      background: "#000f3d",
      display: "flex", alignItems: "flex-end", justifyContent: "space-between",
      padding: "40px 48px",
      opacity: out ? 0 : 1,
      visibility: out ? "hidden" : "visible",
      transition: "opacity 0.7s ease, visibility 0.7s ease",
      pointerEvents: out ? "none" : "all",
    }}>
      <div style={{
        position: "absolute", bottom: 0, left: 0,
        height: 2, background: "#34bfff",
        width: `${n}%`, transition: "width 0.08s linear",
      }} />
      <span style={{
        fontFamily: "'Urbanist', sans-serif",
        fontSize: "clamp(13px,1.4vw,17px)",
        fontWeight: 500, letterSpacing: "0.28em",
        textTransform: "uppercase", color: "rgba(255,255,255,0.35)",
      }}>
        Loading
      </span>
      <span style={{
        fontFamily: "'Courier New', monospace",
        fontSize: "clamp(90px,16vw,190px)",
        lineHeight: 1, color: "#fff", letterSpacing: "-0.04em",
      }}>
        {String(n).padStart(2, "0")}
      </span>
    </div>
  );
}

function Banner({ text, speed = 14 }) {
  const items = Array(10).fill(text);
  return (
    <div style={{
      display: "inline-flex", overflow: "hidden",
      background: "#263c70",
      outline: "1.5px solid #f5efe6", outlineOffset: "-1px",
      borderRadius: 3, padding: "5px 0",
    }}>
      <div style={{
        display: "flex", whiteSpace: "nowrap",
        animation: `marquee ${speed}s linear infinite`,
      }}>
        {[...items, ...items].map((t, i) => (
          <span key={i} style={{
            fontFamily: "'Courier New', monospace",
            fontSize: "clamp(10px,1.1vw,13px)",
            fontWeight: 400, letterSpacing: "0.18em",
            textTransform: "uppercase", color: "#fff",
            padding: "2px 20px",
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
      <a href="#" style={{
        pointerEvents: "all",
        fontFamily: "'Urbanist', sans-serif",
        fontSize: 14, fontWeight: 900, letterSpacing: "0.15em",
        textTransform: "uppercase", color: "#2d2a24", textDecoration: "none",
      }}>KL</a>
      <nav style={{ pointerEvents: "all", display: "flex", alignItems: "center", gap: 32 }}>
        <a href="#projects" style={{
          fontFamily: "'Urbanist', sans-serif",
          fontSize: 13, fontWeight: 600, letterSpacing: "0.1em",
          textTransform: "uppercase", color: "#2d2a24",
          textDecoration: "none", opacity: 0.6,
        }}>Work</a>
        <a href="#contact" style={{
          fontFamily: "'Urbanist', sans-serif",
          fontSize: 13, fontWeight: 600, letterSpacing: "0.1em",
          textTransform: "uppercase", color: "#2d2a24",
          textDecoration: "none", opacity: 0.6,
        }}>Contact</a>
        <button
          onClick={onContact}
          style={{
            fontFamily: "'Urbanist', sans-serif",
            fontSize: 13, fontWeight: 700, letterSpacing: "0.08em",
            textTransform: "uppercase",
            background: "#2d2a24", color: "#f5efe6",
            border: "none", borderRadius: 100,
            padding: "11px 26px", cursor: "pointer",
            transition: "background 0.2s, color 0.2s",
          }}
          onMouseEnter={e => { e.currentTarget.style.background = "#34bfff"; e.currentTarget.style.color = "#fff"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "#2d2a24"; e.currentTarget.style.color = "#f5efe6"; }}
        >
          Get in touch
        </button>
      </nav>
    </header>
  );
}

// Hero: positioned as overlay on the sticky canvas — 100svh
function HeroSection({ ready }) {
  return (
    <section id="hero" style={{
      height: "100svh",
      position: "relative",
      display: "flex", flexDirection: "column", justifyContent: "flex-end",
      padding: "0 clamp(24px,5vw,64px) clamp(48px,7vw,80px)",
      pointerEvents: "none",
    }}>
      <h1 style={{
        fontFamily: "'Urbanist', sans-serif",
        fontSize: "clamp(72px,13vw,200px)",
        fontWeight: 900, lineHeight: 0.9, letterSpacing: "-0.04em",
        color: "#2d2a24", margin: 0,
        opacity: ready ? 1 : 0,
        transform: ready ? "none" : "translateY(30px)",
        transition: "opacity 1s cubic-bezier(0.16,1,0.3,1) 0.2s, transform 1s cubic-bezier(0.16,1,0.3,1) 0.2s",
      }}>
        {P.first}<br />Loun.
      </h1>

      {/* Banner — bottom right, -5° rotation, matching original */}
      <div style={{
        position: "absolute", bottom: "clamp(48px,7vw,80px)", right: "clamp(24px,5vw,64px)",
        transform: "rotate(-5deg)", transformOrigin: "right bottom",
        opacity: ready ? 1 : 0, transition: "opacity 0.8s ease 0.9s",
        pointerEvents: "all",
      }}>
        <Banner text={P.role} />
      </div>

      {/* Scroll indicator */}
      <div style={{
        position: "absolute", bottom: 24, left: "50%", transform: "translateX(-50%)",
        display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
        opacity: ready ? 0.35 : 0, transition: "opacity 1s ease 1.6s",
      }}>
        <span style={{
          fontFamily: "'Urbanist', sans-serif",
          fontSize: 10, letterSpacing: "0.22em", textTransform: "uppercase", color: "#2d2a24",
        }}>scroll</span>
        <div style={{
          width: 1, height: 40,
          background: "linear-gradient(to bottom, #2d2a24, transparent)",
          animation: "slideDown 1.8s ease-in-out infinite",
        }} />
      </div>
    </section>
  );
}

// About: 250svh spacer (camera pans through the 3D room) + HTML overlay boxes at the top
function AboutSection() {
  return (
    <section id="about" style={{ position: "relative", height: "250svh" }}>
      {/* HTML overlay — pinned at top of about section */}
      <div style={{
        position: "sticky", top: 0,
        display: "flex", flexDirection: "column", justifyContent: "flex-end",
        height: "100svh",
        padding: "0 clamp(24px,5vw,64px) clamp(48px,7vw,80px)",
        pointerEvents: "none",
      }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%,280px), 1fr))",
          gap: 14, maxWidth: 820,
          pointerEvents: "all",
        }}>
          {/* BoxDetails */}
          <div className="reveal" style={{
            background: "rgba(0,36,116,0.07)",
            border: "1px solid rgba(52,191,255,0.3)",
            borderRadius: 10, padding: "22px 26px",
            backdropFilter: "blur(10px)",
          }}>
            <p style={{
              fontFamily: "'Urbanist', sans-serif",
              fontSize: 10, fontWeight: 700, letterSpacing: "0.22em",
              textTransform: "uppercase", color: "#0086bb", marginBottom: 12,
            }}>About</p>
            <h3 style={{
              fontFamily: "'Urbanist', sans-serif",
              fontSize: "clamp(20px,2.8vw,28px)", fontWeight: 900,
              lineHeight: 1.1, letterSpacing: "-0.02em",
              color: "#2d2a24", marginBottom: 8,
            }}>
              {P.first}<br />
              <span style={{ color: "#5f5646", fontWeight: 500, fontSize: "0.52em" }}>{P.location}</span>
            </h3>
            <p style={{ fontFamily: "'Urbanist', sans-serif", fontSize: 13.5, color: "#5f5646", lineHeight: 1.75 }}>{P.about}</p>
          </div>

          {/* BoxServices */}
          <div className="reveal" style={{
            background: "rgba(0,36,116,0.07)",
            border: "1px solid rgba(52,191,255,0.3)",
            borderRadius: 10, padding: "22px 26px",
            backdropFilter: "blur(10px)",
            transitionDelay: "0.1s",
          }}>
            <p style={{
              fontFamily: "'Urbanist', sans-serif",
              fontSize: 10, fontWeight: 700, letterSpacing: "0.22em",
              textTransform: "uppercase", color: "#0086bb", marginBottom: 12,
            }}>Services</p>
            <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
              {P.services.map((s) => (
                <li key={s} style={{
                  display: "flex", alignItems: "center", gap: 10,
                  fontFamily: "'Urbanist', sans-serif",
                  fontSize: 14, fontWeight: 600, color: "#2d2a24",
                }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#34bfff", flexShrink: 0 }} />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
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
      <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 48 }}>
        <div style={{ height: 1, flex: 1, background: "rgb(223,209,188)" }} />
        <span style={{
          fontFamily: "'Courier New', monospace",
          fontSize: 10, letterSpacing: "0.22em", textTransform: "uppercase", color: "#5f5646",
        }}>Selected Work</span>
        <div style={{ height: 1, flex: 1, background: "rgb(223,209,188)" }} />
      </div>

      <div style={{ marginBottom: 40, overflow: "hidden" }}>
        <Banner text="Projects · Portfolio · Engineering" speed={18} />
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(min(100%,300px), 1fr))",
        gap: 2,
      }}>
        {P.projects.map((proj, i) => (
          <article key={proj.name} className="reveal" style={{ transitionDelay: `${i * 0.07}s` }}>
            <div
              style={{
                background: "#fff",
                border: "1px solid rgb(233,222,208)",
                padding: "32px 28px",
                position: "relative", overflow: "hidden", height: "100%",
                cursor: "default", transition: "background 0.2s ease",
              }}
              onMouseEnter={e => { e.currentTarget.style.background = "#f5efe6"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "#fff"; }}
            >
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: proj.accent }} />
              <div style={{
                fontFamily: "'Courier New', monospace",
                fontSize: 11, color: "#bbb", letterSpacing: "0.1em", marginBottom: 18,
              }}>
                {String(i + 1).padStart(2, "0")}
              </div>
              <h3 style={{
                fontFamily: "'Urbanist', sans-serif",
                fontSize: "clamp(20px,2.5vw,26px)", fontWeight: 900,
                lineHeight: 1.1, letterSpacing: "-0.02em", color: "#2d2a24", marginBottom: 12,
              }}>
                {proj.name}
              </h3>
              <p style={{
                fontFamily: "'Urbanist', sans-serif",
                fontSize: 13.5, color: "#5f5646", lineHeight: 1.75, marginBottom: 20,
              }}>{proj.desc}</p>
              <div>
                {proj.tech.map((t) => (
                  <span key={t} style={{
                    display: "inline-block",
                    padding: "4px 12px",
                    border: `1px solid ${proj.accent}55`,
                    borderRadius: 100,
                    fontSize: 11, fontWeight: 700, letterSpacing: "0.06em",
                    color: proj.accent, background: `${proj.accent}10`,
                    marginRight: 6, marginBottom: 6,
                    fontFamily: "'Urbanist', sans-serif",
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
    { label: "Email",    href: `mailto:${P.contact.email}`,    val: P.contact.email },
    { label: "GitHub",   href: `https://${P.contact.github}`,  val: P.contact.github },
    { label: "LinkedIn", href: `https://${P.contact.linkedin}`, val: P.contact.linkedin },
  ];
  return (
    <>
      <section id="contact" style={{
        // transparent — Three.js background (dark navy) shows through
        background: "transparent",
        padding: "clamp(80px,10vw,140px) clamp(24px,5vw,64px) clamp(60px,8vw,100px)",
        minHeight: "70vh", display: "flex", flexDirection: "column", justifyContent: "center",
      }}>
        <div style={{
          fontFamily: "'Courier New', monospace",
          fontSize: 10, letterSpacing: "0.28em", textTransform: "uppercase",
          color: "rgba(255,255,255,0.28)", marginBottom: 40,
        }}>
          Let's connect
        </div>
        <h2 className="reveal" style={{
          fontFamily: "'Urbanist', sans-serif",
          fontSize: "clamp(52px,10vw,150px)",
          fontWeight: 900, lineHeight: 0.92, letterSpacing: "-0.04em",
          color: "#fff", marginBottom: 64, maxWidth: 900,
        }}>
          Let's work<br />
          <span style={{ color: "#34bfff" }}>together.</span>
        </h2>

        <div className="reveal" style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          {links.map(({ label, href, val }) => (
            <a
              key={label} href={href} target="_blank" rel="noreferrer"
              style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "14px 26px",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: 100,
                fontFamily: "'Urbanist', sans-serif",
                fontSize: 13, fontWeight: 600, letterSpacing: "0.06em",
                color: "rgba(255,255,255,0.6)", textDecoration: "none",
                textTransform: "uppercase",
                transition: "border-color 0.2s, color 0.2s, background 0.2s, transform 0.2s",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = "#34bfff";
                e.currentTarget.style.color = "#34bfff";
                e.currentTarget.style.background = "rgba(52,191,255,0.06)";
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)";
                e.currentTarget.style.color = "rgba(255,255,255,0.6)";
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.transform = "";
              }}
            >
              <span>{label}</span>
              <span style={{ opacity: 0.25, fontSize: 12 }}>·</span>
              <span style={{ color: "#34bfff", fontSize: 11, fontWeight: 500 }}>{val}</span>
              <span style={{ fontSize: 14, opacity: 0.45 }}>↗</span>
            </a>
          ))}
        </div>
      </section>

      <footer style={{
        background: "transparent",
        borderTop: "1px solid rgba(255,255,255,0.05)",
        padding: "20px clamp(24px,5vw,64px)",
        display: "flex", justifyContent: "space-between",
        fontFamily: "'Urbanist', sans-serif",
        fontSize: 12, letterSpacing: "0.06em",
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
  const [ready, setReady] = useState(false);

  const onPreloaderDone = useCallback(() => setReady(true), []);

  // Init Three.js before ready so models stream in during preloader
  useEffect(() => {
    if (!canvasRef.current) return;
    sceneRef.current = initScene(canvasRef.current, () => {});
    return () => sceneRef.current?.destroy();
  }, []);

  // Lenis smooth scroll + scroll-driven Three.js updates
  useEffect(() => {
    if (!ready) return;

    const lenis = new Lenis({ lerp: 0.08, smoothWheel: true });
    let rafId;
    const loop = (t) => { lenis.raf(t); rafId = requestAnimationFrame(loop); };
    rafId = requestAnimationFrame(loop);

    lenis.on("scroll", () => {
      const sy = window.scrollY;
      const vh = window.innerHeight;

      // About section: starts at vh (after hero), spans 250svh
      const aboutStart = vh;
      const aboutLen   = 250 * vh / 100;
      const aboutPct   = clamp01((sy - aboutStart) / aboutLen);

      // Contact section: detected via element position
      const contactEl  = document.getElementById("contact");
      const contactTop = contactEl ? contactEl.getBoundingClientRect().top + sy : Infinity;
      const contactPct = clamp01((sy - contactTop + vh * 0.6) / (vh * 0.8));

      sceneRef.current?.updateScroll(aboutPct, contactPct);
    });

    // Scroll reveal
    const revealEls = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
      (entries) => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("visible"); }),
      { threshold: 0.1 }
    );
    revealEls.forEach(el => observer.observe(el));

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      observer.disconnect();
    };
  }, [ready]);

  const scrollToContact = useCallback(() =>
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" }), []);

  return (
    <>
      <style>{`
        @keyframes marquee   { from{transform:translateX(0)} to{transform:translateX(-50%)} }
        @keyframes slideDown { 0%,100%{transform:translateY(0);opacity:0.5} 50%{transform:translateY(10px);opacity:0.15} }
        .reveal { opacity:0; transform:translateY(28px); transition:opacity 0.9s cubic-bezier(0.16,1,0.3,1),transform 0.9s cubic-bezier(0.16,1,0.3,1); }
        .reveal.visible { opacity:1; transform:translateY(0); }
      `}</style>

      <Preloader onDone={onPreloaderDone} />

      {/* Fixed canvas — always behind everything */}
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
            <AboutSection />
            <ProjectsSection />
            <ContactSection />
          </main>
        </div>
      )}
    </>
  );
}
