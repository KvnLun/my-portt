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

// ── GLSL shaders (exact from davidhckh/portfolio-2025) ────────────────────────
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
const isPortrait = () => window.innerWidth < window.innerHeight || window.innerWidth < 840;
const clamp01    = (v) => Math.max(0, Math.min(1, v));

// Exact camera waypoints from davidhckh/portfolio-2025 camera.ts
function getCameraWaypoints() {
  const portrait = isPortrait();
  return {
    hero:    { p: new THREE.Vector3(0, portrait ? 8.2  : 6,    portrait ? 16   : 10   ), t: new THREE.Vector3(0, portrait ? 5.2  : 3,   0) },
    about:   { p: new THREE.Vector3(0, portrait ? 4.75 : 4.5,  portrait ? 19.5 : 15.5 ), t: new THREE.Vector3(0, portrait ? 0.8  : 2.2, 6) },
    contact: { p: new THREE.Vector3(0, portrait ? -8   : -8.5, portrait ? 12   : 9    ), t: new THREE.Vector3(0, portrait ? -9.4 : -10.5, 0) },
  };
}

// ── Three.js Scene ────────────────────────────────────────────────────────────
function initScene(canvas, onLoad) {
  const W = window.innerWidth, H = window.innerHeight;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(W, H);
  renderer.setClearColor(0xf5efe6, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene    = new THREE.Scene();
  const camera   = new THREE.PerspectiveCamera(38, W / H, 0.1, 200);
  const parallaxGroup = new THREE.Group();
  parallaxGroup.add(camera);
  scene.add(parallaxGroup);

  // ── Textures ──────────────────────────────────────────────────────────────
  const txLoader = new THREE.TextureLoader();
  const tex = (path, flipY = true) => {
    const t = txLoader.load(path);
    t.colorSpace = THREE.SRGBColorSpace;
    t.flipY = flipY;
    return t;
  };
  // flipY:false for baked room/contact textures (matches original getRoomMaterial / getContactMaterial)
  const roomMat    = new THREE.MeshBasicMaterial({ map: tex("/textures/room.webp",    false) });
  const contactMat = new THREE.MeshBasicMaterial({ map: tex("/textures/contact.webp", false) });
  const mcMats = {
    black: new THREE.MeshMatcapMaterial({ matcap: tex("/textures/matcap-black.webp") }),
    gray:  new THREE.MeshMatcapMaterial({ matcap: tex("/textures/matcap-gray.webp")  }),
    skin:  new THREE.MeshMatcapMaterial({ matcap: tex("/textures/matcap-skin.webp")  }),
    white: new THREE.MeshMatcapMaterial({ matcap: tex("/textures/matcap-white.webp") }),
  };

  // ── Groups ────────────────────────────────────────────────────────────────
  const roomGroup    = new THREE.Group();
  const avatarGroup  = new THREE.Group();  // separate from room, same as original
  const labGroup     = new THREE.Group();
  const contactGroup = new THREE.Group();

  // Contact: exact position/rotation from contact/index.ts
  contactGroup.position.set(1, -13, 0);
  contactGroup.rotation.set(0, -0.8, 0);

  // Lab: sits at z=6 (the "about" anchor point for avatar/grid)
  labGroup.position.set(0, 0, 6);

  scene.add(roomGroup, avatarGroup, labGroup, contactGroup);

  // chairScrollRotation: external Euler that the tick copies to the chair mesh
  const chairScrollRotation = new THREE.Euler(0, 0, 0);
  let chairMesh = null;

  // ── GLTF loading ──────────────────────────────────────────────────────────
  let loaded = 0;
  const total = 4;
  const checkLoaded = () => { if (++loaded >= total) onLoad?.(); };
  const gltf = new GLTFLoader();

  // Room — MeshBasicMaterial + room.webp (flipY:false), matching getRoomMaterial()
  gltf.load("/models/room.glb", (g) => {
    g.scene.traverse((child) => {
      if (!child.isMesh) return;
      child.frustumCulled = false;
      child.material = roomMat;
      if (child.name === "chair") chairMesh = child;
    });
    roomGroup.add(g.scene);
    checkLoaded();
  }, undefined, () => checkLoaded());

  // Avatar — matcap by mesh name (black/gray/skin/white), exact match to assignMatcap()
  gltf.load("/models/avatar.glb", (g) => {
    g.scene.traverse((child) => {
      if (!child.isMesh) return;
      child.frustumCulled = false;
      const n = child.name.toLowerCase();
      child.renderOrder = (n === "face") ? 25 : 24;
      if      (n === "black") child.material = mcMats.black;
      else if (n === "gray")  child.material = mcMats.gray;
      else if (n === "skin")  child.material = mcMats.skin;
      else if (n === "white") child.material = mcMats.white;
      else                    child.material = mcMats.gray;
    });
    avatarGroup.add(g.scene);
    checkLoaded();
  }, undefined, () => checkLoaded());

  // Lab — simple holographic material (lab has sub-objects in original)
  gltf.load("/models/lab.glb", (g) => {
    g.scene.traverse((child) => {
      if (!child.isMesh) return;
      child.frustumCulled = false;
      child.material = new THREE.MeshStandardMaterial({
        color: 0x0086bb, emissive: 0x003366, emissiveIntensity: 1.2,
        metalness: 0.85, roughness: 0.1,
      });
    });
    labGroup.add(g.scene);
    checkLoaded();
  }, undefined, () => checkLoaded());

  // Contact — MeshBasicMaterial + contact.webp, exact match to getContactMaterial()
  gltf.load("/models/contact.glb", (g) => {
    g.scene.traverse((child) => {
      if (!child.isMesh) return;
      child.frustumCulled = false;
      child.material = contactMat;
    });
    contactGroup.add(g.scene);
    checkLoaded();
  }, undefined, () => checkLoaded());

  // ── Grid floor (exact colors from gridFloor/index.ts) ─────────────────────
  // uColor: #0157A0, uLineColor: #34BCFD — grid lives at lab position
  const gridGeom = new THREE.PlaneGeometry(18, 18, 18, 18);
  gridGeom.rotateX(-Math.PI / 2);
  const gridMat = new THREE.ShaderMaterial({
    vertexShader: GRID_VERT,
    fragmentShader: GRID_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    uniforms: {
      uTime:      { value: 0 },
      uProgress:  { value: 0 },
      uColor:     { value: new THREE.Color(0x0157a0) },
      uLineColor: { value: new THREE.Color(0x34bcfd) },
      uOpacity:   { value: 0.2 },
    },
  });
  const gridMesh = new THREE.Mesh(gridGeom, gridMat);
  gridMesh.frustumCulled = false;
  gridMesh.renderOrder = -100;
  gridMesh.position.set(0, -0.4, 6); // follows lab.group.position (at z=6), y=-0.4
  scene.add(gridMesh);

  // ── Lights ────────────────────────────────────────────────────────────────
  scene.add(new THREE.AmbientLight(0xfff5e8, 3));
  const ptCyan = new THREE.PointLight(0x34bfff, 0, 20);
  ptCyan.position.set(0, 1, 6);
  scene.add(ptCyan);

  // ── Camera state ──────────────────────────────────────────────────────────
  let WP = getCameraWaypoints();
  const camCur  = WP.hero.p.clone();
  const lookCur = WP.hero.t.clone();
  // "waypoints" targets animated by GSAP scrolltrigger (like original waypoints-data.ts)
  const camTarget  = WP.hero.p.clone();
  const lookTarget = WP.hero.t.clone();

  // sceneWeights: contact weight (0→1), replicates sceneWeights.contact
  const sw = { contact: 0, about: 0 };

  camera.position.copy(camCur);
  camera.lookAt(lookCur);

  // ── Mouse parallax (from camera.ts: parallax intensity=1, speed=0.6) ──────
  const mouse  = { x: 0, y: 0 };
  const mTgt   = { x: 0, y: 0 };
  const onMouse = (e) => {
    mTgt.x = (e.clientX / window.innerWidth  - 0.5) * 0.35;
    mTgt.y = (e.clientY / window.innerHeight - 0.5) * -0.2;
  };
  window.addEventListener("mousemove", onMouse);

  // ── Background color ──────────────────────────────────────────────────────
  const colBeige = new THREE.Color(0xf5efe6);
  const colNavy  = new THREE.Color(0x000f3d);
  const colCur   = colBeige.clone();

  // ── Render loop ───────────────────────────────────────────────────────────
  const clock = new THREE.Clock();
  let raf;

  const tick = () => {
    raf = requestAnimationFrame(tick);
    const t = clock.getElapsedTime();

    // Grid time
    gridMat.uniforms.uTime.value = t;

    // Mouse parallax (smooth)
    mouse.x += (mTgt.x - mouse.x) * 0.05;
    mouse.y += (mTgt.y - mouse.y) * 0.05;
    parallaxGroup.position.x += (mouse.x - parallaxGroup.position.x) * 0.08;
    parallaxGroup.position.y += (mouse.y - parallaxGroup.position.y) * 0.08;

    // Camera: lerp toward target (like original camera.ts tick)
    camCur.lerp(camTarget, 0.05);
    lookCur.lerp(lookTarget, 0.05);
    camera.position.copy(camCur);
    camera.lookAt(lookCur);

    // Chair: copy external euler (driven by GSAP scrolltrigger)
    if (chairMesh) {
      chairMesh.rotation.copy(chairScrollRotation);
    }

    // Grid opacity follows aboutProgress
    gridMat.uniforms.uOpacity.value = 0.2 + 0.8 * sw.about;
    gridMat.uniforms.uProgress.value = sw.about;
    ptCyan.intensity = sw.about * 10;

    // Background lerp
    colCur.lerpColors(colBeige, colNavy, clamp01(sw.contact * 1.5));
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
    WP = getCameraWaypoints();
  };
  window.addEventListener("resize", onResize);

  return {
    destroy: () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("resize",    onResize);
      renderer.dispose();
    },
    // Animatable refs exposed for GSAP scrolltrigger
    roomGroup,
    avatarGroup,
    labGroup,
    gridMesh,
    contactGroup,
    chairScrollRotation,
    camTarget,
    lookTarget,
    WP: () => WP,
    sw,
  };
}

// ── Setup GSAP scroll animations ─────────────────────────────────────────────
// Replicates about.ts setupInAnimation, setupScenesAnimation, and contact.ts setup
function setupScrollAnimations(refs) {
  const {
    roomGroup, avatarGroup, labGroup, chairScrollRotation,
    camTarget, lookTarget, WP, sw,
  } = refs;

  const portrait = isPortrait();

  // ── Initial positions (hero state) — from about.ts fromTo starting values ─
  if (portrait) {
    roomGroup.position.set(0, 0, 0);
    roomGroup.rotation.set(0, -2.1, 0);
    avatarGroup.position.set(0, 0, 0);
    avatarGroup.rotation.set(0, -2.1 + Math.PI / 2, 0);
  } else {
    roomGroup.position.set(2, 0, 0);
    roomGroup.rotation.set(0, -2.3, 0);
    avatarGroup.position.set(2, 0, 0);
    avatarGroup.rotation.set(0, -2.3 + Math.PI / 2, 0);
  }
  roomGroup.scale.set(1, 1, 1);
  avatarGroup.scale.set(1, 1, 1);

  // Camera starts at hero waypoint
  const wp = WP();
  camTarget.copy(wp.hero.p);
  lookTarget.copy(wp.hero.t);

  const aboutEl   = document.getElementById("about");
  const contactEl = document.getElementById("contact");
  if (!aboutEl || !contactEl) return;

  // ── About in-animation (exactly matches setupInAnimation) ─────────────────
  // trigger: about, start: "-=200px bottom" (i.e. 200px above viewport bottom), end: "top top"
  const inTl = gsap.timeline({
    scrollTrigger: {
      trigger: aboutEl,
      start: "top bottom",   // simplified: when about top enters viewport bottom
      end:   "top top",      // when about top hits viewport top
      scrub: true,
    },
  });

  // Chair rotation: y→-1.1 (power4.out feel via ease), x→-0.9, z→-1.3
  inTl.fromTo(chairScrollRotation, { y: 0 }, { y: -1.1, duration: 0.6, ease: "power4.out" }, 0);
  inTl.fromTo(chairScrollRotation, { x: 0, z: 0 }, { x: -0.9, z: -1.3, duration: 0.6, ease: "power1.out" }, 0);

  // Room scale: 1 → 0.85
  inTl.fromTo(roomGroup.scale, { x: 1, y: 1, z: 1 }, { x: 0.85, y: 0.85, z: 0.85, duration: 1, ease: "none" }, 0);

  if (portrait) {
    // Portrait room position: y 0→5.4, rotation stays y:-2.1
    inTl.fromTo(roomGroup.position, { x: 0, y: 0, z: 0 }, { x: 0, y: 5.4, z: 0, duration: 1, ease: "none" }, 0);
    inTl.fromTo(roomGroup.rotation, { x: 0, y: -2.1, z: 0 }, { x: 0, y: -2.1, z: 0, duration: 1, ease: "none" }, 0);

    // Avatar: (0,0,0)→(0,0,6), rotation y: -2.1+PI/2 → -PI
    inTl.fromTo(avatarGroup.position, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 6, duration: 1, ease: "power1.out" }, 0);
    inTl.fromTo(avatarGroup.rotation, { y: -2.1 + Math.PI / 2 }, { y: -Math.PI, duration: 1, ease: "power1.out" }, 0);
  } else {
    // Landscape room position: (2,0,0)→(4.5,5.7,0), rotation: (0,-2.3,0)→(0.1,-2.3,0.09)
    inTl.fromTo(roomGroup.position, { x: 2, y: 0, z: 0 }, { x: 4.5, y: 5.7, z: 0, duration: 1, ease: "none" }, 0);
    inTl.fromTo(roomGroup.rotation, { x: 0, y: -2.3, z: 0 }, { x: 0.1, y: -2.3, z: 0.09, duration: 1, ease: "none" }, 0);

    // Avatar: (2,0,0)→(0,0,6), rotation y: -2.3+PI/2 → -PI
    inTl.fromTo(avatarGroup.position, { x: 2, y: 0, z: 0 }, { x: 0, y: 0, z: 6, duration: 1, ease: "power1.out" }, 0);
    inTl.fromTo(avatarGroup.rotation, { y: -2.3 + Math.PI / 2 }, { y: -Math.PI, duration: 1, ease: "power1.out" }, 0);
  }

  // Camera: hero → about waypoints
  const wp2 = WP();
  inTl.fromTo(camTarget,  { x: wp2.hero.p.x, y: wp2.hero.p.y, z: wp2.hero.p.z  }, { x: wp2.about.p.x, y: wp2.about.p.y, z: wp2.about.p.z,  duration: 1, ease: "none" }, 0);
  inTl.fromTo(lookTarget, { x: wp2.hero.t.x, y: wp2.hero.t.y, z: wp2.hero.t.z  }, { x: wp2.about.t.x, y: wp2.about.t.y, z: wp2.about.t.z, duration: 1, ease: "none" }, 0);

  // About progress for grid/lighting
  inTl.fromTo(sw, { about: 0 }, { about: 1, duration: 1, ease: "none" }, 0);

  // ── About scenes animation (top→bottom of about section) ──────────────────
  // Keeps avatar rotation locked at -PI (already done above), handles scene weights
  const scenesTl = gsap.timeline({
    scrollTrigger: {
      trigger: aboutEl,
      start: "top top",
      end:   "bottom bottom",
      scrub: true,
    },
  });
  // Avatar rotation stays at -PI through about section
  scenesTl.fromTo(avatarGroup.rotation, { y: -Math.PI }, { y: -Math.PI, duration: 1, ease: "none" }, 0);

  // ── Contact in-animation ───────────────────────────────────────────────────
  // When contact section enters: camera moves to contact waypoint, bg goes dark
  const contactTl = gsap.timeline({
    scrollTrigger: {
      trigger: contactEl,
      start: "top bottom",
      end:   "bottom bottom",
      scrub: true,
    },
  });

  const wp3 = WP();
  contactTl.fromTo(camTarget,  { x: wp3.about.p.x, y: wp3.about.p.y, z: wp3.about.p.z  }, { x: wp3.contact.p.x, y: wp3.contact.p.y, z: wp3.contact.p.z,  duration: 1, ease: "none" }, 0);
  contactTl.fromTo(lookTarget, { x: wp3.about.t.x, y: wp3.about.t.y, z: wp3.about.t.z  }, { x: wp3.contact.t.x, y: wp3.contact.t.y, z: wp3.contact.t.z, duration: 1, ease: "none" }, 0);
  contactTl.fromTo(sw, { contact: 0 }, { contact: 1, duration: 1, ease: "none" }, 0);

  // Avatar moves to contact position when contact section enters
  contactTl.fromTo(avatarGroup.position, { x: 0, y: 0, z: 6 }, { x: 0, y: -13, z: 0, duration: 1, ease: "power2.in" }, 0);
  contactTl.fromTo(avatarGroup.rotation, { y: -Math.PI }, { y: -Math.PI, duration: 1, ease: "none" }, 0);

  return () => {
    inTl.scrollTrigger?.kill();
    scenesTl.scrollTrigger?.kill();
    contactTl.scrollTrigger?.kill();
    ScrollTrigger.getAll().forEach(st => st.kill());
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
        fontSize: "clamp(13px,1.4vw,17px)", fontWeight: 500,
        letterSpacing: "0.28em", textTransform: "uppercase",
        color: "rgba(255,255,255,0.35)",
      }}>Loading</span>
      <span style={{
        fontFamily: "'Courier New', monospace",
        fontSize: "clamp(90px,16vw,190px)",
        lineHeight: 1, color: "#fff", letterSpacing: "-0.04em",
      }}>{String(n).padStart(2, "0")}</span>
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
      <div style={{ display: "flex", whiteSpace: "nowrap", animation: `marquee ${speed}s linear infinite` }}>
        {[...items, ...items].map((t, i) => (
          <span key={i} style={{
            fontFamily: "'Courier New', monospace",
            fontSize: "clamp(10px,1.1vw,13px)", fontWeight: 400,
            letterSpacing: "0.18em", textTransform: "uppercase",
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
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      height: "clamp(72px,8vw,96px)",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 clamp(24px,5vw,64px)", pointerEvents: "none",
    }}>
      <a href="#" style={{ pointerEvents: "all", fontFamily: "'Urbanist', sans-serif", fontSize: 14, fontWeight: 900, letterSpacing: "0.15em", textTransform: "uppercase", color: "#2d2a24", textDecoration: "none" }}>KL</a>
      <nav style={{ pointerEvents: "all", display: "flex", alignItems: "center", gap: 32 }}>
        <a href="#projects" style={{ fontFamily: "'Urbanist', sans-serif", fontSize: 13, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#2d2a24", textDecoration: "none", opacity: 0.6 }}>Work</a>
        <a href="#contact"  style={{ fontFamily: "'Urbanist', sans-serif", fontSize: 13, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#2d2a24", textDecoration: "none", opacity: 0.6 }}>Contact</a>
        <button onClick={onContact}
          style={{ fontFamily: "'Urbanist', sans-serif", fontSize: 13, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", background: "#2d2a24", color: "#f5efe6", border: "none", borderRadius: 100, padding: "11px 26px", cursor: "pointer", transition: "background 0.2s, color 0.2s" }}
          onMouseEnter={e => { e.currentTarget.style.background="#34bfff"; e.currentTarget.style.color="#fff"; }}
          onMouseLeave={e => { e.currentTarget.style.background="#2d2a24"; e.currentTarget.style.color="#f5efe6"; }}>
          Get in touch
        </button>
      </nav>
    </header>
  );
}

function HeroSection({ ready }) {
  return (
    <section id="hero" style={{
      height: "100svh", position: "relative",
      display: "flex", flexDirection: "column", justifyContent: "flex-end",
      padding: "0 clamp(24px,5vw,64px) clamp(48px,7vw,80px)",
      pointerEvents: "none",
    }}>
      <h1 id="hero-content-inner" style={{
        fontFamily: "'Urbanist', sans-serif",
        fontSize: "clamp(72px,13vw,200px)", fontWeight: 900,
        lineHeight: 0.9, letterSpacing: "-0.04em",
        color: "#2d2a24", margin: 0,
        opacity: ready ? 1 : 0,
        transform: ready ? "none" : "translateY(30px)",
        transition: "opacity 1s cubic-bezier(0.16,1,0.3,1) 0.2s, transform 1s cubic-bezier(0.16,1,0.3,1) 0.2s",
      }}>
        {P.first}<br />Loun.
      </h1>

      {/* Rotated banner — bottom right, -5° exactly as original */}
      <div style={{
        position: "absolute", bottom: "clamp(48px,7vw,80px)", right: "clamp(24px,5vw,64px)",
        transform: "rotate(-5deg)", transformOrigin: "right bottom",
        opacity: ready ? 1 : 0, transition: "opacity 0.8s ease 0.9s",
        pointerEvents: "all",
      }}>
        <Banner text={P.role} />
      </div>

      <div style={{
        position: "absolute", bottom: 24, left: "50%", transform: "translateX(-50%)",
        display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
        opacity: ready ? 0.35 : 0, transition: "opacity 1s ease 1.6s",
      }}>
        <span style={{ fontFamily: "'Urbanist', sans-serif", fontSize: 10, letterSpacing: "0.22em", textTransform: "uppercase", color: "#2d2a24" }}>scroll</span>
        <div style={{ width: 1, height: 40, background: "linear-gradient(to bottom, #2d2a24, transparent)", animation: "slideDown 1.8s ease-in-out infinite" }} />
      </div>
    </section>
  );
}

// About: 250svh — the camera pans through the 3D room for the full duration.
// HTML overlay is sticky at the bottom of the viewport during the scroll.
function AboutSection() {
  return (
    <section id="about" style={{ position: "relative", height: "250svh" }}>
      <div style={{
        position: "sticky", top: 0, height: "100svh",
        display: "flex", flexDirection: "column", justifyContent: "flex-end",
        padding: "0 clamp(24px,5vw,64px) clamp(48px,7vw,80px)",
        pointerEvents: "none",
      }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
          gap: 14, maxWidth: 820,
          pointerEvents: "all",
        }}>
          <div className="reveal" style={{
            background: "rgba(0,36,116,0.07)", border: "1px solid rgba(52,191,255,0.3)",
            borderRadius: 10, padding: "22px 26px", backdropFilter: "blur(10px)",
          }}>
            <p style={{ fontFamily: "'Urbanist', sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: "0.22em", textTransform: "uppercase", color: "#0086bb", marginBottom: 12 }}>About</p>
            <h3 style={{ fontFamily: "'Urbanist', sans-serif", fontSize: "clamp(20px,2.8vw,28px)", fontWeight: 900, lineHeight: 1.1, letterSpacing: "-0.02em", color: "#2d2a24", marginBottom: 8 }}>
              {P.first}<br />
              <span style={{ color: "#5f5646", fontWeight: 500, fontSize: "0.52em" }}>{P.location}</span>
            </h3>
            <p style={{ fontFamily: "'Urbanist', sans-serif", fontSize: 13.5, color: "#5f5646", lineHeight: 1.75 }}>{P.about}</p>
          </div>
          <div className="reveal" style={{
            background: "rgba(0,36,116,0.07)", border: "1px solid rgba(52,191,255,0.3)",
            borderRadius: 10, padding: "22px 26px", backdropFilter: "blur(10px)",
            transitionDelay: "0.1s",
          }}>
            <p style={{ fontFamily: "'Urbanist', sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: "0.22em", textTransform: "uppercase", color: "#0086bb", marginBottom: 12 }}>Services</p>
            <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
              {P.services.map((s) => (
                <li key={s} style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: "'Urbanist', sans-serif", fontSize: 14, fontWeight: 600, color: "#2d2a24" }}>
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
    <section id="projects" style={{ background: "#f5efe6", padding: "clamp(80px,10vw,120px) clamp(24px,5vw,64px)", position: "relative" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 48 }}>
        <div style={{ height: 1, flex: 1, background: "rgb(223,209,188)" }} />
        <span style={{ fontFamily: "'Courier New', monospace", fontSize: 10, letterSpacing: "0.22em", textTransform: "uppercase", color: "#5f5646" }}>Selected Work</span>
        <div style={{ height: 1, flex: 1, background: "rgb(223,209,188)" }} />
      </div>
      <div style={{ marginBottom: 40, overflow: "hidden" }}>
        <Banner text="Projects · Portfolio · Engineering" speed={18} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%,300px),1fr))", gap: 2 }}>
        {P.projects.map((proj, i) => (
          <article key={proj.name} className="reveal" style={{ transitionDelay: `${i * 0.07}s` }}>
            <div
              style={{ background: "#fff", border: "1px solid rgb(233,222,208)", padding: "32px 28px", position: "relative", overflow: "hidden", height: "100%", cursor: "default", transition: "background 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.background = "#f5efe6"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "#fff"; }}
            >
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: proj.accent }} />
              <div style={{ fontFamily: "'Courier New', monospace", fontSize: 11, color: "#bbb", letterSpacing: "0.1em", marginBottom: 18 }}>{String(i + 1).padStart(2, "0")}</div>
              <h3 style={{ fontFamily: "'Urbanist', sans-serif", fontSize: "clamp(20px,2.5vw,26px)", fontWeight: 900, lineHeight: 1.1, letterSpacing: "-0.02em", color: "#2d2a24", marginBottom: 12 }}>{proj.name}</h3>
              <p style={{ fontFamily: "'Urbanist', sans-serif", fontSize: 13.5, color: "#5f5646", lineHeight: 1.75, marginBottom: 20 }}>{proj.desc}</p>
              <div>
                {proj.tech.map((t) => (
                  <span key={t} style={{ display: "inline-block", padding: "4px 12px", border: `1px solid ${proj.accent}55`, borderRadius: 100, fontSize: 11, fontWeight: 700, letterSpacing: "0.06em", color: proj.accent, background: `${proj.accent}10`, marginRight: 6, marginBottom: 6, fontFamily: "'Urbanist', sans-serif" }}>{t}</span>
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
    { label: "Email",    href: `mailto:${P.contact.email}`,     val: P.contact.email },
    { label: "GitHub",   href: `https://${P.contact.github}`,   val: P.contact.github },
    { label: "LinkedIn", href: `https://${P.contact.linkedin}`, val: P.contact.linkedin },
  ];
  return (
    <>
      <section id="contact" style={{
        background: "transparent",
        padding: "clamp(80px,10vw,140px) clamp(24px,5vw,64px) clamp(60px,8vw,100px)",
        minHeight: "70vh", display: "flex", flexDirection: "column", justifyContent: "center",
      }}>
        <div style={{ fontFamily: "'Courier New', monospace", fontSize: 10, letterSpacing: "0.28em", textTransform: "uppercase", color: "rgba(255,255,255,0.28)", marginBottom: 40 }}>
          Let's connect
        </div>
        <h2 className="reveal" style={{ fontFamily: "'Urbanist', sans-serif", fontSize: "clamp(52px,10vw,150px)", fontWeight: 900, lineHeight: 0.92, letterSpacing: "-0.04em", color: "#fff", marginBottom: 64, maxWidth: 900 }}>
          Let's work<br /><span style={{ color: "#34bfff" }}>together.</span>
        </h2>
        <div className="reveal" style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          {links.map(({ label, href, val }) => (
            <a key={label} href={href} target="_blank" rel="noreferrer"
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 26px", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 100, fontFamily: "'Urbanist', sans-serif", fontSize: 13, fontWeight: 600, letterSpacing: "0.06em", color: "rgba(255,255,255,0.6)", textDecoration: "none", textTransform: "uppercase", transition: "border-color 0.2s,color 0.2s,background 0.2s,transform 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor="#34bfff"; e.currentTarget.style.color="#34bfff"; e.currentTarget.style.background="rgba(52,191,255,0.06)"; e.currentTarget.style.transform="translateY(-2px)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.12)"; e.currentTarget.style.color="rgba(255,255,255,0.6)"; e.currentTarget.style.background="transparent"; e.currentTarget.style.transform=""; }}>
              <span>{label}</span>
              <span style={{ opacity: 0.25, fontSize: 12 }}>·</span>
              <span style={{ color: "#34bfff", fontSize: 11, fontWeight: 500 }}>{val}</span>
              <span style={{ fontSize: 14, opacity: 0.45 }}>↗</span>
            </a>
          ))}
        </div>
      </section>
      <footer style={{ background: "transparent", borderTop: "1px solid rgba(255,255,255,0.05)", padding: "20px clamp(24px,5vw,64px)", display: "flex", justifyContent: "space-between", fontFamily: "'Urbanist', sans-serif", fontSize: 12, letterSpacing: "0.06em", color: "rgba(255,255,255,0.2)" }}>
        <span>© 2025 Kevin Loun</span>
        <span>React · Three.js · GLB</span>
      </footer>
    </>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const canvasRef    = useRef(null);
  const sceneRef     = useRef(null);
  const scrollKillFn = useRef(null);
  const [ready, setReady] = useState(false);

  const onPreloaderDone = useCallback(() => setReady(true), []);

  // Init Three.js before ready (models stream in during preloader)
  useEffect(() => {
    if (!canvasRef.current) return;
    sceneRef.current = initScene(canvasRef.current, () => {});
    return () => sceneRef.current?.destroy();
  }, []);

  // Once preloader finishes, set up Lenis + GSAP ScrollTrigger animations
  useEffect(() => {
    if (!ready || !sceneRef.current) return;

    // Lenis smooth scroll (lerp: 0.08 matching original)
    const lenis = new Lenis({ lerp: 0.08, smoothWheel: true });
    let rafId;
    const loop = (t) => { lenis.raf(t); rafId = requestAnimationFrame(loop); };
    rafId = requestAnimationFrame(loop);

    // GSAP ScrollTrigger needs Lenis to drive it
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);

    // Set up scroll-driven Three.js animations
    scrollKillFn.current = setupScrollAnimations(sceneRef.current);

    // Scroll reveal for HTML elements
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
      scrollKillFn.current?.();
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
