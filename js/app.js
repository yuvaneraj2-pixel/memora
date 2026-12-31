/* ==========================================================================
   MEMORA — Client-Side Router, Navigation & App Bootstrap
   Hash routing works seamlessly on static hosts, preview servers, & refresh.
   ========================================================================== */

(() => {
  const routes = {
    "/": {
      page: "home",
      title: "MEMORA — Every Memory Deserves a Website"
    },
    "/sample": {
      page: "sample",
      title: "Explore Sample Website — MEMORA"
    },
    "/packages": {
      page: "packages",
      title: "Packages & Order (₹699) — MEMORA"
    },
    "/details": {
      page: "details",
      title: "All Details & FAQs — MEMORA"
    },
    "/contact": {
      page: "contact",
      title: "Contact Studio — MEMORA"
    }
  };

  function parseHash() {
    const raw = window.location.hash.replace(/^#/, "") || "/";
    const [pathPart, queryPart] = raw.split("?");
    const normalizedPath = pathPart.startsWith("/") ? pathPart : `/${pathPart}`;
    const params = {};
    if (queryPart) {
      const sp = new URLSearchParams(queryPart);
      for (const [k, v] of sp.entries()) params[k] = v;
    }
    return { path: routes[normalizedPath] ? normalizedPath : "/", params };
  }

  function updateActiveNav(path) {
    document.querySelectorAll("[data-route]").forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("data-route") === path);
    });
  }

  function renderRoute() {
    const { path, params } = parseHash();
    const meta = routes[path];
    const pageModule = window.MEMORA_PAGES[meta.page];
    const outlet = document.getElementById("main-content");
    if (!outlet || !pageModule) return;

    document.title = meta.title;
    updateActiveNav(path);

    outlet.innerHTML = pageModule.render(params);
    if (typeof pageModule.mount === "function") {
      pageModule.mount(params);
    }

    window.MEMORA_CORE.initReveals(outlet);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function initDrawer() {
    const toggle = document.getElementById("menu-toggle");
    const drawer = document.getElementById("mobile-drawer");
    if (!toggle || !drawer) return;

    const setOpen = (open) => {
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      toggle.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    };

    toggle.addEventListener("click", () => {
      setOpen(!drawer.classList.contains("is-open"));
    });

    drawer.querySelectorAll("[data-close-drawer], .mobile-nav-link").forEach((el) => {
      el.addEventListener("click", () => setOpen(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        setOpen(false);
      }
    });
  }

  function initChrome() {
    const header = document.getElementById("site-header");
    const backBtn = document.getElementById("back-to-top");
    const yearEl = document.getElementById("current-year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    const onScroll = () => {
      const y = window.scrollY;
      if (header) header.classList.toggle("is-scrolled", y > 18);
      if (backBtn) backBtn.classList.toggle("is-visible", y > 380);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (backBtn) {
      backBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    // Global floating music button so visitors can always pause audio on any page
    const floatMusicBtn = document.getElementById("floating-music-btn");
    if (floatMusicBtn) {
      const syncFloat = () => {
        const playing = window.MEMORA_CORE.music.isPlaying();
        floatMusicBtn.hidden = !playing;
        floatMusicBtn.classList.toggle("is-playing", playing);
        floatMusicBtn.setAttribute("aria-pressed", String(playing));
      };
      floatMusicBtn.addEventListener("click", () => {
        window.MEMORA_CORE.music.stop();
        window.MEMORA_CORE.showToast("Background music paused.");
      });
      window.addEventListener("memora:music-change", syncFloat);
      syncFloat();
    }
  }

  function hideLoader() {
    const loader = document.getElementById("app-loader");
    if (!loader) return;
    const delay = window.MEMORA_CORE.prefersReducedMotion() ? 60 : 520;
    setTimeout(() => {
      loader.classList.add("is-hidden");
      setTimeout(() => loader.remove(), 600);
    }, delay);
  }

  document.addEventListener("DOMContentLoaded", () => {
    window.MEMORA_CORE.initStarfield();
    initDrawer();
    initChrome();
    renderRoute();
    hideLoader();
  });

  window.addEventListener("hashchange", renderRoute);
})();
