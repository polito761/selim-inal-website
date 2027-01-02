(() => {
  "use strict";

  const root = document.documentElement;
  root.classList.add("js-ready");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const supportsFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  /* --------------------------------------------------------------------------
     1. Aktuelles Jahr im Footer
     -------------------------------------------------------------------------- */
  const setYear = () => {
    const yearEl = document.getElementById("current-year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  };
  setYear();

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
  const filterBar = document.querySelector(".filter-bar");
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

  const repositionActive = () => {
    const current = filterTabs.find((tab) => tab.classList.contains("is-active"));
    positionIndicator(current);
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

    projectCards.forEach((card) => {
      const cardCategory = card.dataset.category || "";
      const matches = activeCategory === "alle" || cardCategory === activeCategory;

      card.classList.toggle("is-hidden", !matches);
      card.classList.remove("is-entering");

      if (matches) {
        visibleCount += 1;
        card.classList.add("is-visible");

        if (animate && !prefersReducedMotion.matches) {
          void card.offsetWidth;
          card.style.animationDelay = `${Math.min((visibleCount - 1) * 45, 180)}ms`;
          card.classList.add("is-entering");
        }
      }
    });

    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
    }

    positionIndicator(targetTab, announce);

    if (announce && filterStatus) {
      const label = targetTab.querySelector(".tab-label")?.textContent || activeCategory;
      const isEn = root.lang === "en";
      const noun = isEn
        ? visibleCount === 1
          ? "project"
          : "projects"
        : visibleCount === 1
          ? "Projekt"
          : "Projekte";
      filterStatus.textContent = isEn
        ? `Category ${label} selected: ${visibleCount} ${noun} shown.`
        : `Kategorie ${label} ausgewählt: ${visibleCount} ${noun} angezeigt.`;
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
        // file:// sicher ignorieren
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
        href && href.startsWith("#") ? document.querySelector(href) : projectsSection;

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
     8. Sprachumschalter (DE / EN)
     -------------------------------------------------------------------------- */
  const toggleBtn = document.getElementById("lang-toggle");
  if (toggleBtn) {
    const translations = {
      en: {
        skip: "Skip to main content",
        nav: ["About", "Projects", "Links"],
        heroBadge: "Creator Hub & Portfolio",
        heroSloganHtml: 'Ideas, projects &amp; everything <span class="slogan-accent">created in between.</span>',
        heroPrimary: "View Projects",
        heroGhost: "About Me",
        heroPanelLabel: "CURRENT RELEASES",
        heroFeatureKicker: "Published · 5.0 ★ on Amazon",
        heroFeatureTitle: "General Relationship Code",
        discBuch: "Book & Writing",
        discBuchState: "Live",
        discSpiele: "Wikipedia RPG",
        discSpieleState: "Play",
        discSonstiges: "Vocal Analyzer",
        discSonstigesState: "Download",
        scrollCue: "SCROLL",
        aboutEyebrow: "01 / About Me",
        aboutHeading: "Writing, Building, Experimenting.",
        prin1Label: "Approach",
        prin1Val: "Open across mediums",
        prin2Label: "Focus",
        prin2Val: "Books, games & web",
        prin3Label: "Place",
        prin3Val: "Central archive & hub",
        aboutText:
          "I'm Selim. I write books, build small games, and enjoy trying out new ideas on the web. Whatever I enjoy making (and whatever turns out well) ends up here.",
        privateLabel: "Private Area:",
        privateBody:
          "Welcome! Here you'll find personal notes, exclusive insights, and direct info for selected contacts.",
        exploreLabel: "EXPLORE AREAS",
        chips: ["Books & Writing", "Games & Interactive", "Experiments & Tools"],
        projectsEyebrow: "02 / Projects",
        projectsHeading: "Selection & Releases",
        tabs: ["All", "Book", "Games", "Other"],
        bookCoverTitle: "General<br />Relationship<br />Code",
        bookCoverSubtitle: "A Law Book for Interpersonal Connections",
        bookCat: "Book",
        bookRating: '5.0 <span class="rating-star" aria-hidden="true">★</span> on Amazon',
        bookFeatured: "Featured",
        bookTitle: "General Relationship Code: A Law Book for Interpersonal Connections",
        bookAuthor: "by Selim Inal",
        bookDesc:
          "A lighthearted yet structured look at human relationships through clear paragraphs. A modern law book about closeness, expectations, and everything in between.",
        spec1Label: "Format",
        spec1Val: "Book / Publication",
        spec2Label: "Rating",
        spec2Val: "5.0 out of 5 stars",
        spec3Label: "Available on",
        spec3Val: "Amazon",
        bookBtn: "View on Amazon",
        abgbAppCat: "Book",
        abgbAppTitle: "ABGB — Digital Code & Case Analysis",
        abgbAppDesc: "The General Relationship Code as a web app: all 188 sections with full-text search and clickable cross-references, catalog (A–K), interactive case analysis, and local problem-score calculator.",
        abgbAppBtn: "Open Web App",
        bookHref: "https://www.amazon.de/General-Relationship-Code-Selim-Inal/dp/B0HKV5KPW6",
        gameCat: "Games",
        gameTitle: "Wikipedia RPG",
        gameDesc:
          "An interactive browser RPG built around Wikipedia articles. Pick a topic, fight through linked articles, and learn something new along the way.",
        gameBtn: "Play Now",
        peelDesc: "Original RPG (Godot 4) with story, boss fights, original lore, and a save system — available for Windows, demo, and Android on itch.io.",
        peelBtn: "View on itch.io",
        dreamDesc: "Atmospheric indie adventure on itch.io — dark mood, narrative focus, and a distinct game world.",
        dreamBtn: "Play on itch.io",
        eelDesc: "Original simulation game on itch.io centered on chaos, timing, and surprising mechanics.",
        eelBtn: "View on itch.io",
        flankDesc: "Fast-paced indie platformer on itch.io — precise jumps, fluid movement, and tight levels.",
        flankBtn: "Play on itch.io",
        vocalCat: "App & Tools",
        vocalTitle: "Vocal Analyzer",
        vocalDesc: "Singing analysis app for Windows with a custom C++17 audio core (Hz/cent detection), synced lyrics, piano roll, and score export.",
        vocalBtn: "Download for Windows (.zip)",
        vocalAndroidBtn: "Android App (.apk · 20 MB)",
        cursorCat: "App & Tools",
        cursorTitle: "Cursor Studio",
        cursorDesc: "All-in-One custom cursor builder for Windows: design every mouse pointer individually or together and install directly.",
        cursorBtn: "Download for Windows (.zip)",
        emptyState: "No projects have been added to this category yet.",
        linksEyebrow: "03 / Social Media & Links",
        linksHeading: "Connect & Follow",
        linksSubtitle: "All my channels in one place. Updates, thoughts, and new releases.",
        handleAmazon: "Books & Publications",
        handleMedium: "Writing & Articles",
        handlePaypal: "Support",
        nameEmail: "Email",
        handleEmail: "Direct contact",
        socialToggle: "Social Media",
        contactEyebrow: "Contact",
        contactTitle: "Send a direct message",
        labelName: "Name",
        placeholderName: "Your name",
        labelEmail: "Email",
        placeholderEmail: "your@email.com",
        labelMessage: "Message",
        placeholderMessage: "What's it about?",
        contactSubmit: "Send message",
        contactNoteHtml:
          'Note: Submitting opens your email client; no form data is stored on a server (<a href="datenschutz.html">Privacy Policy</a>).',
        impressum: "Imprint",
        datenschutz: "Privacy",
        backToTop: "Back to top",
        footerText: "Ideas, projects &amp; everything in between."
      },
      de: {
        skip: "Zum Hauptinhalt springen",
        nav: ["Über mich", "Projekte", "Links"],
        heroBadge: "Creator-Hub & Portfolio",
        heroSloganHtml: 'Ideen, Projekte &amp; alles, <span class="slogan-accent">was dazwischen entsteht.</span>',
        heroPrimary: "Projekte ansehen",
        heroGhost: "Über mich",
        heroPanelLabel: "AKTUELLE RELEASES",
        heroFeatureKicker: "Veröffentlicht · 5,0 ★ auf Amazon",
        heroFeatureTitle: "Allgemeines Beziehungsgesetzbuch",
        discBuch: "Buch & Texte",
        discBuchState: "Live",
        discSpiele: "Wikipedia RPG",
        discSpieleState: "Spielen",
        discSonstiges: "Vocal Analyzer",
        discSonstigesState: "Download",
        scrollCue: "SCROLLEN",
        aboutEyebrow: "01 / Über mich",
        aboutHeading: "Schreiben, Bauen, Ausprobieren.",
        prin1Label: "Ansatz",
        prin1Val: "Offen über Medien hinweg",
        prin2Label: "Fokus",
        prin2Val: "Bücher, Spiele & Web",
        prin3Label: "Ort",
        prin3Val: "Zentrales Archiv & Hub",
        aboutText:
          "Ich bin Selim. Ich schreibe Bücher, baue kleine Spiele und probiere gerne neue Ideen im Web aus. Was mir Spaß macht und am Ende funktioniert, landet hier auf dieser Seite.",
        privateLabel: "Privater Bereich:",
        privateBody:
          "Willkommen! Hier stehen persönliche Notizen, exklusive Einblicke und direkte Infos für ausgewählte Kontakte.",
        exploreLabel: "BEREICHE ERKUNDEN",
        chips: ["Bücher & Texte", "Spiele & Interaktives", "Experimente & Tools"],
        projectsEyebrow: "02 / Projekte",
        projectsHeading: "Auswahl & Veröffentlichungen",
        tabs: ["Alle", "Buch", "Spiele", "Sonstiges"],
        bookCoverTitle: "Allgemeines<br />Beziehungs-<br />gesetzbuch",
        bookCoverSubtitle: "Ein Gesetzbuch für zwischenmenschliche Verbindungen",
        bookCat: "Buch",
        bookRating: '5,0 <span class="rating-star" aria-hidden="true">★</span> auf Amazon',
        bookFeatured: "Hervorgehoben",
        bookTitle: "Allgemeines Beziehungsgesetzbuch: Ein Gesetzbuch für zwischenmenschliche Verbindungen",
        bookAuthor: "von Selim Inal",
        bookDesc:
          "Zwischenmenschliche Beziehungen mit einem Augenzwinkern und klaren Paragrafen betrachtet. Ein modernes Gesetzbuch über Nähe, Erwartungen und all das, was zwischen Menschen passiert.",
        spec1Label: "Format",
        spec1Val: "Buch / Veröffentlichung",
        spec2Label: "Bewertung",
        spec2Val: "5,0 von 5 Sternen",
        spec3Label: "Erhältlich bei",
        spec3Val: "Amazon",
        bookBtn: "Auf Amazon ansehen",
        abgbAppCat: "Buch",
        abgbAppTitle: "ABGB — Digitaler Kodex & Fallanalyse",
        abgbAppDesc: "Das Allgemeine Beziehungsgesetzbuch als seriöse Web-App: alle 188 Paragrafen mit Volltextsuche und klickbaren Querverweisen, Bußgeldkatalog (A–K), interaktive Fallanalyse sowie lokaler Problemwert-Rechner.",
        abgbAppBtn: "Web-App öffnen",
        bookHref: "https://amzn.eu/d/0gf4ubMh",
        gameCat: "Spiele",
        gameTitle: "Wikipedia RPG",
        gameDesc:
          "Ein interaktives Browser-Rollenspiel rund um Wikipedia-Artikel. Such dir ein Thema aus, kämpfe dich durch verknüpfte Artikel und lern dabei spielerisch Neues.",
        gameBtn: "Jetzt spielen",
        peelDesc: "Eigenes Rollenspiel (Godot 4) mit Story, Bosskämpfen, eigener Lore und Speicher-System – verfügbar für Windows, Demo und Android auf itch.io.",
        peelBtn: "Auf itch.io ansehen",
        dreamDesc: "Atmosphärisches Indie-Adventure auf itch.io – düstere Stimmung, erzählerischer Fokus und eigenständige Spielwelt.",
        dreamBtn: "Auf itch.io spielen",
        eelDesc: "Eigenes Simulations-Spiel auf itch.io rund um Chaos, Timing und überraschende Spielmechaniken.",
        eelBtn: "Auf itch.io ansehen",
        flankDesc: "Schneller Indie-Platformer auf itch.io – präzise Sprünge, flüssiges Movement und knackige Level.",
        flankBtn: "Auf itch.io spielen",
        vocalAndroidBtn: "Android App (.apk · 20 MB)",
        vocalCat: "App & Tools",
        vocalTitle: "Vocal Analyzer",
        vocalDesc: "Gesangs-Analyse-App für Windows mit eigenem C++17-Audio-Kern (Hz/Cent-Erkennung), synchronisierten Lyrics, 12 kombinierbaren Genres, lokalem Fortschritts-Archiv und optionalem KI-Coaching.",
        vocalBtn: "Für Windows herunterladen (.zip)",
        cursorCat: "App & Tools",
        cursorTitle: "Cursor Studio",
        cursorDesc: "All-in-One Custom Builder für Windows: jeden Mauszeiger einzeln oder alle zusammen gestalten (inkl. blaues Schwert, Sci-Fi, Glow & animiertem Lade-Zeiger), eigene Dateien (.png/.cur/.ani) importieren, freie Modelle speichern sowie Icons (.ico) und Wallpaper generieren.",
        cursorBtn: "Für Windows herunterladen (.zip)",
        emptyState: "In dieser Kategorie sind aktuell noch keine Projekte eingetragen.",
        linksEyebrow: "03 / Social Media & Links",
        linksHeading: "Vernetzen & Folgen",
        linksSubtitle: "Alle meine Kanäle auf einen Blick. Hier teile ich Updates, Gedanken und neue Releases.",
        handleAmazon: "Buch & Veröffentlichungen",
        handleMedium: "Texte & Artikel",
        handlePaypal: "Unterstützen",
        nameEmail: "E-Mail",
        handleEmail: "Direktkontakt",
        socialToggle: "Social Media",
        contactEyebrow: "Kontakt",
        contactTitle: "Direkt eine Nachricht senden",
        labelName: "Name",
        placeholderName: "Dein Name",
        labelEmail: "E-Mail",
        placeholderEmail: "deine@email.de",
        labelMessage: "Nachricht",
        placeholderMessage: "Worum geht es?",
        contactSubmit: "Nachricht senden",
        contactNoteHtml:
          'Hinweis: Beim Absenden öffnet sich dein E-Mail-Programm; es werden keine Formulardaten auf einem Server gespeichert (<a href="datenschutz.html">Datenschutz</a>).',
        impressum: "Impressum",
        datenschutz: "Datenschutz",
        backToTop: "Nach oben",
        footerText: "Ideen, Projekte &amp; alles dazwischen."
      }
    };

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    const setHtml = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = val;
    };

    const applyLang = (lang) => {
      const t = translations[lang] || translations.de;
      root.lang = lang;
      toggleBtn.textContent = lang === "de" ? "EN" : "DE";

      setText("skip-link", t.skip);
      document.querySelectorAll("#primary-nav .nav-label").forEach((el, i) => {
        if (t.nav[i]) el.textContent = t.nav[i];
      });

      setText("hero-badge-text", t.heroBadge);
      setHtml("hero-slogan", t.heroSloganHtml);
      const heroPrimarySpan = document.querySelector("#hero-primary-btn span");
      if (heroPrimarySpan) heroPrimarySpan.textContent = t.heroPrimary;
      setText("hero-ghost-btn", t.heroGhost);
      setText("hero-panel-label", t.heroPanelLabel);
      setText("hero-feature-kicker", t.heroFeatureKicker);
      setText("hero-feature-title", t.heroFeatureTitle);
      setText("disc-buch", t.discBuch);
      setText("disc-buch-state", t.discBuchState);
      setText("disc-spiele", t.discSpiele);
      setText("disc-spiele-state", t.discSpieleState);
      setText("disc-sonstiges", t.discSonstiges);
      setText("disc-sonstiges-state", t.discSonstigesState);
      setText("scroll-cue-label", t.scrollCue);

      setText("about-eyebrow", t.aboutEyebrow);
      setText("about-heading-text", t.aboutHeading);
      setText("prin-1-label", t.prin1Label);
      setText("prin-1-val", t.prin1Val);
      setText("prin-2-label", t.prin2Label);
      setText("prin-2-val", t.prin2Val);
      setText("prin-3-label", t.prin3Label);
      setText("prin-3-val", t.prin3Val);
      setText("about-text", t.aboutText);
      setText("private-about-label", t.privateLabel);
      setText("private-about-body", t.privateBody);
      setText("about-explore-label", t.exploreLabel);
      setText("chip-buch", t.chips[0]);
      setText("chip-spiele", t.chips[1]);
      setText("chip-sonstiges", t.chips[2]);

      setText("projects-eyebrow", t.projectsEyebrow);
      setText("projects-heading", t.projectsHeading);
      document.querySelectorAll(".filter-tab .tab-label").forEach((el, i) => {
        if (t.tabs[i]) el.textContent = t.tabs[i];
      });

      setHtml("book-cover-title", t.bookCoverTitle);
      setText("book-cover-subtitle", t.bookCoverSubtitle);
      setText("book-cat-badge", t.bookCat);
      setHtml("book-rating-badge", `<span>${t.bookRating}</span>`);
      setText("book-featured-pill", t.bookFeatured);
      setText("book-title", t.bookTitle);
      setText("book-author", t.bookAuthor);
      setText("book-description", t.bookDesc);
      setText("spec-1-label", t.spec1Label);
      setText("spec-1-val", t.spec1Val);
      setText("spec-2-label", t.spec2Label);
      setText("spec-2-val", t.spec2Val);
      setText("spec-3-label", t.spec3Label);
      setText("spec-3-val", t.spec3Val);

      const bookCta = document.getElementById("book-cta");
      if (bookCta) {
        bookCta.href = t.bookHref;
        const span = bookCta.querySelector("span");
        if (span) span.textContent = t.bookBtn;
      }

      const socialAmazon = document.getElementById("social-amazon-link");
      if (socialAmazon) socialAmazon.href = t.bookHref;

      setText("abgb-app-cat-badge", t.abgbAppCat);
      setText("abgb-app-title", t.abgbAppTitle);
      setText("abgb-app-description", t.abgbAppDesc);
      const abgbAppCtaSpan = document.querySelector("#abgb-app-cta span");
      if (abgbAppCtaSpan && t.abgbAppBtn) abgbAppCtaSpan.textContent = t.abgbAppBtn;
      setText("game-cat-badge", t.gameCat);
      setText("game-title", t.gameTitle);
      setText("game-description", t.gameDesc);
      const gameCtaSpan = document.querySelector("#game-cta span");
      if (gameCtaSpan) gameCtaSpan.textContent = t.gameBtn;
      setText("peel-cat-badge", t.gameCat);
      setText("peel-description", t.peelDesc);
      setText("peel-cta-label", t.peelBtn);
      setText("dream-cat-badge", t.gameCat);
      setText("dream-description", t.dreamDesc);
      setText("dream-cta-label", t.dreamBtn);
      setText("eel-cat-badge", t.gameCat);
      setText("eel-description", t.eelDesc);
      setText("eel-cta-label", t.eelBtn);
      setText("flank-cat-badge", t.gameCat);
      setText("flank-description", t.flankDesc);
      setText("flank-cta-label", t.flankBtn);
      const vocalAndroidSpan = document.querySelector("#vocal-android-cta span");
      if (vocalAndroidSpan && t.vocalAndroidBtn) vocalAndroidSpan.textContent = t.vocalAndroidBtn;
      setText("vocal-cat-badge", t.vocalCat);
      setText("vocal-title", t.vocalTitle);
      setText("vocal-description", t.vocalDesc);
      const vocalCtaSpan = document.querySelector("#vocal-cta span");
      if (vocalCtaSpan) vocalCtaSpan.textContent = t.vocalBtn;
      setText("cursor-cat-badge", t.cursorCat);
      setText("cursor-title", t.cursorTitle);
      setText("cursor-description", t.cursorDesc);
      const cursorCtaSpan = document.querySelector("#cursor-cta span");
      if (cursorCtaSpan && t.cursorBtn) cursorCtaSpan.textContent = t.cursorBtn;
      setText("empty-state", t.emptyState);

      setText("links-eyebrow", t.linksEyebrow);
      setText("links-heading", t.linksHeading);
      setText("links-subtitle", t.linksSubtitle);
      setText("handle-amazon", t.handleAmazon);
      setText("handle-medium", t.handleMedium);
      setText("handle-paypal", t.handlePaypal);
      setText("name-email", t.nameEmail);
      setText("handle-email", t.handleEmail);
      setText("social-accordion-label", t.socialToggle);

      setText("contact-eyebrow", t.contactEyebrow);
      setText("contact-form-title", t.contactTitle);
      setText("label-name", t.labelName);
      setText("label-email", t.labelEmail);
      setText("label-message", t.labelMessage);
      const cName = document.getElementById("contact-name");
      if (cName) cName.placeholder = t.placeholderName;
      const cEmail = document.getElementById("contact-email");
      if (cEmail) cEmail.placeholder = t.placeholderEmail;
      const cMsg = document.getElementById("contact-message");
      if (cMsg) cMsg.placeholder = t.placeholderMessage;
      setText("contact-submit", t.contactSubmit);
      setHtml("contact-note", t.contactNoteHtml);

      setText("link-impressum", t.impressum);
      setText("link-datenschutz", t.datenschutz);
      const bttSpan = document.querySelector("#back-to-top span");
      if (bttSpan) bttSpan.textContent = t.backToTop;

      const footerCopy = document.getElementById("footer-copy");
      if (footerCopy) {
        footerCopy.innerHTML = `© <span id="current-year">${new Date().getFullYear()}</span> Selim Inal. ${t.footerText}`;
      }

      try {
        localStorage.setItem("site_lang", lang);
      } catch {
        // ignore storage restrictions
      }

      repositionActive();
    };

    try {
      const saved = localStorage.getItem("site_lang") || "de";
      if (saved === "en") applyLang("en");
    } catch {
      // default DE
    }

    toggleBtn.addEventListener("click", () => {
      const next = root.lang === "en" ? "de" : "en";
      applyLang(next);
    });
  }

  /* --------------------------------------------------------------------------
     9. Privater Bereich (8-stelliger Code)
     -------------------------------------------------------------------------- */
  const unlockBtn = document.getElementById("unlock-btn");
  const privateBox = document.getElementById("private-about");
  if (unlockBtn && privateBox) {
    const ACCESS_CODE = "28082026";

    unlockBtn.addEventListener("click", () => {
      if (!privateBox.hidden) {
        privateBox.hidden = true;
        unlockBtn.textContent = "🔒";
        return;
      }
      const promptMsg =
        root.lang === "en" ? "Please enter the 8-digit code:" : "Bitte 8-stelligen Code eingeben:";
      const entered = window.prompt(promptMsg);
      if (entered === null) return;
      if (entered.trim() === ACCESS_CODE) {
        privateBox.hidden = false;
        unlockBtn.textContent = "🔓";
      } else {
        window.alert(root.lang === "en" ? "Wrong code." : "Falscher Code.");
      }
    });
  }

  /* --------------------------------------------------------------------------
     10. Kontaktformular (öffnet E-Mail-Programm)
     -------------------------------------------------------------------------- */
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("contact-name")?.value.trim() || "";
      const email = document.getElementById("contact-email")?.value.trim() || "";
      const msg = document.getElementById("contact-message")?.value.trim() || "";
      const subject = encodeURIComponent(`Nachricht von ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nE-Mail: ${email}\n\n${msg}`);
      window.location.href = `mailto:studioselim00@gmail.com?subject=${subject}&body=${body}`;
    });
  }
})();

