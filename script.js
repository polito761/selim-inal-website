(() => {
  "use strict";

  const root = document.documentElement;
  root.classList.add("js-ready");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const supportsFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  /* --------------------------------------------------------------------------
     1. Aktuelles Jahr im Footer
     -------------------------------------------------------------------------- */
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* --------------------------------------------------------------------------
     2. Scroll-Progress & Header-Zustand (rAF-gedrosselt)
     -------------------------------------------------------------------------- */
  const header = document.querySelector(".site-header");
  const progressBar = document.getElementById("scroll-progress");
  let scrollTicking = false;

  const updateScrollUI = () => {
    scrollTicking = false;
    const scrollY = window.scrollY || window.pageYOffset;

    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 18);
    }

    if (progressBar) {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(Math.max(scrollY / scrollable, 0), 1) : 0;
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );
  updateScrollUI();

  /* --------------------------------------------------------------------------
     3. Mobile Navigation (inkl. Click-Outside, Escape & dynamischem Label)
     -------------------------------------------------------------------------- */
  const navToggle = document.querySelector(".nav-toggle");
  const primaryNav = document.getElementById("primary-nav");

  if (navToggle && primaryNav) {
    const setMenuOpen = (isOpen, returnFocus = false) => {
      primaryNav.classList.toggle("is-open", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Menü schließen" : "Menü öffnen");
      if (!isOpen && returnFocus) {
        navToggle.focus();
      }
    };

    navToggle.addEventListener("click", () => {
      const nextState = !primaryNav.classList.contains("is-open");
      setMenuOpen(nextState);
    });

    primaryNav.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("click", (event) => {
      if (!primaryNav.classList.contains("is-open")) return;
      if (header && !header.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && primaryNav.classList.contains("is-open")) {
        setMenuOpen(false, true);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 700 && primaryNav.classList.contains("is-open")) {
        setMenuOpen(false);
      }
    });
  }

  /* --------------------------------------------------------------------------
     4. Projekt-Filter-Tabs (WAI-ARIA Tablist, Live-Zähler, gleitender Indikator)
     -------------------------------------------------------------------------- */
  const filterTabs = Array.from(document.querySelectorAll(".filter-tab"));
  const filterIndicator = document.getElementById("filter-indicator");
  const projectsPanel = document.getElementById("projects-panel");
  const projectCards = Array.from(document.querySelectorAll(".project-card"));
  const emptyState = document.getElementById("empty-state");
  const filterStatus = document.getElementById("filter-status");

  const updateTabCounts = () => {
    const counts = { alle: projectCards.length };
    projectCards.forEach((card) => {
      const cat = card.dataset.category || "sonstiges";
      counts[cat] = (counts[cat] || 0) + 1;
    });

    document.querySelectorAll("[data-count-for]").forEach((badge) => {
      const key = badge.getAttribute("data-count-for") || "";
      badge.textContent = String(counts[key] ?? 0);
    });
  };

  const filterBar = document.querySelector(".filter-bar");

  const positionIndicator = (activeTab, ensureVisible = false) => {
    if (!filterIndicator || !activeTab) return;
    filterIndicator.style.width = `${activeTab.offsetWidth}px`;
    filterIndicator.style.transform = `translateX(${activeTab.offsetLeft}px)`;
    filterIndicator.classList.add("is-ready");

    if (ensureVisible && filterBar && filterBar.scrollWidth > filterBar.clientWidth) {
      const targetLeft =
        activeTab.offsetLeft - (filterBar.clientWidth - activeTab.offsetWidth) / 2;
      filterBar.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: prefersReducedMotion.matches ? "auto" : "smooth",
      });
    }
  };

  const activateFilter = (category, { animate = true, announce = false, updateUrl = false } = {}) => {
    const targetTab =
      filterTabs.find((tab) => tab.dataset.filter === category) || filterTabs[0];
    if (!targetTab) return;

    const activeCategory = targetTab.dataset.filter || "alle";

    filterTabs.forEach((tab) => {
      const isCurrent = tab === targetTab;
      tab.classList.toggle("is-active", isCurrent);
      tab.setAttribute("aria-selected", String(isCurrent));
      tab.tabIndex = isCurrent ? 0 : -1;
    });

    if (projectsPanel) {
      projectsPanel.setAttribute("aria-labelledby", targetTab.id);
    }

    let visibleCount = 0;
    let visibleSlotCount = 0;

    projectCards.forEach((card) => {
      const cardCategory = card.dataset.category || "";
      const matches = activeCategory === "alle" || cardCategory === activeCategory;

      card.classList.toggle("is-hidden", !matches);
      card.classList.remove("is-entering");

      if (matches) {
        visibleCount += 1;
        if (card.classList.contains("project-card--slot")) {
          visibleSlotCount += 1;
        }
        // Reveal sicherstellen, auch wenn Karte erst nach Filterung sichtbar wird
        card.classList.add("is-visible");

        if (animate && !prefersReducedMotion.matches) {
          void card.offsetWidth;
          card.style.animationDelay = `${Math.min((visibleCount - 1) * 45, 180)}ms`;
          card.classList.add("is-entering");
        }
      }
    });

    if (projectsPanel) {
      projectsPanel.dataset.singleSlot = visibleSlotCount === 1 ? "true" : "false";
    }

    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
    }

    positionIndicator(targetTab, announce);

    if (announce && filterStatus) {
      const label = targetTab.querySelector("span")?.textContent || activeCategory;
      const noun = visibleCount === 1 ? "Projekt" : "Projekte";
      filterStatus.textContent = `Kategorie ${label} ausgewählt: ${visibleCount} ${noun} angezeigt.`;
    }

    if (updateUrl && window.history && typeof window.history.replaceState === "function") {
      try {
        const url = new URL(window.location.href);
        if (activeCategory === "alle") {
          url.searchParams.delete("kategorie");
        } else {
          url.searchParams.set("kategorie", activeCategory);
        }
        window.history.replaceState(null, "", url.toString());
      } catch {
        // file:// oder eingeschränkte Origins sicher ignorieren
      }
    }
  };

  if (filterTabs.length > 0) {
    updateTabCounts();

    filterTabs.forEach((tab, index) => {
      tab.addEventListener("click", () => {
        activateFilter(tab.dataset.filter || "alle", {
          animate: true,
          announce: true,
          updateUrl: true,
        });
      });

      tab.addEventListener("keydown", (event) => {
        let nextIndex = -1;
        if (event.key === "ArrowRight") {
          nextIndex = (index + 1) % filterTabs.length;
        } else if (event.key === "ArrowLeft") {
          nextIndex = (index - 1 + filterTabs.length) % filterTabs.length;
        } else if (event.key === "Home") {
          nextIndex = 0;
        } else if (event.key === "End") {
          nextIndex = filterTabs.length - 1;
        }

        if (nextIndex !== -1) {
          event.preventDefault();
          const nextTab = filterTabs[nextIndex];
          nextTab.focus();
          activateFilter(nextTab.dataset.filter || "alle", {
            animate: true,
            announce: true,
            updateUrl: true,
          });
        }
      });
    });

    // Optionaler Start-Filter aus URL (?kategorie=buch)
    let initialCategory = "alle";
    try {
      const param = new URLSearchParams(window.location.search).get("kategorie");
      if (param && filterTabs.some((t) => t.dataset.filter === param)) {
        initialCategory = param;
      }
    } catch {
      initialCategory = "alle";
    }

    activateFilter(initialCategory, { animate: false, announce: false, updateUrl: false });

    const repositionActive = () => {
      const current = filterTabs.find((tab) => tab.classList.contains("is-active"));
      positionIndicator(current);
    };

    window.addEventListener("resize", repositionActive);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(repositionActive);
    }
  }

  /* --------------------------------------------------------------------------
     5. Kategorie-Sprunglinks aus Hero & „Über mich“
     -------------------------------------------------------------------------- */
  const projectsSection = document.getElementById("projekte");

  document.querySelectorAll("[data-jump-filter]").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      const category = trigger.getAttribute("data-jump-filter");
      if (!category) return;

      activateFilter(category, { animate: true, announce: true, updateUrl: true });

      const href = trigger.getAttribute("href");
      const targetEl =
        href && href.startsWith("#")
          ? document.querySelector(href)
          : projectsSection;

      if (targetEl) {
        event.preventDefault();
        targetEl.scrollIntoView({
          behavior: prefersReducedMotion.matches ? "auto" : "smooth",
          block: "start",
        });
      }
    });
  });

  /* --------------------------------------------------------------------------
     6. Scrollspy für Navigation & Scroll-Reveal
     -------------------------------------------------------------------------- */
  const navLinks = Array.from(document.querySelectorAll(".nav-link[data-section]"));
  const trackedSections = navLinks
    .map((link) => document.getElementById(link.dataset.section || ""))
    .filter(Boolean);

  const setActiveNav = (sectionId) => {
    navLinks.forEach((link) => {
      const isMatch = link.dataset.section === sectionId;
      link.classList.toggle("is-active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  if ("IntersectionObserver" in window && trackedSections.length > 0) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveNav(visible[0].target.id);
        }
      },
      {
        rootMargin: "-22% 0px -55% 0px",
        threshold: [0.1, 0.35, 0.6],
      }
    );

    trackedSections.forEach((section) => spyObserver.observe(section));
  }

  const revealElements = Array.from(document.querySelectorAll(".reveal"));
  if (
    "IntersectionObserver" in window &&
    !prefersReducedMotion.matches &&
    revealElements.length > 0
  ) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: "0px 0px -48px 0px",
        threshold: 0.08,
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }

  /* --------------------------------------------------------------------------
     7. Dezenter Cursor-Spotlight & 3D-Buch-Tilt (nur Desktop / Fine Pointer)
     -------------------------------------------------------------------------- */
  const spotlight = document.getElementById("cursor-spotlight");
  const featuredCard = document.getElementById("buch-highlight");
  const book3d = document.getElementById("book-3d");

  if (supportsFinePointer.matches && !prefersReducedMotion.matches) {
    if (spotlight) {
      let pointerRaf = 0;
      let latestX = 0;
      let latestY = 0;

      window.addEventListener(
        "pointermove",
        (event) => {
          latestX = event.clientX;
          latestY = event.clientY;
          if (!pointerRaf) {
            pointerRaf = window.requestAnimationFrame(() => {
              pointerRaf = 0;
              spotlight.style.setProperty("--pointer-x", `${latestX}px`);
              spotlight.style.setProperty("--pointer-y", `${latestY}px`);
              spotlight.classList.add("is-visible");
            });
          }
        },
        { passive: true }
      );
    }

    document.querySelectorAll("[data-spotlight]").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--card-x", `${event.clientX - rect.left}px`);
        card.style.setProperty("--card-y", `${event.clientY - rect.top}px`);
      });
    });

    if (featuredCard && book3d) {
      featuredCard.addEventListener("pointermove", (event) => {
        const rect = featuredCard.getBoundingClientRect();
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        const rotateY = -8 + nx * 12;
        const rotateX = -ny * 8;
        book3d.style.transform = `rotateY(${rotateY.toFixed(2)}deg) rotateX(${rotateX.toFixed(2)}deg) translateY(-4px)`;
      });

      featuredCard.addEventListener("pointerleave", () => {
        book3d.style.transform = "";
      });
    }
  }

  /* --------------------------------------------------------------------------
     8. Toast für noch nicht verknüpfte Social-Platzhalter (kein toter # Sprung!)
     -------------------------------------------------------------------------- */
  const toastEl = document.getElementById("toast");
  let toastTimer = 0;

  const showToast = (message) => {
    if (!toastEl) return;
    window.clearTimeout(toastTimer);
    toastEl.textContent = message;
    toastEl.hidden = false;
    window.requestAnimationFrame(() => {
      toastEl.classList.add("is-visible");
    });

    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
      window.setTimeout(() => {
        if (!toastEl.classList.contains("is-visible")) {
          toastEl.hidden = true;
        }
      }, 240);
    }, 3600);
  };

  document.querySelectorAll('[data-placeholder="true"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const platform = link.getAttribute("data-platform") || "Dieser Kanal";
      showToast(`${platform} folgt in Kürze – Link kann jederzeit in index.html hinterlegt werden.`);
    });
  });
})();
