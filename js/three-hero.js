/* ============================================================
   three-hero.js — Immersive WebGL hero for ItWorks
   ------------------------------------------------------------
   CONCEPT: a slowly drifting field of nodes (devices/endpoints)
   linked by glowing lines (the managed, intelligent network).
   Mouse parallax adds depth. Visually says: "we connect, monitor
   and protect your infrastructure."

   PERFORMANCE GUARDS (per brief):
   - Lazy-initialised by the caller (dynamic import) so WebGL never
     blocks first paint.
   - Pixel ratio capped at 2.
   - Render loop pauses when the tab is hidden (visibilitychange)
     and when the hero scrolls out of view (IntersectionObserver).
   - Honours prefers-reduced-motion: renders a single static frame
     instead of animating.
   - Falls back gracefully: caller shows an SVG/gradient poster if
     this module throws or WebGL is unavailable.
   ============================================================ */
import * as THREE from "three";

export function initHero(canvas) {
  // --- Capability + preference checks -----------------------
  const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
  if (!gl) throw new Error("WebGL unavailable");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  camera.position.z = 14;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // cap PR at 2

  // --- Build the node field ---------------------------------
  const COUNT = window.innerWidth < 720 ? 70 : 130; // lighter on mobile
  const SPREAD = 22;
  const positions = new Float32Array(COUNT * 3);
  const velocities = [];
  for (let i = 0; i < COUNT; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * SPREAD;
    positions[i * 3 + 1] = (Math.random() - 0.5) * SPREAD * 0.6;
    positions[i * 3 + 2] = (Math.random() - 0.5) * SPREAD * 0.5;
    velocities.push(new THREE.Vector3((Math.random() - 0.5) * 0.004, (Math.random() - 0.5) * 0.004, (Math.random() - 0.5) * 0.004));
  }

  const nodeGeo = new THREE.BufferGeometry();
  nodeGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const nodeMat = new THREE.PointsMaterial({
    color: 0x2dd4ff, size: 0.16, transparent: true, opacity: 0.9,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const nodes = new THREE.Points(nodeGeo, nodeMat);
  scene.add(nodes);

  // line segments (rebuilt each frame for nodes within range)
  const lineMat = new THREE.LineBasicMaterial({ color: 0x7c5cff, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false });
  const lineGeo = new THREE.BufferGeometry();
  const linePos = new Float32Array(COUNT * COUNT * 3); // upper bound
  lineGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
  const lines = new THREE.LineSegments(lineGeo, lineMat);
  scene.add(lines);

  const LINK_DIST = 4.2;
  const tmp = new THREE.Vector3();

  function updateLinks() {
    let v = 0;
    for (let i = 0; i < COUNT; i++) {
      for (let j = i + 1; j < COUNT; j++) {
        const dx = positions[i*3] - positions[j*3];
        const dy = positions[i*3+1] - positions[j*3+1];
        const dz = positions[i*3+2] - positions[j*3+2];
        const d = Math.sqrt(dx*dx + dy*dy + dz*dz);
        if (d < LINK_DIST) {
          linePos[v++] = positions[i*3];   linePos[v++] = positions[i*3+1]; linePos[v++] = positions[i*3+2];
          linePos[v++] = positions[j*3];   linePos[v++] = positions[j*3+1]; linePos[v++] = positions[j*3+2];
        }
      }
    }
    lineGeo.setDrawRange(0, v / 3);
    lineGeo.attributes.position.needsUpdate = true;
  }

  // --- Resize -----------------------------------------------
  function resize() {
    const w = canvas.clientWidth || canvas.parentElement.clientWidth;
    const h = canvas.clientHeight || canvas.parentElement.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  // --- Mouse parallax ---------------------------------------
  const target = { x: 0, y: 0 };
  if (!reduceMotion) {
    window.addEventListener("pointermove", (e) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 1.2;
      target.y = (e.clientY / window.innerHeight - 0.5) * 1.2;
    }, { passive: true });
  }

  // --- Render loop with pause guards ------------------------
  let raf = null, visible = true, onScreen = true;
  function frame() {
    // drift nodes
    for (let i = 0; i < COUNT; i++) {
      for (let a = 0; a < 3; a++) {
        positions[i*3+a] += velocities[i][a];
        const lim = a === 0 ? SPREAD/2 : a === 1 ? SPREAD*0.3 : SPREAD*0.25;
        if (positions[i*3+a] > lim || positions[i*3+a] < -lim) velocities[i][a] *= -1;
      }
    }
    nodeGeo.attributes.position.needsUpdate = true;
    updateLinks();

    nodes.rotation.y += 0.0006;
    lines.rotation.y = nodes.rotation.y;
    // ease camera toward parallax target
    camera.position.x += (target.x - camera.position.x) * 0.04;
    camera.position.y += (-target.y - camera.position.y) * 0.04;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }

  function start() { if (!raf && visible && onScreen && !reduceMotion) frame(); }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; } }

  // reduced-motion: draw one static frame, no loop
  if (reduceMotion) { updateLinks(); renderer.render(scene, camera); }
  else start();

  document.addEventListener("visibilitychange", () => { visible = !document.hidden; visible ? start() : stop(); });

  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting; onScreen ? start() : stop();
  }, { threshold: 0.01 });
  io.observe(canvas);

  return { destroy() { stop(); io.disconnect(); window.removeEventListener("resize", resize); renderer.dispose(); } };
}
