(function () {
  "use strict";

  /* ============================================================
     THEME TOGGLE
     ============================================================ */
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const THEME_KEY = "idn-theme";

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
  }

  (function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    if (saved) {
      applyTheme(saved);
    } else {
      const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
      applyTheme(prefersLight ? "light" : "dark");
    }
  })();

  themeToggle.addEventListener("click", function () {
    const current = root.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
  });

  /* ============================================================
     MOBILE NAV
     ============================================================ */
  const menuToggle = document.getElementById("menuToggle");
  const primaryNav = document.getElementById("primaryNav");

  menuToggle.addEventListener("click", function () {
    const isOpen = primaryNav.classList.toggle("open");
    menuToggle.classList.toggle("open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  primaryNav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      primaryNav.classList.remove("open");
      menuToggle.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  /* ============================================================
     TERMINAL TYPING SEQUENCE
     This now lives in the About section (moved out of the hero so
     the intro up top isn't competing with an animation for attention).
     ============================================================ */
  const terminalBody = document.getElementById("terminalBody");

  // whatever's in here gets "typed" out character by character below
  const script = [
    { type: "cmd", path: "~", text: "whoami" },
    { type: "out", text: "indronill_dutta_nill" },
    { type: "cmd", path: "~", text: "cat role.txt" },
    { type: "out", text: "Computer Science & Engineering Student\nCybersecurity Enthusiast" },
    { type: "cmd", path: "~", text: "cat focus.txt" },
    { type: "out", text: "> IT Support\n> practical problem-solving\n> continuous learning" },
    { type: "cmd", path: "~", text: "status --current" },
    { type: "out", text: "Open to internships & entry-level roles ✓", ok: true },
  ];

  let reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function renderStatic() {
    let html = "";
    script.forEach(function (line) {
      if (line.type === "cmd") {
        html += '<div><span class="tl-prompt">guest@indronill</span><span class="tl-dollar">:</span><span class="tl-path">' + line.path + '</span><span class="tl-dollar">$ </span>' + escapeHtml(line.text) + "</div>";
      } else {
        html += '<span class="tl-out">' + escapeHtml(line.text).replace(/\n/g, "<br>") + "</span>";
      }
    });
    terminalBody.innerHTML = html;
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }

  async function typeSequence() {
    if (reduceMotion) { renderStatic(); return; }

    for (let i = 0; i < script.length; i++) {
      const line = script[i];

      if (line.type === "cmd") {
        const row = document.createElement("div");
        const prefix = document.createElement("span");
        prefix.innerHTML = '<span class="tl-prompt">guest@indronill</span><span class="tl-dollar">:</span><span class="tl-path">' + line.path + '</span><span class="tl-dollar">$ </span>';
        row.appendChild(prefix);

        const typedSpan = document.createElement("span");
        row.appendChild(typedSpan);

        const cursor = document.createElement("span");
        cursor.className = "tl-cursor";
        row.appendChild(cursor);

        terminalBody.appendChild(row);

        await typeText(typedSpan, line.text, 34);
        cursor.remove();
        await wait(220);
      } else {
        const out = document.createElement("span");
        out.className = "tl-out";
        if (line.ok) out.style.color = "var(--ok)";
        out.innerHTML = escapeHtml(line.text).replace(/\n/g, "<br>");
        terminalBody.appendChild(out);
        await wait(280);
      }
    }
  }

  function typeText(el, text, speed) {
    return new Promise(function (resolve) {
      let i = 0;
      (function step() {
        if (i <= text.length) {
          el.textContent = text.slice(0, i);
          i++;
          setTimeout(step, speed);
        } else {
          resolve();
        }
      })();
    });
  }

  function wait(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  // Terminal sits in the About section now, so fire the typing once it's
  // actually scrolled into view rather than the moment the page loads.
  let terminalStarted = false;
  const terminalObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !terminalStarted) {
          terminalStarted = true;
          setTimeout(typeSequence, 250);
          terminalObserver.disconnect();
        }
      });
    },
    { threshold: 0.35 }
  );
  terminalObserver.observe(terminalBody);

  /* ============================================================
     SCROLL REVEAL
     ============================================================ */
  const revealTargets = document.querySelectorAll(
    ".edu-item, .skill-card, .project-card, .cred-col, .contact-info, .contact-form"
  );
  revealTargets.forEach(function (el) { el.classList.add("reveal"); });

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  revealTargets.forEach(function (el) { observer.observe(el); });

  /* ============================================================
     ACTIVE NAV LINK ON SCROLL
     ============================================================ */
  const sections = document.querySelectorAll("main .section, .hero");
  const navLinks = document.querySelectorAll(".nav-link");

  const sectionObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navLinks.forEach(function (link) {
            link.classList.toggle("active", link.getAttribute("href") === "#" + id);
          });
        }
      });
    },
    { threshold: 0.4 }
  );
  sections.forEach(function (s) { sectionObserver.observe(s); });

  /* ============================================================
     CONTACT FORM -> MAILTO
     ============================================================ */
  const form = document.getElementById("contactForm");
  const formNote = document.getElementById("formNote");

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("fname").value.trim();
    const email = document.getElementById("femail").value.trim();
    const message = document.getElementById("fmsg").value.trim();

    if (!name || !email || !message) return;

    const subject = encodeURIComponent("Portfolio contact from " + name);
    const body = encodeURIComponent(message + "\n\n— " + name + " (" + email + ")");
    const mailto = "mailto:indronill.nill12@gmail.com?subject=" + subject + "&body=" + body;

    window.location.href = mailto;

    formNote.textContent = "Your email client should now be open with the message ready to send.";
  });

  /* ============================================================
     FOOTER YEAR
     ============================================================ */
  document.getElementById("year").textContent = new Date().getFullYear();
})();