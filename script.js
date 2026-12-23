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
      aboutEyebrow: "About Me",
      aboutHeading: "Writing, Building, Experimenting.",
      aboutText:
        "I'm Selim. I write books, build small games, and enjoy trying out new ideas on the web. Whatever I enjoy making—and whatever turns out well—ends up here.",
      pills: ["Books & Writing", "Games & Interactive", "Music & Sound", "Experiments & Tools"],
      projectsEyebrow: "Projects",
      projectsHeading: "Selection & Releases",
      tabs: ["All", "Book", "Games", "Other"],
      linksEyebrow: "Social Media & Links",
      linksHeading: "Connect & Follow",
      linksSubtitle: "All platforms and channels at a glance — updates, thoughts, and new releases.",
      socialToggle: "Show Social Media & Links"
    },
    de: {
      nav: ["Über mich", "Projekte", "Links"],
      heroBadge: "Creator-Hub & Portfolio",
      heroSlogan: "Ideen, Projekte & alles, was dazwischen entsteht.",
      heroPrimary: "Projekte ansehen",
      heroGhost: "Über mich",
      aboutEyebrow: "Über mich",
      aboutHeading: "Schreiben, Bauen, Ausprobieren.",
      aboutText:
        "Ich bin Selim. Ich schreibe Bücher, baue kleine Spiele und probiere gerne neue Ideen im Web aus. Was mir Spaß macht und am Ende funktioniert, landet hier auf dieser Seite.",
      pills: ["Bücher & Texte", "Spiele & Interaktives", "Musik & Sound", "Experimente & Tools"],
      projectsEyebrow: "Projekte",
      projectsHeading: "Auswahl & Veröffentlichungen",
      tabs: ["Alle", "Buch", "Spiele", "Sonstiges"],
      linksEyebrow: "Social Media & Links",
      linksHeading: "Vernetzen & Folgen",
      linksSubtitle: "Alle Plattformen und Kanäle auf einen Blick – hier teile ich Updates, Gedanken und neue Releases.",
      socialToggle: "Social Media & Links anzeigen"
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
    const socialToggleLabel = document.getElementById("social-accordion-label");
    if (socialToggleLabel && t.socialToggle) socialToggleLabel.textContent = t.socialToggle;

    const projectCards = document.querySelectorAll(".project-card");
    const enCards = [
      {
        title: "General Relationship Code: A Law Book for Interpersonal Connections",
        author: "by Selim Inal",
        desc: "A lighthearted yet structured look at human relationships through clear paragraphs—a modern law book about closeness, expectations, and everything in between.",
        btn: "View on Amazon",
        href: "https://www.amazon.de/General-Relationship-Code-Selim-Inal/dp/B0HKV5KPW6"
      },
      {
        title: "Wikipedia RPG",
        desc: "An interactive browser RPG built around Wikipedia articles—explore topics, master connections, and rediscover knowledge playfully.",
        btn: "Play Now"
      }
    ];
    const deCards = [
      {
        title: "Allgemeines Beziehungsgesetzbuch: Ein Gesetzbuch für zwischenmenschliche Verbindungen",
        author: "von Selim Inal",
        desc: "Zwischenmenschliche Beziehungen mit einem Augenzwinkern und klaren Paragrafen betrachtet – ein modernes Gesetzbuch über Nähe, Erwartungen und all das, was zwischen Menschen passiert.",
        btn: "Auf Amazon ansehen",
        href: "https://amzn.eu/d/0gf4ubMh"
      },
      {
        title: "Wikipedia RPG",
        desc: "Ein interaktives Browser-Rollenspiel rund um Wikipedia-Artikel – erkunde Themen, meistere Verknüpfungen und entdecke Wissen spielerisch neu.",
        btn: "Jetzt spielen"
      }
    ];
    const cardData = lang === "en" ? enCards : deCards;
    cardData.forEach((c, idx) => {
      const card = projectCards[idx];
      if (!card) return;
      const titleEl = card.querySelector(".project-title");
      if (titleEl && c.title) titleEl.textContent = c.title;
      const authorEl = card.querySelector(".project-author");
      if (authorEl && c.author) authorEl.textContent = c.author;
      const descEl = card.querySelector(".project-description");
      if (descEl && c.desc) descEl.textContent = c.desc;
      const btnLink = card.querySelector(".project-actions a.btn");
      if (btnLink && c.href) btnLink.href = c.href;
      const btnSpan = card.querySelector(".project-actions .btn span");
      if (btnSpan && c.btn) btnSpan.textContent = c.btn;
    });

    const footerP = document.querySelector(".footer-inner p");
    if (footerP) {
      const yr = new Date().getFullYear();
      footerP.innerHTML = lang === "en"
        ? `© <span id="current-year">${yr}</span> Selim Inal. Ideas, projects &amp; everything in between.`
        : `© <span id="current-year">${yr}</span> Selim Inal. Ideen, Projekte &amp; alles dazwischen.`;
    }

    localStorage.setItem("site_lang", lang);
  }

  const saved = localStorage.getItem("site_lang") || "de";
  if (saved === "en") applyLang("en");

  toggleBtn.addEventListener("click", () => {
    const next = document.documentElement.lang === "en" ? "de" : "en";
    applyLang(next);
  });
})();

// --- Private About Unlock (8-digit code) ---
(() => {
  const unlockBtn = document.getElementById("unlock-btn");
  const privateBox = document.getElementById("private-about");
  if (!unlockBtn || !privateBox) return;

  const ACCESS_CODE = "28082026";

  unlockBtn.addEventListener("click", () => {
    if (!privateBox.hidden) {
      privateBox.hidden = true;
      unlockBtn.textContent = "🔒";
      return;
    }
    const entered = window.prompt("Bitte 8-stelligen Code eingeben:");
    if (entered === null) return;
    if (entered.trim() === ACCESS_CODE) {
      privateBox.hidden = false;
      unlockBtn.textContent = "🔓";
    } else {
      window.alert("Falscher Code.");
    }
  });
})();

// --- Contact Form ---
(() => {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("contact-name")?.value.trim() || "";
    const email = document.getElementById("contact-email")?.value.trim() || "";
    const msg = document.getElementById("contact-message")?.value.trim() || "";
    const subject = encodeURIComponent(`Nachricht von ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nE-Mail: ${email}\n\n${msg}`);
    window.location.href = `mailto:inal.selim2888@gmail.com?subject=${subject}&body=${body}`;
  });
})();
