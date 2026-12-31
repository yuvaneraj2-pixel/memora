/* ==========================================================================
   MEMORA — Core Utilities: Starfield, Audio Synth, Toast, Sparkles, Helpers
   ========================================================================== */

window.MEMORA_CORE = (() => {
  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const escapeHtml = (value) =>
    String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const formatINR = (amount) =>
    `₹${Number(amount).toLocaleString("en-IN")}`;

  /* Toast Notification */
  let toastTimer = null;
  function showToast(message) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("is-visible");
    }, 3200);
  }

  /* Celebratory Sparkle / Heart Burst */
  function burstSparkles(originX, originY, count = 20) {
    if (prefersReducedMotion()) return;
    const layer = document.getElementById("sparkle-burst-layer");
    if (!layer) return;

    const glyphs = ["✦", "✧", "♥", "♡", "·", "⋆"];
    const colors = ["#ff7eb6", "#d7c4ff", "#f4c97a", "#ffffff", "#ff5fa2"];

    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      p.className = "burst-particle";
      p.textContent = glyphs[i % glyphs.length];
      p.style.left = `${originX}px`;
      p.style.top = `${originY}px`;
      p.style.color = colors[i % colors.length];
      p.style.fontSize = `${12 + Math.random() * 14}px`;

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const dist = 70 + Math.random() * 150;
      p.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
      p.style.setProperty("--ty", `${Math.sin(angle) * dist - 28}px`);
      p.style.setProperty("--rot", `${(Math.random() - 0.5) * 200}deg`);

      layer.appendChild(p);
      setTimeout(() => p.remove(), 1450);
    }
  }

  /* IntersectionObserver Scroll Reveal (with safe fallback so nothing stays hidden) */
  let revealObserver = null;
  function revealVisibleInViewport(items) {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    items.forEach((el) => {
      if (el.classList.contains("is-visible")) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh + 60) {
        el.classList.add("is-visible");
        if (revealObserver) revealObserver.unobserve(el);
      }
    });
  }

  function initReveals(root = document) {
    const items = Array.from(root.querySelectorAll(".reveal"));
    if (!items.length) return;

    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    if (revealObserver) revealObserver.disconnect();
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: "0px 0px 40px 0px" }
    );

    items.forEach((el) => revealObserver.observe(el));

    // Immediately reveal anything already in or above the viewport on route load
    requestAnimationFrame(() => revealVisibleInViewport(items));
    setTimeout(() => revealVisibleInViewport(items), 450);
    setTimeout(() => {
      items.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top < (window.innerHeight || 800) + 120) {
          el.classList.add("is-visible");
        }
      });
    }, 1200);
  }

  /* Persistent Ambient Starfield Canvas */
  function initStarfield() {
    const canvas = document.getElementById("starfield-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let stars = [];
    let rafId = null;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(95, Math.max(42, Math.floor((w * h) / 16500)));
      const palette = ["255,255,255", "255,190,220", "215,196,255", "244,201,122"];
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.55 + 0.45,
        speed: Math.random() * 0.14 + 0.03,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: Math.random() * 0.02 + 0.008,
        color: palette[Math.floor(Math.random() * palette.length)]
      }));
    }

    function drawFrame() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      for (const s of stars) {
        s.phase += s.twinkleSpeed;
        s.y -= s.speed;
        if (s.y < -4) {
          s.y = h + 4;
          s.x = Math.random() * w;
        }
        const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.color},${alpha.toFixed(3)})`;
        ctx.fill();
      }
    }

    function loop() {
      drawFrame();
      rafId = requestAnimationFrame(loop);
    }

    resize();
    window.addEventListener("resize", resize);

    if (prefersReducedMotion()) {
      drawFrame();
    } else {
      loop();
    }

    document.addEventListener("visibilitychange", () => {
      if (prefersReducedMotion()) return;
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        loop();
      }
    });
  }

  /* Gentle Built-In Web Audio Ambient Music Box (instant stop + zero lingering notes) */
  const music = (() => {
    let ctx = null;
    let masterGain = null;
    let timer = null;
    let cleanupTimer = null;
    let step = 0;
    let playing = false;
    let lastToggleAt = 0;
    const activeNodes = new Set();

    // Warm romantic arpeggio sequence (Fmaj7 - Dm7 - Bbmaj7 - Csus4)
    const chords = [
      [349.23, 440.0, 523.25, 659.25],
      [293.66, 349.23, 440.0, 523.25],
      [233.08, 293.66, 349.23, 440.0],
      [261.63, 349.23, 392.0, 523.25]
    ];

    function emit() {
      window.dispatchEvent(new CustomEvent("memora:music-change", { detail: { playing } }));
    }

    function stopActiveNodes() {
      activeNodes.forEach((node) => {
        try {
          node.stop();
        } catch {}
        try {
          node.disconnect();
        } catch {}
      });
      activeNodes.clear();
    }

    function playNote(freq, duration = 1.65, vol = 0.14) {
      if (!ctx || !masterGain || !playing) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const oscOver = ctx.createOscillator();
      const gain = ctx.createGain();
      const overGain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      oscOver.type = "triangle";
      oscOver.frequency.setValueAtTime(freq * 2, now);
      overGain.gain.setValueAtTime(0.12, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      oscOver.connect(overGain);
      overGain.connect(gain);
      gain.connect(masterGain);

      activeNodes.add(osc);
      activeNodes.add(oscOver);
      osc.onended = () => {
        activeNodes.delete(osc);
        try { gain.disconnect(); } catch {}
      };
      oscOver.onended = () => {
        activeNodes.delete(oscOver);
        try { overGain.disconnect(); } catch {}
      };

      osc.start(now);
      oscOver.start(now);
      osc.stop(now + duration + 0.04);
      oscOver.stop(now + duration + 0.04);
    }

    function tick() {
      if (!playing || !ctx || ctx.state !== "running") return;
      const chordIndex = Math.floor(step / 4) % chords.length;
      const noteIndex = step % 4;
      const chord = chords[chordIndex];
      const freq = chord[noteIndex];
      if (noteIndex === 0) {
        playNote(chord[0] / 2, 2.8, 0.09);
      }
      playNote(freq, 1.65, 0.12);
      step++;
    }

    function beginLoop() {
      if (!playing || !ctx || !masterGain) return;
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
      masterGain.gain.linearRampToValueAtTime(0.36, now + 0.12);
      tick();
      timer = setInterval(tick, 680);
    }

    function ensureContext() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        showToast("Background audio is not supported in this browser.");
        return false;
      }
      try {
        if (!ctx || ctx.state === "closed") {
          ctx = new AudioCtx();
          masterGain = ctx.createGain();
          masterGain.gain.value = 0.0001;
          masterGain.connect(ctx.destination);
        }
        return true;
      } catch {
        showToast("Could not initialize audio playback.");
        return false;
      }
    }

    function start() {
      if (!ensureContext()) return false;
      if (cleanupTimer) {
        clearTimeout(cleanupTimer);
        cleanupTimer = null;
      }
      if (playing) {
        emit();
        return true;
      }

      playing = true;
      emit();

      if (ctx.state === "suspended") {
        ctx
          .resume()
          .then(() => {
            if (playing) beginLoop();
          })
          .catch(() => {
            playing = false;
            emit();
            showToast("Tap again to allow audio in your browser.");
          });
      } else {
        beginLoop();
      }
      return true;
    }

    function stop() {
      playing = false;
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      if (ctx && masterGain) {
        const now = ctx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
        masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
      }
      if (cleanupTimer) clearTimeout(cleanupTimer);
      cleanupTimer = setTimeout(() => {
        if (!playing) stopActiveNodes();
        cleanupTimer = null;
      }, 90);
      emit();
    }

    function toggle() {
      const nowMs = Date.now();
      if (nowMs - lastToggleAt < 180) return playing;
      lastToggleAt = nowMs;
      if (playing) {
        stop();
      } else {
        start();
      }
      return playing;
    }

    return {
      start,
      stop,
      toggle,
      isPlaying: () => playing
    };
  })();

  /* Copy text helper */
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Copied to clipboard!");
      return true;
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast("Copied to clipboard!");
        return true;
      } catch {
        showToast("Please select and copy the message manually.");
        return false;
      } finally {
        ta.remove();
      }
    }
  }

  return {
    escapeHtml,
    formatINR,
    showToast,
    burstSparkles,
    initReveals,
    initStarfield,
    music,
    copyText,
    prefersReducedMotion
  };
})();
