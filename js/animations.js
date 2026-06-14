/* ============================================================
   animations.js — GSAP scroll reveals + premium motion
   All motion wrapped in gsap.matchMedia() so reduced-motion
   users get instant reveals and mobile gets lighter staggers.
   ============================================================ */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger.js";

gsap.registerPlugin(ScrollTrigger);

export function initAnimations() {
  document.documentElement.dataset.animated = "true";
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: reduce)", () => {
    document.documentElement.classList.add("reduced");
    gsap.set("[data-reveal], [data-reveal-item]", { opacity: 1, y: 0, clearProps: "all" });
  });

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const isMobile = window.matchMedia("(max-width: 720px)").matches;

    gsap.utils.toArray("[data-reveal]").forEach((el) => {
      gsap.to(el, {
        opacity: 1, y: 0, duration: 0.7, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });
    });

    gsap.utils.toArray("[data-reveal-group]").forEach((group) => {
      const items = group.querySelectorAll("[data-reveal-item]");
      gsap.fromTo(items,
        { opacity: 0, y: 40 },
        {
          opacity: 1, y: 0, duration: 0.7, ease: "power3.out",
          stagger: isMobile ? 0.05 : 0.09,
          scrollTrigger: { trigger: group, start: "top 80%", once: true },
        }
      );
    });

    const heroTitle = document.querySelector("[data-hero-title]");
    if (heroTitle) {
      const words = heroTitle.querySelectorAll(".hero__word");
      gsap.fromTo(words,
        { opacity: 0, y: 28, rotateX: -40 },
        { opacity: 1, y: 0, rotateX: 0, duration: 0.8, ease: "power3.out", stagger: 0.08, delay: 0.15 }
      );
    }

    gsap.utils.toArray("[data-count]").forEach((el) => {
      const end = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || "";
      const prefix = el.dataset.prefix || "";
      const dec = el.dataset.decimals ? parseInt(el.dataset.decimals) : 0;
      const obj = { v: 0 };
      ScrollTrigger.create({
        trigger: el, start: "top 90%", once: true,
        onEnter: () => gsap.to(obj, {
          v: end, duration: 1.6, ease: "power2.out",
          onUpdate: () => { el.textContent = prefix + obj.v.toFixed(dec) + suffix; },
        }),
      });
    });

    gsap.utils.toArray(".sec-head, .page-head .container").forEach((el) => {
      gsap.from(el.children, {
        opacity: 0, y: 24, duration: 0.7, ease: "power3.out", stagger: 0.08,
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });

    gsap.utils.toArray("[data-parallax]").forEach((el) => {
      const speed = parseFloat(el.dataset.parallax) || 0.2;
      gsap.to(el, {
        yPercent: -speed * 100, ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
      });
    });

    if (!isMobile && window.matchMedia("(hover: hover)").matches) {
      gsap.utils.toArray("[data-magnetic]").forEach((btn) => {
        const xTo = gsap.quickTo(btn, "x", { duration: 0.4, ease: "power3" });
        const yTo = gsap.quickTo(btn, "y", { duration: 0.4, ease: "power3" });
        btn.addEventListener("pointermove", (e) => {
          const r = btn.getBoundingClientRect();
          xTo((e.clientX - (r.left + r.width / 2)) * 0.4);
          yTo((e.clientY - (r.top + r.height / 2)) * 0.4);
        });
        btn.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
      });

      gsap.utils.toArray("[data-tilt]").forEach((card) => {
        card.style.transformStyle = "preserve-3d";
        const rotX = gsap.quickTo(card, "rotationX", { duration: 0.5, ease: "power3" });
        const rotY = gsap.quickTo(card, "rotationY", { duration: 0.5, ease: "power3" });
        card.addEventListener("pointermove", (e) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          rotY(px * 8); rotX(-py * 8);
        });
        card.addEventListener("pointerleave", () => { rotX(0); rotY(0); });
      });
    }
  });
}
