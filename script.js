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
