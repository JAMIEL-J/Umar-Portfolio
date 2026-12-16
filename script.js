document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const loader = document.getElementById("loader");
  const skipBtn = document.getElementById("skip-loader");
  const heroPlane = document.getElementById("hero-plane");
  const navToggle = document.getElementById("nav-toggle");
  const navLinks = document.getElementById("nav-links");

  let lenis = null;

  function initLenis() {
    if (prefersReducedMotion || typeof Lenis === "undefined") return;

    lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    lenis.on("scroll", ({ scroll }) => {
      if (heroPlane && scroll < window.innerHeight) {
        const yOffset = scroll * 0.12;
        const scale = Math.max(0.9, 1 - scroll * 0.00018);
        heroPlane.style.transform = `translate3d(0, ${yOffset}px, 0) scale(${scale})`;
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
    const timer = setTimeout(finishLoader, 2500);
    if (skipBtn) {
      skipBtn.addEventListener("click", () => {
        clearTimeout(timer);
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
        lenis.scrollTo(targetEl, { offset: -64 });
      } else {
        targetEl.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
      }
    });
  });

  // Mobile nav toggle
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
  }

  // IntersectionObserver scroll reveals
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
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  }

  // Notion-style index filtering
  const filterBtns = document.querySelectorAll(".filter-btn");
  const rows = document.querySelectorAll(".table-row");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");

      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      rows.forEach((row) => {
        const cat = row.getAttribute("data-category");
        const show = filter === "all" || cat === filter;
        row.classList.toggle("is-hidden", !show);
      });
    });
  });
});
