document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const loader = document.getElementById("loader");
  const skipBtn = document.getElementById("skip-loader");
  const header = document.getElementById("site-header");
  const heroPlane = document.getElementById("hero-plane");
  const navToggle = document.getElementById("nav-toggle");
  const navLinks = document.getElementById("nav-links");

  let lenis = null;

  function initLenis() {
    if (prefersReducedMotion || typeof Lenis === "undefined") return;

    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    lenis.on("scroll", ({ scroll }) => {
      if (header) {
        header.classList.toggle("is-scrolled", scroll > 24);
      }
      if (heroPlane && scroll < window.innerHeight) {
        const offset = scroll * 0.14;
        const scale = Math.max(0.92, 1 - scroll * 0.00018);
        heroPlane.style.transform = `translate3d(0, ${offset}px, 0) scale(${scale})`;
      }
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  function finishLoader() {
    if (!loader || loader.classList.contains("is-done")) return;
    loader.classList.add("is-done");
    document.body.classList.remove("is-loading");
    initLenis();
  }

  if (prefersReducedMotion) {
    finishLoader();
  } else {
    const loaderTimer = setTimeout(finishLoader, 2350);
    if (skipBtn) {
      skipBtn.addEventListener("click", () => {
        clearTimeout(loaderTimer);
        finishLoader();
      });
    }
  }

  // Smooth anchor scrolling via Lenis
  document.querySelectorAll("[data-scroll-to]").forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const targetId = anchor.getAttribute("data-scroll-to");
      const targetEl = targetId ? document.querySelector(targetId) : null;
      if (!targetEl) return;

      e.preventDefault();
      if (navLinks && navLinks.classList.contains("is-open")) {
        navLinks.classList.remove("is-open");
        navToggle?.setAttribute("aria-expanded", "false");
      }

      if (lenis) {
        lenis.scrollTo(targetEl, { offset: -72 });
      } else {
        targetEl.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
      }
    });
  });

  // Mobile navigation toggle
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // Scroll-reveal animations via IntersectionObserver
  const revealEls = document.querySelectorAll(".reveal");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  }

  // Credentials tabs
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-tab");

      tabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      tabPanels.forEach((panel) => {
        const match = panel.id === `panel-${target}`;
        panel.classList.toggle("is-active", match);
        if (match) {
          panel.removeAttribute("hidden");
        } else {
          panel.setAttribute("hidden", "");
        }
      });
    });
  });
});
