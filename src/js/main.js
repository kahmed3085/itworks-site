/* ============================================================
   main.js — entry point loaded on every page
   - Lazy-loads the Three.js hero ONLY when a hero canvas exists
     and only after first paint (idle), so WebGL never blocks
     initial render. Falls back to the static poster on any error.
   - Initialises GSAP scroll animations + UI on every page.
   ============================================================ */
/* CSS is linked in each HTML <head> (build-free setup — no bundler to inline it). */
import { initAnimations, initUI } from "./animations.js";
import { initContactForm } from "./contact.js";

// Mark that JS is active so the reveal CSS can hide elements pre-animation.
// (If this bundle never runs, html stays without .js and content is visible.)
document.documentElement.classList.add("js");

initUI();
initAnimations();
initContactForm(); // no-op on pages without the form

// ---- Lazy hero -------------------------------------------------
const heroCanvas = document.getElementById("hero-canvas");
if (heroCanvas) {
  const fallback = document.querySelector(".hero__fallback");
  const boot = async () => {
    try {
      const { initHero } = await import("./three-hero.js"); // code-split 3D bundle
      initHero(heroCanvas);
      if (fallback) fallback.style.opacity = "0"; // reveal canvas over poster
    } catch (err) {
      // WebGL missing or init failed — keep the static poster visible.
      console.warn("Hero WebGL fallback:", err.message);
      heroCanvas.style.display = "none";
    }
  };
  // defer to idle so first paint is never blocked by WebGL setup
  if ("requestIdleCallback" in window) requestIdleCallback(boot, { timeout: 1200 });
  else setTimeout(boot, 200);
}
