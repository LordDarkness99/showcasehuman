/* ============================================================
   GDG on Campus — Showcase
   js/script.js
   ------------------------------------------------------------
   Isi file:
   1. Fallback gambar (avatar default) — handleImgError()
   2. Header state saat scroll
   3. Toggle menu mobile (aksesibel)
   4. Smooth scroll + tutup menu saat link diklik
   5. Active nav link berdasarkan section yang terlihat
   6. Scroll reveal (IntersectionObserver) + stagger delay
   7. Tahun copyright otomatis
   ============================================================ */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  /* ----------------------------------------------------------
     1. FALLBACK GAMBAR
     Dipanggil lewat onerror di <img> (lihat index.html).
     Membuat avatar default: lingkaran gradasi Google + inisial nama.
     ---------------------------------------------------------- */
  window.handleImgError = function handleImgError(img) {
    // Cegah loop jika fallback juga gagal
    if (img.dataset.fallbackApplied === "true") return;
    img.dataset.fallbackApplied = "true";

    const name = img.getAttribute("data-name") || "\u2014";
    const initials = name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join("");

    const svg =
      '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#4285F4"/>' +
      '<stop offset="100%" stop-color="#34A853"/>' +
      "</linearGradient></defs>" +
      '<circle cx="100" cy="100" r="100" fill="url(#g)"/>' +
      '<text x="100" y="100" dy="0.35em" text-anchor="middle" ' +
      'font-family="Poppins, Roboto, sans-serif" font-size="76" font-weight="600" fill="#fff">' +
      initials +
      "</text></svg>";

    // Ganti <img> yang gagal dengan avatar SVG
    const media = img.closest(".card__media");
    if (!media) return;

    const fallback = document.createElement("div");
    fallback.className = "avatar-fallback";
    fallback.setAttribute("role", "img");
    fallback.setAttribute("aria-label", "Foto " + name + " belum tersedia");
    fallback.innerHTML = svg + "<span>" + initials + "</span>";

    img.remove();
    media.appendChild(fallback);
  };

  /* ----------------------------------------------------------
     2. HEADER STATE SAAT SCROLL
     Header transparan di atas hero → putih solid setelah discroll.
     ---------------------------------------------------------- */
  const header = document.getElementById("site-header");

  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  }

  updateHeaderState();
  window.addEventListener("scroll", updateHeaderState, { passive: true });

  /* ----------------------------------------------------------
     3. TOGGLE MENU MOBILE
     ---------------------------------------------------------- */
  const navToggle = document.querySelector(".nav-toggle");
  const primaryNav = document.getElementById("primary-nav");

  function closeMenu() {
    if (!navToggle || !primaryNav) return;
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Buka menu navigasi");
    primaryNav.classList.remove("is-open");
  }

  function openMenu() {
    if (!navToggle || !primaryNav) return;
    navToggle.setAttribute("aria-expanded", "true");
    navToggle.setAttribute("aria-label", "Tutup menu navigasi");
    primaryNav.classList.add("is-open");
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      isOpen ? closeMenu() : openMenu();
    });

    // Tutup menu saat klik di luar
    document.addEventListener("click", (event) => {
      if (!primaryNav.classList.contains("is-open")) return;
      if (primaryNav.contains(event.target) || navToggle.contains(event.target))
        return;
      closeMenu();
    });

    // Tutup menu dengan tombol Escape
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });

    // Tutup menu saat viewport melebar ke desktop
    window.matchMedia("(min-width: 768px)").addEventListener("change", (e) => {
      if (e.matches) closeMenu();
    });
  }

  /* ----------------------------------------------------------
     4. SMOOTH SCROLL
     fallback bila browser tidak mendukung scroll-behavior.
     ---------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      if (!targetId || targetId === "#") return;

      const target = document.querySelector(targetId);
      if (!target) return;

      event.preventDefault();

      const headerHeight = header ? header.offsetHeight : 0;
      const top =
        target.getBoundingClientRect().top + window.scrollY - headerHeight;

      window.scrollTo({
        top: top,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });

      closeMenu();

      // Pindahkan fokus untuk aksesibilitas (screen reader)
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });

      // Bersihkan hash di URL tanpa lompat
      history.pushState(null, "", targetId);
    });
  });

  /* ----------------------------------------------------------
     5. ACTIVE NAV LINK BERDASARKAN SECTION
     ---------------------------------------------------------- */
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));

  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = "#" + entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle(
              "is-active",
              link.getAttribute("href") === id,
            );
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );
    sections.forEach((section) => navObserver.observe(section));
  }

  /* ----------------------------------------------------------
     6. PROFIL SPEAKER
     ---------------------------------------------------------- */
  const speakerDialog = document.querySelector(".speaker-dialog");
  const speakerName = document.getElementById("speaker-dialog-name");
  const speakerRole = document.querySelector(".speaker-dialog__role");
  const speakerDescription = document.querySelector(
    ".speaker-dialog__description",
  );
  const speakerClose = document.querySelector(".speaker-dialog__close");
  let activeSpeaker = null;

  function openSpeakerDialog(card) {
    activeSpeaker = card;
    speakerName.textContent = card.querySelector(".card__name").textContent.trim();
    speakerRole.textContent = card.querySelector(".card__role").textContent.trim();
    speakerDescription.textContent = card.dataset.experience;
    card.focus({ preventScroll: true });
    speakerDialog.showModal();
  }

  document.querySelectorAll(".team-grid .card").forEach((card) => {
    card.addEventListener("click", () => openSpeakerDialog(card));
    card.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      openSpeakerDialog(card);
    });
  });

  speakerClose.addEventListener("click", () => speakerDialog.close());
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !speakerDialog.open) return;
    event.preventDefault();
    speakerDialog.close();
  });
  speakerDialog.addEventListener("click", (event) => {
    if (event.target === speakerDialog) speakerDialog.close();
  });
  speakerDialog.addEventListener("close", () => {
    if (activeSpeaker) activeSpeaker.focus({ preventScroll: true });
    activeSpeaker = null;
  });

  /* ----------------------------------------------------------
     7. SCROLL REVEAL
     Elemen .reveal muncul saat masuk viewport.
     data-delay="120" → delay 120ms (stagger kartu).
     ---------------------------------------------------------- */
  const revealItems = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window) || prefersReducedMotion) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target); // sekali tampil, berhenti observe
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
    );

    revealItems.forEach((el) => {
      const delay = parseInt(el.dataset.delay || "0", 10);
      if (delay > 0) el.style.setProperty("--reveal-delay", delay + "ms");
      revealObserver.observe(el);
    });
  }

  /* ----------------------------------------------------------
     8. TAHUN COPYRIGHT OTOMATIS
     ---------------------------------------------------------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
