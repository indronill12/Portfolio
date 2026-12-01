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
     PHOTO GALLERY: FILTERS
     ============================================================ */
  const filterButtons = document.querySelectorAll(".filter-btn");
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const filter = btn.dataset.filter;

      filterButtons.forEach(function (b) {
        const isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-pressed", String(isActive));
      });

      galleryItems.forEach(function (item) {
        item.hidden = !(filter === "all" || item.dataset.category === filter);
      });
    });
  });

  // If a photo file isn't there yet (or fails to load), show a labelled
  // placeholder instead of a broken-image icon.
  document.querySelectorAll(".gallery-btn img").forEach(function (img) {
    function markMissing() {
      img.closest(".gallery-btn").classList.add("is-missing");
    }
    img.addEventListener("error", markMissing);
    // covers the case where the image already failed before this ran
    if (img.complete && img.naturalWidth === 0) markMissing();
  });

  /* ============================================================
     PHOTO GALLERY: LIGHTBOX
     ============================================================ */
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCaption = document.getElementById("lbCaption");
  const lbClose = document.getElementById("lbClose");
  const lbPrev = document.getElementById("lbPrev");
  const lbNext = document.getElementById("lbNext");

  let currentList = [];   // photos currently visible (respects the active filter)
  let currentIndex = 0;
  let lastFocused = null; // so focus can go back where it was on close

  function visibleItems() {
    return galleryItems.filter(function (item) {
      return !item.hidden && !item.querySelector(".gallery-btn").classList.contains("is-missing");
    });
  }

  function showPhoto(index) {
    const item = currentList[index];
    if (!item) return;

    const img = item.querySelector("img");
    const tag = item.querySelector(".gallery-tag").textContent;

    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCaption.textContent = tag + "  ·  " + (index + 1) + " / " + currentList.length;
    currentIndex = index;

    // no point showing arrows when there's only one photo
    const single = currentList.length < 2;
    lbPrev.hidden = single;
    lbNext.hidden = single;
  }

  function openLightbox(item) {
    currentList = visibleItems();
    const index = currentList.indexOf(item);
    if (index === -1) return;

    lastFocused = document.activeElement;
    showPhoto(index);
    lightbox.hidden = false;
    document.body.classList.add("no-scroll");
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lbImg.src = "";
    document.body.classList.remove("no-scroll");
    if (lastFocused) lastFocused.focus();
  }

  function step(direction) {
    const next = (currentIndex + direction + currentList.length) % currentList.length;
    showPhoto(next);
  }

  galleryItems.forEach(function (item) {
    item.querySelector(".gallery-btn").addEventListener("click", function () {
      openLightbox(item);
    });
  });

  lbClose.addEventListener("click", closeLightbox);
  lbPrev.addEventListener("click", function () { step(-1); });
  lbNext.addEventListener("click", function () { step(1); });

  // clicking the dark backdrop closes it too
  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", function (e) {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  // simple swipe support for phones
  let touchStartX = null;
  lightbox.addEventListener("touchstart", function (e) {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  lightbox.addEventListener("touchend", function (e) {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50 && currentList.length > 1) step(dx < 0 ? 1 : -1);
    touchStartX = null;
  }, { passive: true });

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
