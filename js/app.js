/* ==========================================================================
   MEMORA — Client-Side Router, Navigation & App Bootstrap
   Separate dedicated routes for the business showcase AND all 6 sample pages.
   Browser Back/Forward navigation works natively via hash routing.
   ========================================================================== */

(() => {
  const routes = {
    "/": {
      page: "home",
      nav: "/",
      title: "MEMORA — Every Memory Deserves a Website"
    },
    "/sample": {
      page: "sampleHome",
      nav: "/sample",
      title: "Explore Sample Website — MEMORA"
    },
    "/sample/home": {
      page: "sampleHome",
      nav: "/sample",
      title: "Sample Home — A Little Universe of Memories | MEMORA"
    },
    "/home": {
      page: "sampleHome",
      nav: "/sample",
      title: "Sample Home — A Little Universe of Memories | MEMORA"
    },
    "/our-story": {
      page: "sampleStory",
      nav: "/sample",
      title: "Our Story & Timeline — Sample | MEMORA"
    },
    "/sample/our-story": {
      page: "sampleStory",
      nav: "/sample",
      title: "Our Story & Timeline — Sample | MEMORA"
    },
    "/gallery": {
      page: "sampleGallery",
      nav: "/sample",
      title: "Memories Gallery — Sample | MEMORA"
    },
    "/sample/gallery": {
      page: "sampleGallery",
      nav: "/sample",
      title: "Memories Gallery — Sample | MEMORA"
    },
    "/letter": {
      page: "sampleLetter",
      nav: "/sample",
      title: "My Letter — Sample | MEMORA"
    },
    "/sample/letter": {
      page: "sampleLetter",
      nav: "/sample",
      title: "My Letter — Sample | MEMORA"
    },
    "/wishes": {
      page: "sampleWishes",
      nav: "/sample",
      title: "Wishes — Sample | MEMORA"
    },
    "/sample/wishes": {
      page: "sampleWishes",
      nav: "/sample",
      title: "Wishes — Sample | MEMORA"
    },
    "/surprise": {
      page: "sampleSurprise",
      nav: "/sample",
      title: "Special Surprise — Sample | MEMORA"
    },
    "/sample/surprise": {
      page: "sampleSurprise",
      nav: "/sample",
      title: "Special Surprise — Sample | MEMORA"
    },
    "/packages": {
      page: "packages",
      nav: "/packages",
      title: "Packages & Order (₹699) — MEMORA"
    },
    "/details": {
      page: "details",
      nav: "/details",
      title: "All Details & FAQs — MEMORA"
    },
    "/contact": {
      page: "contact",
      nav: "/contact",
      title: "Contact Studio — MEMORA"
    }
  };

  let currentModule = null;

  function parseHash() {
    const raw = window.location.hash.replace(/^#/, "") || "/";
    const [pathPart, queryPart] = raw.split("?");
    let normalizedPath = pathPart.startsWith("/") ? pathPart : `/${pathPart}`;
    if (normalizedPath.length > 1 && normalizedPath.endsWith("/")) {
      normalizedPath = normalizedPath.slice(0, -1);
    }
    const params = {};
    if (queryPart) {
      const sp = new URLSearchParams(queryPart);
      for (const [k, v] of sp.entries()) params[k] = v;
    }
    return { path: routes[normalizedPath] ? normalizedPath : "/", params };
  }

  function updateActiveNav(navKey) {
    document.querySelectorAll("[data-route]").forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("data-route") === navKey);
    });
  }

  function renderRoute() {
    const { path, params } = parseHash();
    const meta = routes[path];
    const pageModule = window.MEMORA_PAGES[meta.page];
    const outlet = document.getElementById("main-content");
    if (!outlet || !pageModule) return;

    if (currentModule && typeof currentModule.unmount === "function") {
      currentModule.unmount();
    }
    currentModule = pageModule;

    document.title = meta.title;
    updateActiveNav(meta.nav || path);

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

    drawer.querySelectorAll("[data-close-drawer], .mobile-nav-link, .mobile-sublink").forEach((el) => {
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

    // Global floating music button so visitors can pause audio on any page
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
    const delay = window.MEMORA_CORE.prefersReducedMotion() ? 60 : 480;
    setTimeout(() => {
      loader.classList.add("is-hidden");
      setTimeout(() => loader.remove(), 560);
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
