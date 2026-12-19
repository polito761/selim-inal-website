(() => {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Mobile Navigation
  const navToggle = document.querySelector(".nav-toggle");
  const primaryNav = document.getElementById("primary-nav");

  if (navToggle && primaryNav) {
    const closeMenu = () => {
      primaryNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    };

    navToggle.addEventListener("click", () => {
      const isOpen = primaryNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    primaryNav.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    });
  }

  // Projekt-Filter-Tabs
  const filterTabs = Array.from(document.querySelectorAll(".filter-tab"));
  const projectCards = Array.from(document.querySelectorAll(".project-card"));
  const emptyState = document.getElementById("empty-state");

  const applyFilter = (category) => {
    let visibleCount = 0;

    projectCards.forEach((card) => {
      const cardCategory = card.dataset.category || "";
      const matches = category === "alle" || cardCategory === category;
      card.classList.toggle("is-hidden", !matches);
      if (matches) {
        visibleCount += 1;
      }
    });

    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
    }
  };

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const selectedFilter = tab.dataset.filter || "alle";

      filterTabs.forEach((otherTab) => {
        const isCurrent = otherTab === tab;
        otherTab.classList.toggle("is-active", isCurrent);
        otherTab.setAttribute("aria-selected", String(isCurrent));
      });

      applyFilter(selectedFilter);
    });
  });
})();

// --- Language Switcher (DE / EN) ---
(() => {
  const toggleBtn = document.getElementById("lang-toggle");
  if (!toggleBtn) return;

  const translations = {
    en: {
      nav: ["About", "Projects", "Links"],
      heroBadge: "Creator Hub & Portfolio",
      heroSlogan: "Ideas, projects & everything created in between.",
      heroPrimary: "View Projects",
      heroGhost: "About Me",
      aboutEyebrow: "01 / About Me",
      aboutHeading: "Interdisciplinary by conviction.",
      aboutText:
        "As an author, developer, and creator, I combine storytelling, software development, and design. Whether interactive web experiences, indie games, or books—at the core is always the joy of turning ideas into clean, tangible experiences. Here you'll find selected works, ongoing experiments, and latest releases.",
      pills: ["Books & Writing", "Games & Interactive", "Music & Sound", "Experiments & Tools"],
      projectsEyebrow: "02 / Projects",
      projectsHeading: "Selection & Releases",
      tabs: ["All", "Book", "Games", "Music", "Other"],
      linksEyebrow: "03 / Social Media & Links",
      linksHeading: "Connect & Follow",
      linksSubtitle: "All platforms and channels at a glance — updates, thoughts, and new releases."
    },
    de: {
      nav: ["Über mich", "Projekte", "Links"],
      heroBadge: "Creator-Hub & Portfolio",
      heroSlogan: "Ideen, Projekte & alles, was dazwischen entsteht.",
      heroPrimary: "Projekte ansehen",
      heroGhost: "Über mich",
      aboutEyebrow: "01 / Über mich",
      aboutHeading: "Interdisziplinär aus Überzeugung.",
      aboutText:
        "Als Autor, Entwickler und Kreativer verbinde ich Storytelling, Softwareentwicklung und Design. Ob interaktive Web-Erlebnisse, eigene Spieleprojekte oder Bücher – im Mittelpunkt steht für mich die Freude daran, Ideen sauber umzusetzen und für andere erlebbar zu machen. Auf dieser Seite finden sich ausgewählte Arbeiten, laufende Experimente und aktuelle Veröffentlichungen.",
      pills: ["Bücher & Texte", "Spiele & Interaktives", "Musik & Sound", "Experimente & Tools"],
      projectsEyebrow: "02 / Projekte",
      projectsHeading: "Auswahl & Veröffentlichungen",
      tabs: ["Alle", "Buch", "Spiele", "Musik", "Sonstiges"],
      linksEyebrow: "03 / Social Media & Links",
      linksHeading: "Vernetzen & Folgen",
      linksSubtitle: "Alle Plattformen und Kanäle auf einen Blick – hier teile ich Updates, Gedanken und neue Releases."
    }
  };

  function applyLang(lang) {
    const t = translations[lang] || translations.de;
    document.documentElement.lang = lang;
    toggleBtn.textContent = lang === "de" ? "EN" : "DE";

    const navLinks = document.querySelectorAll("#primary-nav .nav-link");
    navLinks.forEach((el, i) => { if (t.nav[i]) el.textContent = t.nav[i]; });

    const badge = document.querySelector(".hero-badge span:last-child");
    if (badge) badge.textContent = t.heroBadge;
    const slogan = document.querySelector(".hero-slogan");
    if (slogan) slogan.textContent = t.heroSlogan;
    const heroPrimary = document.querySelector(".hero-actions .btn-primary span");
    if (heroPrimary) heroPrimary.textContent = t.heroPrimary;
    const heroGhost = document.querySelector(".hero-actions .btn-ghost");
    if (heroGhost) heroGhost.textContent = t.heroGhost;

    const aboutEyebrow = document.querySelector("#ueber-mich .section-eyebrow");
    if (aboutEyebrow) aboutEyebrow.textContent = t.aboutEyebrow;
    const aboutHeading = document.getElementById("about-heading");
    if (aboutHeading) aboutHeading.textContent = t.aboutHeading;
    const aboutText = document.querySelector(".about-text");
    if (aboutText) aboutText.textContent = t.aboutText;
    document.querySelectorAll(".interest-pills li").forEach((el, i) => {
      if (t.pills[i]) el.textContent = t.pills[i];
    });

    const projEyebrow = document.querySelector("#projekte .section-eyebrow");
    if (projEyebrow) projEyebrow.textContent = t.projectsEyebrow;
    const projHeading = document.getElementById("projects-heading");
    if (projHeading) projHeading.textContent = t.projectsHeading;
    document.querySelectorAll(".filter-tab").forEach((el, i) => {
      if (t.tabs[i]) el.textContent = t.tabs[i];
    });

    const linksEyebrow = document.querySelector("#links .section-eyebrow");
    if (linksEyebrow) linksEyebrow.textContent = t.linksEyebrow;
    const linksHeading = document.getElementById("links-heading");
    if (linksHeading) linksHeading.textContent = t.linksHeading;
    const linksSub = document.querySelector("#links .section-subtitle");
    if (linksSub) linksSub.textContent = t.linksSubtitle;

    localStorage.setItem("site_lang", lang);
  }

  const saved = localStorage.getItem("site_lang") || "de";
  if (saved === "en") applyLang("en");

  toggleBtn.addEventListener("click", () => {
    const next = document.documentElement.lang === "en" ? "de" : "en";
    applyLang(next);
  });
})();
