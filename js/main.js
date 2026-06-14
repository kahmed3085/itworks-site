/* ============================================================
   main.js — entry point loaded on every page
   Resilient by design:
   - UI (nav, mobile menu, FAQ) and the contact form run FIRST and
     never depend on GSAP/Three, so the site is always interactive.
   - GSAP animations and the Three.js hero are loaded dynamically.
     If either CDN module fails, we reveal all content immediately
     so the page is NEVER left blank.
   ============================================================ */
import { initUI } from "./ui.js";
import { initContactForm } from "./contact.js";

document.documentElement.classList.add("js");

initUI();
initContactForm();

function revealAll() {
  document.documentElement.classList.add("reduced");
}

import("./animations.js")
  .then((m) => m.initAnimations())
  .catch((err) => { console.warn("Animations unavailable, revealing content:", err.message); revealAll(); });

setTimeout(() => {
  if (!document.documentElement.dataset.animated) revealAll();
}, 2500);

const heroCanvas = document.getElementById("hero-canvas");
if (heroCanvas) {
  const fallback = document.querySelector(".hero__fallback");
  const boot = async () => {
    try {
      const { initHero } = await import("./three-hero.js");
      initHero(heroCanvas);
      if (fallback) fallback.style.opacity = "0";
    } catch (err) {
      console.warn("Hero WebGL fallback:", err.message);
      heroCanvas.style.display = "none";
    }
  };
  if ("requestIdleCallback" in window) requestIdleCallback(boot, { timeout: 1200 });
  else setTimeout(boot, 200);
}
