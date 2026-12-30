/**
 * Analog Clock — Interactive Engine
 * Handles drift-free analog hand rotation, dial tick generation,
 * digital readout, timezone conversion, theme persistence, and shortcuts.
 */

(function () {
  "use strict";

  const STORAGE_KEYS = {
    theme: "analog_clock_theme",
    motion: "analog_clock_motion",
    hourFormat: "analog_clock_hour_format",
    timezone: "analog_clock_timezone",
  };

  // DOM Elements
  const hourHand = document.getElementById("hour");
  const minHand = document.getElementById("min");
  const secHand = document.getElementById("sec");
  const clockTicksContainer = document.getElementById("clockTicks");
  const timeTunnelContainer = document.getElementById("timeTunnel");
  const tunnelStreaksContainer = document.getElementById("tunnelStreaks");
  const analogClockEl = document.getElementById("analogClock");
  const digitalTimeEl = document.getElementById("digitalTime");
  const dateDisplayEl = document.getElementById("dateDisplay");
  const timezoneSelect = document.getElementById("timezoneSelect");
  const navTzLabel = document.getElementById("navTzLabel");

  const themeToggleBtn = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const motionToggleBtn = document.getElementById("motionToggle");
  const motionLabel = document.getElementById("motionLabel");
  const formatToggleBtn = document.getElementById("formatToggle");
  const formatLabel = document.getElementById("formatLabel");

  if (!hourHand || !minHand || !secHand) {
    return;
  }

  // Application State
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state = {
    theme: loadSetting(STORAGE_KEYS.theme, "dark"),
    motion: loadSetting(STORAGE_KEYS.motion, prefersReducedMotion ? "tick" : "smooth"),
    hour12: loadSetting(STORAGE_KEYS.hourFormat, "12") === "12",
    timezone: loadSetting(STORAGE_KEYS.timezone, "local"),
  };

  let rafId = null;
  let lastRenderedSecond = -1;

  /**
   * Safely read a value from localStorage with a fallback.
   */
  function loadSetting(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value !== null ? value : fallback;
    } catch {
      return fallback;
    }
  }

  /**
   * Safely persist a setting to localStorage.
   */
  function saveSetting(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }

  /**
   * Populate the ambient time-tunnel background with floating analog clocks.
   */
  function buildTimeTunnelClocks() {
    if (!timeTunnelContainer) return;

    const specs = [
      { x: "7%", y: "14%", size: 88, rim: "#f472b6", glow: "rgba(244, 114, 182, 0.4)", alpha: 0.34, dur: "16s", delay: "-2s", dx: "28px", dy: "22px", skew: "6deg" },
      { x: "82%", y: "11%", size: 98, rim: "#4ade80", glow: "rgba(74, 222, 128, 0.38)", alpha: 0.32, dur: "19s", delay: "-5s", dx: "-30px", dy: "26px", skew: "-5deg" },
      { x: "12%", y: "74%", size: 78, rim: "#facc15", glow: "rgba(250, 204, 21, 0.36)", alpha: 0.3, dur: "15s", delay: "-7s", dx: "22px", dy: "-30px", skew: "5deg" },
      { x: "84%", y: "72%", size: 90, rim: "#38bdf8", glow: "rgba(56, 189, 248, 0.42)", alpha: 0.34, dur: "21s", delay: "-3s", dx: "-26px", dy: "-24px", skew: "-6deg" },
      { x: "48%", y: "6%", size: 58, rim: "#c084fc", glow: "rgba(192, 132, 252, 0.38)", alpha: 0.28, dur: "17s", delay: "-9s", dx: "18px", dy: "20px", skew: "4deg" },
      { x: "5%", y: "44%", size: 64, rim: "#fb7185", glow: "rgba(251, 113, 133, 0.35)", alpha: 0.28, dur: "20s", delay: "-11s", dx: "24px", dy: "-18px", skew: "-4deg" },
      { x: "89%", y: "42%", size: 68, rim: "#a78bfa", glow: "rgba(167, 139, 250, 0.36)", alpha: 0.28, dur: "18s", delay: "-6s", dx: "-22px", dy: "22px", skew: "5deg" },
      { x: "46%", y: "86%", size: 62, rim: "#2dd4bf", glow: "rgba(45, 212, 191, 0.35)", alpha: 0.26, dur: "22s", delay: "-4s", dx: "-16px", dy: "-20px", skew: "-5deg" },
    ];

    const fragment = document.createDocumentFragment();

    // Add twinkling cosmic particles
    for (let s = 0; s < 22; s += 1) {
      const star = document.createElement("span");
      star.className = "tunnel-star";
      star.style.setProperty("--sx", `${(s * 37 + 11) % 96}%`);
      star.style.setProperty("--sy", `${(s * 53 + 7) % 94}%`);
      star.style.setProperty("--ss", `${2 + (s % 3)}px`);
      star.style.setProperty("--sd", `${3 + (s % 4)}s`);
      star.style.setProperty("--sdelay", `${-(s * 0.6)}s`);
      fragment.appendChild(star);
    }

    specs.forEach((item, idx) => {
      const wrapper = document.createElement("div");
      wrapper.className = "floating-clock";
      wrapper.style.setProperty("--x", item.x);
      wrapper.style.setProperty("--y", item.y);
      wrapper.style.setProperty("--size", `${item.size}px`);
      wrapper.style.setProperty("--glow", item.glow);
      wrapper.style.setProperty("--alpha", String(item.alpha));
      wrapper.style.setProperty("--dur", item.dur);
      wrapper.style.setProperty("--delay", item.delay);
      wrapper.style.setProperty("--dx", item.dx);
      wrapper.style.setProperty("--dy", item.dy);
      wrapper.style.setProperty("--skew", item.skew);
      wrapper.style.setProperty("--rot-start", `${(idx % 2 === 0 ? -1 : 1) * (8 + idx * 2)}deg`);
      wrapper.style.setProperty("--rot-mid", `${(idx % 2 === 0 ? 1 : -1) * (6 + idx)}deg`);
      wrapper.style.setProperty("--rot-end", `${(idx % 2 === 0 ? 1 : -1) * (14 + idx * 2)}deg`);

      wrapper.innerHTML = `
        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="32" cy="32" r="27" fill="rgba(248,250,252,0.9)" stroke="${item.rim}" stroke-width="5" />
          <circle cx="32" cy="11" r="1.8" fill="#334155" />
          <circle cx="53" cy="32" r="1.8" fill="#334155" />
          <circle cx="32" cy="53" r="1.8" fill="#334155" />
          <circle cx="11" cy="32" r="1.8" fill="#334155" />
          <line class="fc-hour" x1="32" y1="32" x2="32" y2="19" stroke="#0f172a" stroke-width="3" stroke-linecap="round" />
          <line class="fc-min" x1="32" y1="32" x2="43" y2="32" stroke="#334155" stroke-width="2.2" stroke-linecap="round" />
          <line class="fc-sec" x1="32" y1="32" x2="32" y2="14" stroke="${item.rim}" stroke-width="1.3" stroke-linecap="round" />
          <circle cx="32" cy="32" r="2.8" fill="${item.rim}" />
        </svg>
      `;
      fragment.appendChild(wrapper);
    });

    timeTunnelContainer.appendChild(fragment);

    // Add radial hyperspace time-warp streaks
    if (tunnelStreaksContainer) {
      const streakColors = [
        "rgba(56, 189, 248, 0.75)",
        "rgba(192, 132, 252, 0.75)",
        "rgba(244, 114, 182, 0.7)",
        "rgba(74, 222, 128, 0.7)",
        "rgba(250, 204, 21, 0.65)",
      ];
      const streakFrag = document.createDocumentFragment();
      for (let k = 0; k < 18; k += 1) {
        const streak = document.createElement("span");
        streak.className = "tunnel-streak";
        streak.style.setProperty("--srot", `${k * 20}deg`);
        streak.style.setProperty("--slen", `${55 + (k % 4) * 22}px`);
        streak.style.setProperty("--scolor", streakColors[k % streakColors.length]);
        streak.style.setProperty("--sdur", `${3.4 + (k % 5) * 0.65}s`);
        streak.style.setProperty("--sdel", `${-(k * 0.42)}s`);
        streakFrag.appendChild(streak);
      }
      tunnelStreaksContainer.appendChild(streakFrag);
    }
  }

  /**
   * Generate 60 minute and hour tick marks around the clock dial.
   */
  function buildDialTicks() {
    if (!clockTicksContainer) return;

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < 60; i += 1) {
      const tick = document.createElement("span");
      tick.className = i % 5 === 0 ? "tick tick-major" : "tick";
      tick.style.setProperty("--t", String(i));
      fragment.appendChild(tick);
    }
    clockTicksContainer.appendChild(fragment);
  }

  /**
   * Apply current theme to the document and update toggle icon.
   */
  function applyTheme(theme) {
    state.theme = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", state.theme);
    saveSetting(STORAGE_KEYS.theme, state.theme);

    if (themeIcon) {
      themeIcon.className =
        state.theme === "dark" ? "fa-solid fa-moon" : "fa-solid fa-sun";
    }
  }

  /**
   * Apply sweep vs. quartz tick motion preference.
   */
  function applyMotion(motion) {
    state.motion = motion === "tick" ? "tick" : "smooth";
    saveSetting(STORAGE_KEYS.motion, state.motion);

    if (motionLabel) {
      motionLabel.textContent = state.motion === "smooth" ? "Smooth" : "Tick";
    }
  }

  /**
   * Apply 12-hour vs. 24-hour digital format preference.
   */
  function applyHourFormat(is12Hour) {
    state.hour12 = Boolean(is12Hour);
    saveSetting(STORAGE_KEYS.hourFormat, state.hour12 ? "12" : "24");

    if (formatLabel) {
      formatLabel.textContent = state.hour12 ? "12H" : "24H";
    }
  }

  /**
   * Extract time parts for either local system time or a selected IANA timezone.
   */
  function getTimeParts(now, timezone) {
    if (!timezone || timezone === "local") {
      return {
        hours: now.getHours(),
        minutes: now.getMinutes(),
        seconds: now.getSeconds(),
        milliseconds: now.getMilliseconds(),
        dateObj: now,
      };
    }

    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      hour12: false,
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    });

    const parts = {};
    for (const part of formatter.formatToParts(now)) {
      if (part.type !== "literal") {
        parts[part.type] = Number(part.value);
      }
    }

    const hours = parts.hour === 24 ? 0 : parts.hour;
    return {
      hours,
      minutes: parts.minute,
      seconds: parts.second,
      milliseconds: now.getMilliseconds(),
      dateObj: now,
    };
  }

  /**
   * Update analog hand rotations and digital/date displays.
   */
  function renderClock() {
    const now = new Date();
    const { hours, minutes, seconds, milliseconds } = getTimeParts(
      now,
      state.timezone
    );

    const effectiveSeconds =
      state.motion === "smooth" ? seconds + milliseconds / 1000 : seconds;

    const secDeg = effectiveSeconds * 6;
    const minDeg = minutes * 6 + effectiveSeconds * 0.1;
    const hourDeg = (hours % 12) * 30 + minutes * 0.5 + effectiveSeconds * (0.5 / 60);

    hourHand.style.transform = `translateX(-50%) rotate(${hourDeg}deg)`;
    minHand.style.transform = `translateX(-50%) rotate(${minDeg}deg)`;
    secHand.style.transform = `translateX(-50%) rotate(${secDeg}deg)`;

    // Update digital text only when the integer second changes
    if (seconds !== lastRenderedSecond) {
      lastRenderedSecond = seconds;
      updateDigitalReadout(now, hours, minutes, seconds);
    }

    rafId = window.requestAnimationFrame(renderClock);
  }

  /**
   * Format and render digital time and localized date string.
   */
  function updateDigitalReadout(now, hours, minutes, seconds) {
    if (digitalTimeEl) {
      const pad = (n) => String(n).padStart(2, "0");
      if (state.hour12) {
        const period = hours >= 12 ? "PM" : "AM";
        const displayHour = hours % 12 || 12;
        digitalTimeEl.textContent = `${pad(displayHour)}:${pad(minutes)}:${pad(seconds)} ${period}`;
      } else {
        digitalTimeEl.textContent = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
      }
    }

    if (dateDisplayEl) {
      const options = {
        weekday: "long",
        month: "short",
        day: "numeric",
        year: "numeric",
      };
      if (state.timezone && state.timezone !== "local") {
        options.timeZone = state.timezone;
      }
      dateDisplayEl.textContent = new Intl.DateTimeFormat("en-US", options).format(now);
    }
  }

  /**
   * Update the active timezone badge shown in the top navbar.
   */
  function updateNavbarTimezone() {
    if (!navTzLabel) return;
    if (timezoneSelect && timezoneSelect.selectedIndex >= 0) {
      const selectedOption = timezoneSelect.options[timezoneSelect.selectedIndex];
      navTzLabel.textContent = selectedOption ? selectedOption.textContent : "Local System Time";
    } else {
      navTzLabel.textContent = state.timezone === "local" ? "Local System Time" : state.timezone;
    }
  }

  /**
   * Force immediate digital readout refresh when settings change.
   */
  function refreshImmediately() {
    lastRenderedSecond = -1;
    updateNavbarTimezone();
    const now = new Date();
    const { hours, minutes, seconds } = getTimeParts(now, state.timezone);
    updateDigitalReadout(now, hours, minutes, seconds);
  }

  // Event Listeners
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      applyTheme(state.theme === "dark" ? "light" : "dark");
    });
  }

  if (motionToggleBtn) {
    motionToggleBtn.addEventListener("click", () => {
      applyMotion(state.motion === "smooth" ? "tick" : "smooth");
    });
  }

  if (formatToggleBtn) {
    formatToggleBtn.addEventListener("click", () => {
      applyHourFormat(!state.hour12);
      refreshImmediately();
    });
  }

  if (timezoneSelect) {
    timezoneSelect.value = state.timezone;
    timezoneSelect.addEventListener("change", (event) => {
      state.timezone = event.target.value;
      saveSetting(STORAGE_KEYS.timezone, state.timezone);
      refreshImmediately();
    });
  }

  // Keyboard Shortcuts (T: Theme, M: Motion, F: 12h/24h)
  document.addEventListener("keydown", (event) => {
    const tag = event.target && event.target.tagName;
    if (tag === "SELECT" || tag === "INPUT" || tag === "TEXTAREA") return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const key = event.key.toLowerCase();
    if (key === "t") {
      applyTheme(state.theme === "dark" ? "light" : "dark");
    } else if (key === "m") {
      applyMotion(state.motion === "smooth" ? "tick" : "smooth");
    } else if (key === "f") {
      applyHourFormat(!state.hour12);
      refreshImmediately();
    }
  });

  // Pause animation loop cleanly when tab is hidden
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && rafId === null) {
      lastRenderedSecond = -1;
      rafId = window.requestAnimationFrame(renderClock);
    }
  });

  // Interactive 3D Parallax on Pointer Move
  if (timeTunnelContainer && !prefersReducedMotion) {
    document.addEventListener("pointermove", (event) => {
      const nx = (event.clientX / window.innerWidth - 0.5) * 22;
      const ny = (event.clientY / window.innerHeight - 0.5) * 22;
      timeTunnelContainer.style.setProperty("--px", `${nx.toFixed(1)}px`);
      timeTunnelContainer.style.setProperty("--py", `${ny.toFixed(1)}px`);
    });
  }

  // Interactive Pulse Ripple on Clock Click
  if (analogClockEl) {
    analogClockEl.addEventListener("click", () => {
      const ripple = document.createElement("span");
      ripple.className = "clock-ripple";
      analogClockEl.appendChild(ripple);
      ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
    });
  }

  // Initialize
  buildTimeTunnelClocks();
  buildDialTicks();
  applyTheme(state.theme);
  applyMotion(state.motion);
  applyHourFormat(state.hour12);
  refreshImmediately();
  rafId = window.requestAnimationFrame(renderClock);
})();
