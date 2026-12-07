(() => {
  "use strict";

  const hero = document.querySelector(".hero");
  const media = hero?.querySelector(".hero-media");
  const siteHeader = document.querySelector(".site-header");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  if (hero && media) {
    hero.classList.add("is-motion-ready");

    hero.querySelectorAll(".hero-name > span, .hero-surname > span").forEach((letter, index) => {
      letter.style.setProperty("--letter-index", index);
    });

    let visible = true;
    const observer = window.IntersectionObserver && new IntersectionObserver(([entry]) => {
      if (!entry) return;
      visible = entry.isIntersecting;
      syncMotion();
      hero.classList.toggle("is-motion-ready", entry.isIntersecting);
      siteHeader?.classList.toggle("is-over-hero", entry.isIntersecting);
    }, { threshold: 0.15 });
    observer?.observe(hero);

    let pointerOwned = false;
    let frame = 0;
    const startedAt = performance.now();
    const setField = (x, y) => {
      hero.style.setProperty("--parallax-x", `${x * -14}px`);
      hero.style.setProperty("--parallax-y", `${y * -10}px`);
    };
    const onPointerMove = (event) => {
      if (reduceMotion.matches || event.pointerType === "touch") return;
      const rect = hero.getBoundingClientRect();
      setField(
        (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5,
        (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5,
      );
      pointerOwned = true;
    };
    const onPointerLeave = () => {
      pointerOwned = false;
      setField(0, 0);
    };
    if (finePointer.matches) {
      hero.addEventListener("pointermove", onPointerMove, { passive: true });
      hero.addEventListener("pointerleave", onPointerLeave, { passive: true });
    }

    const drift = (now) => {
      if (!pointerOwned) {
        const t = (now - startedAt) / 1000;
        setField(Math.sin(t * 0.32) * 0.45, Math.cos(t * 0.24) * 0.4);
      }
      frame = requestAnimationFrame(drift);
    };
    function syncMotion() {
      cancelAnimationFrame(frame);
      if (reduceMotion.matches) setField(0, 0);
      else if (visible && !document.hidden) frame = requestAnimationFrame(drift);
    }
    reduceMotion.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncMotion);
    syncMotion();
  }

  const revealObservers = new Map();
  const letterObservers = new Map();
  const letterSegmenter = typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null;

  function writeHeadingLetters(heading, text, animate = false) {
    if (!heading || !text) return;
    heading.classList.add("letter-heading", "letter-heading--split");
    heading.setAttribute("aria-label", text);
    const fragment = document.createDocumentFragment();
    const letters = letterSegmenter
      ? [...letterSegmenter.segment(text)].map((part) => part.segment)
      : Array.from(text);
    letters.forEach((letter, index) => {
      const span = document.createElement("span");
      span.className = "letter-heading__char";
      span.setAttribute("aria-hidden", "true");
      span.style.setProperty("--letter-index", index);
      span.textContent = letter === " " ? "\u00a0" : letter;
      fragment.append(span);
    });
    heading.replaceChildren(fragment);
    heading.classList.toggle("is-letter-visible", !animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  window.setPortfolioHeadingText = (heading, value) => {
    const text = String(value ?? "").trim();
    if (!heading || !text || heading.dataset.letterText === text) return;
    heading.dataset.letterText = text;
    writeHeadingLetters(heading, text, true);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      requestAnimationFrame(() => heading.classList.add("is-letter-visible"));
    }
  };

  window.initPortfolioLetterHeadings = () => {
    const roots = new Map();
    document.querySelectorAll("h2, h3").forEach((heading) => {
      if (heading.closest(".hero") || heading.closest(".textile-stage") || heading.closest(".research-current") || heading.hasAttribute("data-no-letter-motion")) return;
      const text = heading.textContent.trim();
      if (!text) return;
      if (heading.dataset.letterText !== text) {
        heading.dataset.letterText = text;
        writeHeadingLetters(heading, text, true);
      }
      if (heading.classList.contains("is-letter-visible")) return;
      const root = heading.closest(".project-dialog[open]") || null;
      if (!roots.has(root)) roots.set(root, []);
      roots.get(root).push(heading);
    });

    if (!("IntersectionObserver" in window)) {
      roots.forEach((headings) => headings.forEach((heading) => heading.classList.add("is-letter-visible")));
      return;
    }
    roots.forEach((headings, root) => {
      let observer = letterObservers.get(root);
      if (!observer) {
        observer = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-letter-visible");
            observer.unobserve(entry.target);
          });
        }, { root, threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
        letterObservers.set(root, observer);
      }
      headings.forEach((heading) => observer.observe(heading));
    });
  };

  window.initPortfolioReveals = () => {
    window.initPortfolioLetterHeadings();
    const nodes = [...document.querySelectorAll("[data-reveal]:not(.is-visible)")];
    if (!nodes.length) return;
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return;
    }
    document.documentElement.classList.add("reveal-ready");
    const groups = new Map();
    nodes.forEach((node) => {
      const root = node.closest(".project-dialog[open]");
      if (!groups.has(root)) groups.set(root, []);
      groups.get(root).push(node);
    });
    groups.forEach((groupNodes, root) => {
      let observer = revealObservers.get(root);
      if (!observer) {
        observer = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          });
        }, { root, threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
        revealObservers.set(root, observer);
      }
      groupNodes.forEach((node) => observer.observe(node));
    });
  };

  document.querySelectorAll(".section-heading, .quick-fact, .contact-copy, .contact-form, .about-copy, .timeline-block, .lookbook-glass").forEach((node) => node.setAttribute("data-reveal", ""));
  window.initPortfolioReveals();
})();
