import { useEffect, useRef } from "react";
import * as THREE from "three";

const COLORS = {
  twilight:  new THREE.Color("#03045E"),
  teal:      new THREE.Color("#0077B6"),
  turquoise: new THREE.Color("#00B4D8"),
  frost:     new THREE.Color("#90E0EF"),
  ice:       new THREE.Color("#CAF0F8"),
};

export default function OceanScene() {
  const containerRef = useRef(null);
  const mouseRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(COLORS.twilight.getHex(), 0.045);

    const camera = new THREE.PerspectiveCamera(
      55,
      container.clientWidth / container.clientHeight,
      0.1,
      200
    );
    camera.position.set(0, 4, 14);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // --- Lighting ----------------------------------------------------------
    const ambient = new THREE.AmbientLight(COLORS.frost.getHex(), 0.5);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(COLORS.ice.getHex(), 1.1);
    keyLight.position.set(6, 10, 4);
    scene.add(keyLight);

    const fillLight = new THREE.PointLight(COLORS.turquoise.getHex(), 1.4, 60);
    fillLight.position.set(-5, 6, 8);
    scene.add(fillLight);

    // --- Ocean Wave Plane --------------------------------------------------
    const SEGMENTS = 96;
    const oceanGeo = new THREE.PlaneGeometry(40, 40, SEGMENTS, SEGMENTS);
    oceanGeo.rotateX(-Math.PI / 2);

    const oceanMat = new THREE.MeshStandardMaterial({
      color: COLORS.teal,
      emissive: COLORS.twilight,
      emissiveIntensity: 0.35,
      metalness: 0.4,
      roughness: 0.55,
      flatShading: true,
      transparent: true,
      opacity: 0.92,
    });

    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    ocean.position.y = -2.2;
    scene.add(ocean);

    // Wireframe overlay for that "data viz" / interactive feel
    const wireGeo = new THREE.PlaneGeometry(40, 40, SEGMENTS / 2, SEGMENTS / 2);
    wireGeo.rotateX(-Math.PI / 2);
    const wireMat = new THREE.MeshBasicMaterial({
      color: COLORS.frost,
      wireframe: true,
      transparent: true,
      opacity: 0.18,
    });
    const wireframe = new THREE.Mesh(wireGeo, wireMat);
    wireframe.position.y = -2.15;
    scene.add(wireframe);

    // Cache base positions so wave displacement is non-destructive.
    const basePositions = oceanGeo.attributes.position.array.slice();
    const wireBasePositions = wireGeo.attributes.position.array.slice();

    // --- Floating Particles ------------------------------------------------
    const PARTICLE_COUNT = 380;
    const particlesGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const speeds = new Float32Array(PARTICLE_COUNT);
    const offsets = new Float32Array(PARTICLE_COUNT);
    const sizes = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * 30;
      positions[i * 3 + 1] = Math.random() * 8 + 0.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
      speeds[i]   = 0.15 + Math.random() * 0.5;
      offsets[i]  = Math.random() * Math.PI * 2;
      sizes[i]    = 0.05 + Math.random() * 0.12;
    }
    particlesGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    // Circular sprite texture so points look like glowing orbs.
    const orbCanvas = document.createElement("canvas");
    orbCanvas.width = 64;
    orbCanvas.height = 64;
    const ctx = orbCanvas.getContext("2d");
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0,    "rgba(202, 240, 248, 1)");
    grad.addColorStop(0.4,  "rgba(144, 224, 239, 0.7)");
    grad.addColorStop(1,    "rgba(0, 180, 216, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const orbTexture = new THREE.CanvasTexture(orbCanvas);

    const particleMat = new THREE.PointsMaterial({
      size: 0.28,
      map: orbTexture,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: COLORS.ice,
    });
    const particles = new THREE.Points(particlesGeo, particleMat);
    scene.add(particles);

    // --- Floating Geometry (Subtle Iconic Shape) ---------------------------
    const torusGeo = new THREE.TorusKnotGeometry(1.1, 0.32, 180, 24);
    const torusMat = new THREE.MeshStandardMaterial({
      color: COLORS.turquoise,
      emissive: COLORS.teal,
      emissiveIntensity: 0.45,
      metalness: 0.7,
      roughness: 0.25,
    });
    const torus = new THREE.Mesh(torusGeo, torusMat);
    torus.position.set(0, 2.8, 0);
    scene.add(torus);

    // --- Mouse Tracking ----------------------------------------------------
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      mouseRef.current.tx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.ty = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointerMove);

    // --- Resize ------------------------------------------------------------
    const onResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // --- Animation Loop ----------------------------------------------------
    let frame = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      const t = clock.getElapsedTime();

      // smooth mouse easing
      mouseRef.current.x += (mouseRef.current.tx - mouseRef.current.x) * 0.05;
      mouseRef.current.y += (mouseRef.current.ty - mouseRef.current.y) * 0.05;

      // Wave displacement
      const pos = oceanGeo.attributes.position.array;
      for (let i = 0; i < pos.length; i += 3) {
        const x = basePositions[i];
        const z = basePositions[i + 2];
        const wave =
          Math.sin(x * 0.35 + t * 0.9) * 0.55 +
          Math.cos(z * 0.4  + t * 0.7) * 0.45 +
          Math.sin((x + z) * 0.22 + t * 1.1) * 0.25;
        pos[i + 1] = wave;
      }
      oceanGeo.attributes.position.needsUpdate = true;
      oceanGeo.computeVertexNormals();

      const wpos = wireGeo.attributes.position.array;
      for (let i = 0; i < wpos.length; i += 3) {
        const x = wireBasePositions[i];
        const z = wireBasePositions[i + 2];
        wpos[i + 1] =
          Math.sin(x * 0.35 + t * 0.9) * 0.55 +
          Math.cos(z * 0.4  + t * 0.7) * 0.45 +
          0.18;
      }
      wireGeo.attributes.position.needsUpdate = true;

      // Particles drift upward, wrap around.
      const ppos = particlesGeo.attributes.position.array;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        ppos[i * 3 + 1] += speeds[i] * 0.01;
        ppos[i * 3 + 0] += Math.sin(t * 0.5 + offsets[i]) * 0.003;
        if (ppos[i * 3 + 1] > 9) {
          ppos[i * 3 + 1] = -1;
          ppos[i * 3 + 0] = (Math.random() - 0.5) * 30;
          ppos[i * 3 + 2] = (Math.random() - 0.5) * 20;
        }
      }
      particlesGeo.attributes.position.needsUpdate = true;

      // Torus knot animation
      torus.rotation.x = t * 0.25;
      torus.rotation.y = t * 0.4;
      torus.position.y = 2.8 + Math.sin(t * 0.8) * 0.25;

      // Parallax camera
      camera.position.x = mouseRef.current.x * 1.8;
      camera.position.y = 4 - mouseRef.current.y * 0.8;
      camera.lookAt(0, 1.2, 0);

      renderer.render(scene, camera);
      frame = requestAnimationFrame(animate);
    };
    animate();

    // --- Cleanup -----------------------------------------------------------
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      oceanGeo.dispose();
      oceanMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      particlesGeo.dispose();
      particleMat.dispose();
      torusGeo.dispose();
      torusMat.dispose();
      orbTexture.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="ocean-canvas" aria-hidden="true" />;
}
