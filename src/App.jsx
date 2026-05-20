import { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// ── Content ───────────────────────────────────────────────────────────────────
const CONTENT = {
  name: "Kevin Loun",
  firstName: "Kevin",
  location: "Denver, CO · USA",
  role: "Software Engineer",
  about: "Java Financial Services Engineer building backend systems that power modern banking. Focused on Spring Boot microservices, REST APIs, and full-stack development with React.",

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
      desc: "Custom Git implementation supporting init, hash-object, add, commit, log, checkout, status, and .gitignore — built from scratch to understand VCS internals deeply.",
    },
    {
      name: "Banking App",
      tech: ["Java", "Spring Boot", "MongoDB"],
      desc: "Local banking REST API with embedded documents, service layers, and exception handling. SQL-to-NoSQL bridging in a financial context.",
    },
    {
      name: "DashBoard",
      tech: ["React", "Spring Boot", "PostgreSQL"],
      desc: "Full-stack dashboard deployed on Railway + Vercel with data visualization and clean component architecture.",
    },
    {
      name: "Portfolio Site",
      tech: ["React", "Three.js"],
      desc: "Immersive 3D developer portfolio with WebGL grid floor shader, holographic overlays, and scroll-driven animations.",
    },
    {
      name: "Weather Pipeline",
      tech: ["Python", "Airflow", "Docker"],
      desc: "Data engineering pipeline for ingesting weather data using Airflow DAGs orchestrated in Docker containers.",
    },
  ],

  contact: {
    email: "kvn.loun@gmail.com",
    github: "github.com/KvnLun",
    linkedin: "linkedin.com/in/kevin-loun/",
  },
};

// ── GLSL Shaders ──────────────────────────────────────────────────────────────
const GRID_VERT = /* glsl */`
  varying vec2 vUv;
  varying vec3 vNormal;
  uniform float uTime;
  uniform float uProgress;

  #define CURVE     0.04
  #define CURVE_MIN 0.04

  void main() {
    vUv = uv;
    vec3 pos = position;

    float uvXCenter = 0.5;
    float distToUXCenter = abs(uv.x - uvXCenter);
    float xWeight = distToUXCenter * 2.0;

    float dist = sqrt(pos.x * pos.x * xWeight + pos.z * pos.z);
    float curve = pow(dist, 2.0);

    vec2 bottomCenter = vec2(0.5, 0.0);
    float distToBottomCenter = distance(uv, bottomCenter);
    curve *= distToBottomCenter;

    pos.y += (curve * CURVE_MIN) + (curve * CURVE * uProgress);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    vNormal = normal;
  }
`;

const GRID_FRAG = /* glsl */`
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
    coord.y += uTime * 0.35;

    vec2 grid = fract(coord);

    float lineX = step(1.0 - LINE_WIDTH, grid.x) + step(grid.x, LINE_WIDTH);
    float lineY = step(1.0 - LINE_WIDTH, grid.y) + step(grid.y, LINE_WIDTH);

    float dots  = lineX * lineY;
    float lines = max(lineX, lineY) * 0.1;
    float pattern = clamp(dots + lines, 0.0, 1.0);

    float edgeFadeRange = mix(0.25, 0.5, uProgress);
    float dist  = distance(vUv, vec2(0.5, 0.5));
    float alpha = 1.0 - smoothstep(edgeFadeRange, edgeFadeRange + 0.15, dist);

    float centerShadow = smoothstep(0.4, 0.0, dist);
    vec3  shadowColor  = vec3(0.0, 0.0, 0.075);

    vec3 color = mix(uColor, uLineColor, pattern);
    color = mix(color, shadowColor, centerShadow * 0.5);

    gl_FragColor = vec4(color, uOpacity * alpha);
  }
`;

const DARK_VERT = /* glsl */`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const DARK_FRAG = /* glsl */`
  varying vec2 vUv;
  uniform sampler2D uTexture;
  uniform vec3  uVignetteColor;
  uniform vec2  uRectCenter;
  uniform vec2  uRectSize;
  uniform float uRadius;
  uniform float uAspect;
  uniform float uOpacity;

  float sdRoundedRect(vec2 uv, vec2 center, vec2 halfSize, float r) {
    vec2 q = abs(uv - center) - halfSize + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec4 tex = texture2D(uTexture, vUv);

    float vigDist  = distance(vUv, vec2(0.5));
    float vignette = smoothstep(0.3, 0.78, vigDist);
    vec3  color    = mix(tex.rgb, uVignetteColor, vignette);

    vec2  aspectUv     = vec2(vUv.x * uAspect, vUv.y);
    vec2  aspectCenter = vec2(uRectCenter.x * uAspect, uRectCenter.y);
    vec2  aspectHalf   = vec2(uRectSize.x * 0.5 * uAspect, uRectSize.y * 0.5);
    float d            = sdRoundedRect(aspectUv, aspectCenter, aspectHalf, uRadius);
    float rectAlpha    = 1.0 - smoothstep(-0.003, 0.003, d);

    gl_FragColor = vec4(color, uOpacity * rectAlpha);
  }
`;

// ── Three.js Scene ────────────────────────────────────────────────────────────
function initScene(canvas, onScrollProgress) {
  const W = window.innerWidth;
  const H = window.innerHeight;

  // Renderer
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(W, H);
  renderer.setClearColor(0x080818, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  // Render target for dark-plane post effect
  const rt = new THREE.WebGLRenderTarget(W, H);

  // Scene + camera
  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 100);
  camera.position.set(0, 3.5, 11);
  camera.lookAt(0, 0, 0);

  // Parallax group
  const parallaxGroup = new THREE.Group();
  parallaxGroup.add(camera);
  scene.add(parallaxGroup);

  // ── Lights ──────────────────────────────────────────────────────────────
  scene.add(new THREE.AmbientLight(0x112244, 4));
  const ptCyan = new THREE.PointLight(0x34bfff, 20, 30);
  ptCyan.position.set(3, 5, 6);
  scene.add(ptCyan);
  const ptOrange = new THREE.PointLight(0xff8400, 12, 25);
  ptOrange.position.set(-4, 2, 4);
  scene.add(ptOrange);
  const ptBack = new THREE.PointLight(0x263c70, 10, 20);
  ptBack.position.set(0, 6, -4);
  scene.add(ptBack);

  // ── Grid Floor ──────────────────────────────────────────────────────────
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
      uColor:     { value: new THREE.Color(0x07071a) },
      uLineColor: { value: new THREE.Color(0x1a4888) },
      uOpacity:   { value: 0.0 },
    },
  });
  const gridMesh = new THREE.Mesh(gridGeom, gridMat);
  gridMesh.position.y = -0.4;
  scene.add(gridMesh);

  // ── Desk Scene (box primitives) ──────────────────────────────────────────
  const roomGroup = new THREE.Group();
  scene.add(roomGroup);

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x3d2b1f, metalness: 0.1, roughness: 0.85 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x111122, metalness: 0.4, roughness: 0.6 });
  const glowMat = new THREE.MeshStandardMaterial({ color: 0x34bfff, emissive: 0x1166aa, emissiveIntensity: 0.8, metalness: 0.9, roughness: 0.1 });
  const screenMat = new THREE.MeshStandardMaterial({ color: 0x0a1a2e, emissive: 0x003366, emissiveIntensity: 1.5 });

  // Desk surface
  const desk = new THREE.Mesh(new THREE.BoxGeometry(6, 0.12, 2.5), woodMat);
  desk.position.set(0, 0, 0);
  roomGroup.add(desk);

  // Desk legs
  for (const [x, z] of [[-2.8, -1.1], [2.8, -1.1], [-2.8, 1.1], [2.8, 1.1]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.0, 0.1), darkMat);
    leg.position.set(x, -1.0, z);
    roomGroup.add(leg);
  }

  // Main monitor
  const monBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.55, 0.08), darkMat);
  monBase.position.set(0, 1.0, -0.8);
  roomGroup.add(monBase);
  const monScreen = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.38, 0.02), screenMat);
  monScreen.position.set(0, 1.0, -0.76);
  roomGroup.add(monScreen);
  const monStand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 0.08), darkMat);
  monStand.position.set(0, 0.31, -0.8);
  roomGroup.add(monStand);
  const monBase2 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.06, 0.3), darkMat);
  monBase2.position.set(0, 0.06, -0.8);
  roomGroup.add(monBase2);

  // Side monitor (left)
  const sideMon = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 0.08), darkMat);
  sideMon.position.set(-2.3, 0.75, -0.5);
  sideMon.rotation.y = 0.35;
  roomGroup.add(sideMon);
  const sideScreen = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.9, 0.02), screenMat);
  sideScreen.position.set(-2.27, 0.75, -0.45);
  sideScreen.rotation.y = 0.35;
  roomGroup.add(sideScreen);

  // Keyboard
  const kb = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.04, 0.45), darkMat);
  kb.position.set(0.1, 0.08, 0.6);
  roomGroup.add(kb);

  // Mouse
  const mouse = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.28), darkMat);
  mouse.position.set(0.95, 0.07, 0.6);
  roomGroup.add(mouse);

  // Pen cup / small objects
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.35, 8), darkMat);
  cup.position.set(2.5, 0.24, 0.0);
  roomGroup.add(cup);

  // Book stack
  for (let i = 0; i < 3; i++) {
    const bookMat = new THREE.MeshStandardMaterial({ color: [0x263c70, 0x2d2a24, 0x0086bb][i], roughness: 0.9 });
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05 + i * 0.01, 0.4), bookMat);
    book.position.set(-2.5, 0.1 + i * 0.06, 0.2);
    book.rotation.y = (i - 1) * 0.05;
    roomGroup.add(book);
  }

  // Cyan accent LED strip
  const ledGeom = new THREE.BoxGeometry(5.8, 0.02, 0.04);
  const led = new THREE.Mesh(ledGeom, glowMat);
  led.position.set(0, -0.04, -1.1);
  roomGroup.add(led);

  // Small floating hologram (avatar proxy - glowing sphere above desk)
  const hologramGroup = new THREE.Group();
  hologramGroup.position.set(0, 3.5, -1);
  scene.add(hologramGroup);

  const innerSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 32, 32),
    new THREE.MeshStandardMaterial({ color: 0x34bfff, emissive: 0x003366, emissiveIntensity: 0.6, metalness: 0.9, roughness: 0.1, transparent: true, opacity: 0.85 })
  );
  hologramGroup.add(innerSphere);

  const outerWire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.72, 1),
    new THREE.MeshBasicMaterial({ color: 0x34bfff, wireframe: true, transparent: true, opacity: 0.25 })
  );
  hologramGroup.add(outerWire);

  // Floating ring
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.0, 0.01, 8, 80),
    new THREE.MeshStandardMaterial({ color: 0x34bfff, emissive: 0x34bfff, emissiveIntensity: 1.5, transparent: true, opacity: 0.6 })
  );
  ring.rotation.x = Math.PI / 2;
  hologramGroup.add(ring);

  // Floating lab particles
  const particleCount = 600;
  const pPos = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    pPos[i*3]   = (Math.random() - 0.5) * 14;
    pPos[i*3+1] = (Math.random() - 0.5) * 8 + 2;
    pPos[i*3+2] = (Math.random() - 0.5) * 10;
  }
  const pGeom = new THREE.BufferGeometry();
  pGeom.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const pMesh = new THREE.Points(pGeom, new THREE.PointsMaterial({
    size: 0.04, color: 0x34bfff, transparent: true, opacity: 0.5,
    sizeAttenuation: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  scene.add(pMesh);

  // ── Dark Plane Overlay ───────────────────────────────────────────────────
  const darkScene  = new THREE.Scene();
  const darkCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const darkMesh   = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      vertexShader:   DARK_VERT,
      fragmentShader: DARK_FRAG,
      transparent:    true,
      depthTest:      false,
      uniforms: {
        uTexture:      { value: rt.texture },
        uVignetteColor: { value: new THREE.Color(0x000f3d) },
        uRectCenter:   { value: new THREE.Vector2(0.5, 0.5) },
        uRectSize:     { value: new THREE.Vector2(0.9, 0.85) },
        uRadius:       { value: 0.05 },
        uAspect:       { value: W / H },
        uOpacity:      { value: 0.0 },
      },
    })
  );
  darkScene.add(darkMesh);

  // ── Mouse parallax ───────────────────────────────────────────────────────
  const cursor = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  const PARALLAX = 0.35;

  const onMouse = (e) => {
    target.x = (e.clientX / window.innerWidth  - 0.5) * PARALLAX;
    target.y = (e.clientY / window.innerHeight - 0.5) * PARALLAX * -1;
  };
  window.addEventListener("mousemove", onMouse);

  // ── Scroll state ─────────────────────────────────────────────────────────
  let scrollPct  = 0;
  let gridOpacity = 0;

  // ── Camera waypoints ─────────────────────────────────────────────────────
  // 0 = hero, 1 = about, 2 = contact
  const CAM_WAYPOINTS = [
    { pos: [0, 3.5, 11], lookAt: [0, 0.5, 0] },   // hero
    { pos: [0, 2.8, 9.5], lookAt: [0, 0.2, 0] },   // about
    { pos: [0.5, 4.0, 12], lookAt: [0, 0.5, 0] },  // contact
  ];
  const camPos = { x: CAM_WAYPOINTS[0].pos[0], y: CAM_WAYPOINTS[0].pos[1], z: CAM_WAYPOINTS[0].pos[2] };
  const camLook = { x: CAM_WAYPOINTS[0].lookAt[0], y: CAM_WAYPOINTS[0].lookAt[1], z: CAM_WAYPOINTS[0].lookAt[2] };

  // ── Chair scroll rotation (matches original) ─────────────────────────────
  let chairScrollRot = 0;

  // ── Render loop ──────────────────────────────────────────────────────────
  const clock = new THREE.Clock();
  let raf;
  const lookAtVec = new THREE.Vector3();

  const tick = () => {
    raf = requestAnimationFrame(tick);
    const t = clock.getElapsedTime();

    // Smooth mouse
    cursor.x += (target.x - cursor.x) * 0.05;
    cursor.y += (target.y - cursor.y) * 0.05;

    // Parallax group
    parallaxGroup.position.x += (cursor.x - parallaxGroup.position.x) * 0.08;
    parallaxGroup.position.y += (cursor.y - parallaxGroup.position.y) * 0.08;

    // Grid time
    gridMat.uniforms.uTime.value = t;
    gridMat.uniforms.uOpacity.value += (gridOpacity - gridMat.uniforms.uOpacity.value) * 0.05;

    // Hologram animation
    innerSphere.rotation.y = t * 0.4;
    outerWire.rotation.x   = t * 0.2;
    outerWire.rotation.y   = t * 0.35;
    hologramGroup.position.y = 3.5 + Math.sin(t * 0.8) * 0.12;
    ring.rotation.z = t * 0.5;

    // Particles drift
    pMesh.rotation.y = t * 0.01;

    // Light pulse
    ptCyan.intensity   = 20 + Math.sin(t * 1.2) * 4;
    ptOrange.intensity = 12 + Math.sin(t * 0.8 + 1) * 3;

    // Camera lerp
    camera.position.x += (camPos.x - camera.position.x) * 0.04;
    camera.position.y += (camPos.y - camera.position.y) * 0.04;
    camera.position.z += (camPos.z - camera.position.z) * 0.04;
    lookAtVec.x += (camLook.x - lookAtVec.x) * 0.04;
    lookAtVec.y += (camLook.y - lookAtVec.y) * 0.04;
    lookAtVec.z += (camLook.z - lookAtVec.z) * 0.04;
    camera.lookAt(lookAtVec);

    // Render to RT then overlay dark plane
    renderer.setRenderTarget(rt);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);

    if (darkMesh.material.uniforms.uOpacity.value > 0.01) {
      renderer.render(darkScene, darkCamera);
    } else {
      renderer.render(scene, camera);
    }
  };

  tick();

  // ── External update fn ───────────────────────────────────────────────────
  const updateScroll = (pct, aboutPct, contactPct) => {
    scrollPct = pct;
    gridOpacity = Math.min(1, aboutPct * 2.5);
    gridMat.uniforms.uProgress.value = aboutPct;
    gridMat.uniforms.uOpacity.value   = gridOpacity;

    // Camera waypoint blend
    if (contactPct > 0) {
      const w = Math.min(contactPct * 2, 1);
      camPos.x = THREE.MathUtils.lerp(CAM_WAYPOINTS[1].pos[0], CAM_WAYPOINTS[2].pos[0], w);
      camPos.y = THREE.MathUtils.lerp(CAM_WAYPOINTS[1].pos[1], CAM_WAYPOINTS[2].pos[1], w);
      camPos.z = THREE.MathUtils.lerp(CAM_WAYPOINTS[1].pos[2], CAM_WAYPOINTS[2].pos[2], w);
    } else if (aboutPct > 0) {
      const w = Math.min(aboutPct * 2, 1);
      camPos.x = THREE.MathUtils.lerp(CAM_WAYPOINTS[0].pos[0], CAM_WAYPOINTS[1].pos[0], w);
      camPos.y = THREE.MathUtils.lerp(CAM_WAYPOINTS[0].pos[1], CAM_WAYPOINTS[1].pos[1], w);
      camPos.z = THREE.MathUtils.lerp(CAM_WAYPOINTS[0].pos[2], CAM_WAYPOINTS[1].pos[2], w);
    } else {
      camPos.x = CAM_WAYPOINTS[0].pos[0];
      camPos.y = CAM_WAYPOINTS[0].pos[1];
      camPos.z = CAM_WAYPOINTS[0].pos[2];
    }

    // Dark overlay for transitions
    const transitionStrength = Math.max(0, Math.min(1, (pct - 0.15) * 5));
    darkMesh.material.uniforms.uOpacity.value = transitionStrength * 0.7;
  };

  // ── Resize ───────────────────────────────────────────────────────────────
  const onResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    rt.setSize(w, h);
    darkMesh.material.uniforms.uAspect.value = w / h;
  };
  window.addEventListener("resize", onResize);

  return {
    updateScroll,
    destroy: () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("resize",    onResize);
      renderer.dispose();
      rt.dispose();
    },
  };
}

// ── Components ────────────────────────────────────────────────────────────────
function Preloader({ onDone }) {
  const [count, setCount] = useState(0);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let current = 0;
    const total = 100;
    const duration = 1800;
    const stepTime = duration / total;

    const iv = setInterval(() => {
      current += 1;
      setCount(current);
      if (current >= total) {
        clearInterval(iv);
        setTimeout(() => {
          setHidden(true);
          setTimeout(onDone, 650);
        }, 200);
      }
    }, stepTime);

    return () => clearInterval(iv);
  }, [onDone]);

  return (
    <div id="preloader" className={hidden ? "hidden" : ""}>
      <div className="progress-bar" style={{ width: `${count}%` }} />
      <div className="count">{String(count).padStart(2, "0")}</div>
    </div>
  );
}

function Banner({ text, animated = true }) {
  const repeated = Array(6).fill(null);
  return (
    <div className="banner">
      <div className="banner-track" style={{ animationPlayState: animated ? "running" : "paused" }}>
        {repeated.map((_, i) => (
          <span key={i} className="banner-text">
            {text}<span className="banner-dot">◆</span>
          </span>
        ))}
        {repeated.map((_, i) => (
          <span key={`b${i}`} className="banner-text">
            {text}<span className="banner-dot">◆</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function Header({ onContactClick }) {
  return (
    <header id="header">
      <div className="logo" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>KL</div>
      <nav className="nav-right">
        <a href="#projects" className="nav-link">Work</a>
        <a href="#contact" className="nav-link">Contact</a>
        <button className="btn-contact" onClick={onContactClick}>
          Get in touch
        </button>
      </nav>
    </header>
  );
}

function HeroSection({ ready }) {
  return (
    <section id="hero">
      <h1
        className="hero-name"
        style={{
          opacity: ready ? 1 : 0,
          transform: ready ? "none" : "translateY(20px)",
          transition: "opacity 1s ease 0.3s, transform 1s ease 0.3s",
        }}
      >
        {CONTENT.firstName}
        <br />
        Loun.
      </h1>

      <div
        className="hero-banner-wrap"
        style={{
          opacity: ready ? 1 : 0,
          transition: "opacity 0.8s ease 0.9s",
        }}
      >
        <Banner text={CONTENT.role} />
      </div>

      <div className="scroll-icon">
        <span>Scroll</span>
        <div className="scroll-line" />
      </div>
    </section>
  );
}

function AboutSection({ scrollPct }) {
  return (
    <section id="about" style={{ background: "transparent", minHeight: "100vh" }}>
      <div className="about-grid">
        {/* Details box */}
        <div className="glass-box reveal" style={{ transitionDelay: "0s" }}>
          <div className="box-label">About</div>
          <div className="box-title">{CONTENT.firstName}<br /><span style={{ color: "rgba(255,255,255,0.4)" }}>{CONTENT.location}</span></div>
          <p className="box-text">{CONTENT.about}</p>
        </div>

        {/* Services box */}
        <div className="glass-box reveal" style={{ transitionDelay: "0.12s" }}>
          <div className="box-label">Services</div>
          <ul className="services-list">
            {CONTENT.services.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>

        {/* Experience box */}
        <div className="glass-box reveal" style={{ transitionDelay: "0.24s" }}>
          <div className="box-label">Experience</div>
          <div className="box-title">Software Engineer</div>
          <p className="box-text" style={{ marginBottom: 12 }}>
            <span style={{ color: "var(--cyan)" }}>FirstBank</span>
            <span style={{ color: "rgba(255,255,255,0.3)" }}> · 2024 — Present</span>
          </p>
          <p className="box-text">
            Develop and support Java-based backend services in a financial environment.
            Bridging mainframe COBOL workflows with modern Spring Boot microservices.
          </p>
        </div>

        {/* Education box */}
        <div className="glass-box reveal" style={{ transitionDelay: "0.36s" }}>
          <div className="box-label">Education</div>
          <div className="box-title">Pomona College</div>
          <p className="box-text" style={{ marginBottom: 12 }}>
            <span style={{ color: "var(--cyan)" }}>B.A. Computer Science & Mathematics</span>
            <span style={{ color: "rgba(255,255,255,0.3)" }}> · 2020 — 2024</span>
          </p>
          <p className="box-text">
            Data structures, algorithms, machine learning, computational statistics, and applied mathematics.
          </p>
        </div>
      </div>

      {/* Large scroll percentage counter (like original) */}
      <div className="progress-count">{Math.round(scrollPct * 100)}</div>
    </section>
  );
}

function ProjectsSection() {
  return (
    <section id="projects">
      <div className="section-label">Selected Work</div>

      <div style={{ marginBottom: 32 }}>
        <Banner text="Projects · Portfolio · Engineering" animated />
      </div>

      <div className="projects-grid">
        {CONTENT.projects.map((p, i) => (
          <div key={p.name} className="project-card reveal" style={{ transitionDelay: `${i * 0.08}s` }}>
            <div className="card-num">{String(i + 1).padStart(2, "0")}</div>
            <h3 className="card-name">{p.name}</h3>
            <p className="card-desc">{p.desc}</p>
            <div>
              {p.tech.map((t) => (
                <span key={t} className="tag">{t}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ContactSection() {
  return (
    <>
      <section id="contact">
        <h2 className="contact-title">
          Let's work<br />
          <span className="highlight">together.</span>
        </h2>

        <div className="contact-links">
          {[
            { label: "Email",    href: `mailto:${CONTENT.contact.email}`,                  val: CONTENT.contact.email },
            { label: "GitHub",   href: `https://${CONTENT.contact.github}`,                val: CONTENT.contact.github },
            { label: "LinkedIn", href: `https://${CONTENT.contact.linkedin}`,              val: CONTENT.contact.linkedin },
          ].map(({ label, href, val }) => (
            <a key={label} className="contact-link" href={href} target="_blank" rel="noreferrer">
              <span>{label}</span>
              <span style={{ color: "rgba(255,255,255,0.3)" }}>·</span>
              <span style={{ fontSize: 11, color: "var(--cyan)", fontWeight: 500 }}>{val}</span>
              <span className="link-arrow">↗</span>
            </a>
          ))}
        </div>
      </section>

      <footer id="footer">
        <span>© 2025 Kevin Loun</span>
        <span>Built with React · Three.js</span>
      </footer>
    </>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const canvasRef = useRef(null);
  const sceneRef  = useRef(null);
  const lenisRef  = useRef(null);

  const [ready, setReady]   = useState(false);
  const [scrollPct, setScrollPct] = useState(0);

  // Preloader done → start everything
  const onPreloaderDone = useCallback(() => {
    setReady(true);
  }, []);

  // Boot Three.js scene
  useEffect(() => {
    if (!canvasRef.current) return;
    sceneRef.current = initScene(canvasRef.current);
    return () => sceneRef.current?.destroy();
  }, []);

  // Lenis smooth scroll + scroll tracking
  useEffect(() => {
    if (!ready) return;

    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenisRef.current = lenis;

    const onRaf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(onRaf);
    };
    requestAnimationFrame(onRaf);

    lenis.on("scroll", ({ progress }) => {
      // Calculate per-section scroll progress
      const docH   = document.body.scrollHeight - window.innerHeight;
      const scrollY = progress * docH;

      const heroH    = document.getElementById("hero")?.offsetHeight    ?? window.innerHeight;
      const aboutEl  = document.getElementById("about");
      const aboutTop = aboutEl ? aboutEl.offsetTop : heroH;
      const aboutH   = aboutEl?.offsetHeight ?? window.innerHeight;
      const contactEl  = document.getElementById("contact");
      const contactTop = contactEl ? contactEl.offsetTop : 0;

      const aboutPct   = Math.max(0, Math.min(1, (scrollY - aboutTop + window.innerHeight * 0.3) / aboutH));
      const contactPct = Math.max(0, Math.min(1, (scrollY - contactTop + window.innerHeight * 0.5) / (window.innerHeight * 0.8)));

      setScrollPct(progress);
      sceneRef.current?.updateScroll(progress, aboutPct, contactPct);
    });

    // IntersectionObserver for reveals
    const reveals = document.querySelectorAll(".reveal, .reveal-clip");
    const obs = new IntersectionObserver(
      (entries) => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("visible"); }),
      { threshold: 0.1 }
    );
    reveals.forEach(el => obs.observe(el));

    return () => {
      lenis.destroy();
      obs.disconnect();
    };
  }, [ready]);

  const scrollToContact = useCallback(() => {
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  return (
    <>
      {/* Google Fonts */}
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Urbanist:wght@400;500;700;900&display=swap');`}</style>

      <Preloader onDone={onPreloaderDone} />

      {/* Fixed Three.js canvas */}
      <canvas
        ref={canvasRef}
        style={{
          position: "fixed",
          top: 0, left: 0,
          width: "100vw", height: "100vh",
          zIndex: -1,
          display: "block",
        }}
      />

      {ready && (
        <>
          <Header onContactClick={scrollToContact} />

          <main>
            <HeroSection ready={ready} />
            <AboutSection scrollPct={scrollPct} />
            <ProjectsSection />
            <ContactSection />
          </main>
        </>
      )}
    </>
  );
}
