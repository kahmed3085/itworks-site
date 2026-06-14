/* ============================================================
   animations.js — GSAP scroll reveals + UI interactions
   All motion wrapped in gsap.matchMedia() so reduced-motion
   users get instant, no-transform reveals and mobile gets
   lighter staggers. (Quality bar from the brief.)
   ============================================================ */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger.js";

gsap.registerPlugin(ScrollTrigger);

export function initAnimations() {
  const mm = gsap.matchMedia();

  // ----- Reduced motion: reveal everything instantly --------
  mm.add("(prefers-reduced-motion: reduce)", () => {
    document.documentElement.classList.add("reduced");
    gsap.set("[data-reveal]", { opacity: 1, y: 0, clearProps: "all" });
  });

  // ----- Full motion (desktop + mobile variants) ------------
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    // Generic scroll reveals. Lighter stagger on small screens.
    const isMobile = window.matchMedia("(max-width: 720px)").matches;

    gsap.utils.toArray("[data-reveal]").forEach((el) => {
      gsap.to(el, {
        opacity: 1, y: 0,
        duration: 0.7,
        ease: "power3.out",           // smooth deceleration — feels premium, not bouncy
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });
    });

    // Staggered groups (cards in a grid reveal in sequence)
    gsap.utils.toArray("[data-reveal-group]").forEach((group) => {
      const items = group.querySelectorAll("[data-reveal-item]");
      gsap.fromTo(items,
        { opacity: 0, y: 40 },
        {
          opacity: 1, y: 0,
          duration: 0.7, ease: "power3.out",
          stagger: isMobile ? 0.05 : 0.09,   // lighter cascade on mobile
          scrollTrigger: { trigger: group, start: "top 80%", once: true },
        }
      );
    });

    // Hero headline: reveal word-by-word (manual split — no paid plugin)
    const heroTitle = document.querySelector("[data-hero-title]");
    if (heroTitle) {
      const words = heroTitle.querySelectorAll(".hero__word");
      gsap.fromTo(words,
        { opacity: 0, y: 28, rotateX: -40 },
        { opacity: 1, y: 0, rotateX: 0, duration: 0.8, ease: "power3.out", stagger: 0.08, delay: 0.15 }
      );
    }

    // Animated stat counters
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

    // Section eyebrows / headings: subtle slide-in for hierarchy
    gsap.utils.toArray(".sec-head, .page-head .container").forEach((el) => {
      gsap.from(el.children, {
        opacity: 0, y: 24, duration: 0.7, ease: "power3.out", stagger: 0.08,
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });

    // Parallax drift on the page-head glow + terminal for depth
    gsap.utils.toArray("[data-parallax]").forEach((el) => {
      const speed = parseFloat(el.dataset.parallax) || 0.2;
      gsap.to(el, {
        yPercent: -speed * 100, ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
      });
    });

    // Desktop only: magnetic buttons + 3D card tilt (skip on touch/mobile)
    if (!isMobile && window.matchMedia("(hover: hover)").matches) {
      // Magnetic buttons — pull toward cursor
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

      // 3D tilt on cards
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

/* ---------- Non-GSAP UI: nav, mobile menu, FAQ ---------- */
export function initUI() {
  const nav = document.querySelector(".nav");
  if (nav) {
    const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Mobile menu toggle
  const toggle = document.querySelector(".nav__toggle");
  const links = document.querySelector(".nav__links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    links.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => { links.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); })
    );
  }

  // FAQ accordion (accessible)
  document.querySelectorAll(".faq__q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      const panel = btn.nextElementSibling;
      panel.style.maxHeight = expanded ? "0px" : panel.scrollHeight + "px";
    });
  });

  // Footer year
  const yr = document.querySelector("[data-year]");
  if (yr) yr.textContent = new Date().getFullYear();
}
