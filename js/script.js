// ============================================================
// SITE CONFIG — the knobs you'll actually want to change live here
// ============================================================
const CONFIG = {
  // Path to your background music file. Drop the file into
  // assets/audio/ and point this at it. Any browser-playable
  // audio format works (mp3, ogg, m4a...).
  musicSrc: "assets/bg1-music.mp3",

  // Playback volume, 0.0 (silent) to 1.0 (full volume).
  musicVolume: 0.2,
};


// ============================================================
// HEADER SCROLL STATE + SCROLL PROGRESS BAR
// ============================================================
const header = document.getElementById("siteHeader");
const scrollProgress = document.getElementById("scrollProgress");
const backToTop = document.getElementById("backToTop");
const navLinks = document.querySelectorAll("[data-nav]");
const sections = document.querySelectorAll("main section[id]");

window.addEventListener(
  "scroll",
  () => {
    const scrollTop = window.scrollY;
    header.classList.toggle("is-scrolled", scrollTop > 20);
    backToTop.classList.toggle("show", scrollTop > 500);

    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? scrollTop / docHeight : 0;
    scrollProgress.style.transform = `scaleX(${ratio})`;

    let current = "";
    sections.forEach((section) => {
      if (scrollTop >= section.offsetTop - 160) current = section.getAttribute("id");
    });
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${current}`;
      link.classList.toggle("is-active", isMatch && link.classList.contains("nav-link"));
    });
  },
  { passive: true },
);

backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// ============================================================
// MOBILE MENU
// ============================================================
const hamburger = document.getElementById("hamburger");
const mobileMenu = document.getElementById("mobileMenu");

function setMenu(isOpen) {
  mobileMenu.classList.toggle("show", isOpen);
  hamburger.classList.toggle("is-open", isOpen);
  hamburger.setAttribute("aria-expanded", String(isOpen));
  document.documentElement.style.overflow = isOpen ? "hidden" : "";
}
hamburger.addEventListener("click", () => setMenu(!mobileMenu.classList.contains("show")));
mobileMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && mobileMenu.classList.contains("show")) setMenu(false);
});
window.matchMedia("(min-width: 851px)").addEventListener("change", (e) => {
  if (e.matches) setMenu(false);
});

// ============================================================
// SCROLL REVEAL
// ============================================================
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -60px 0px" },
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

// ============================================================
// THEME TOGGLE (light/dark)
// ============================================================
const themeToggle = document.getElementById("themeToggle");
const themeToggleIcon = document.getElementById("themeToggleIcon");
const rootEl = document.documentElement;

function syncThemeIcon() {
  if (!themeToggleIcon) return;
  const isLight = rootEl.getAttribute("data-theme") === "light";
  themeToggleIcon.setAttribute("icon", isLight ? "lucide:sun" : "lucide:moon");
}
syncThemeIcon(); // reflect whatever theme was applied by the head init script

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const isLight = rootEl.getAttribute("data-theme") === "light";
    const next = isLight ? "dark" : "light";
    rootEl.setAttribute("data-theme", next);
    try {
      localStorage.setItem("vvr-theme", next);
    } catch (e) {}
    syncThemeIcon();
  });
}

// ============================================================
// BACKGROUND MUSIC TOGGLE
// ============================================================
const musicToggle = document.getElementById("musicToggle");
const musicToggleIcon = document.getElementById("musicToggleIcon");
const bgMusic = document.getElementById("bgMusic");

if (musicToggle && bgMusic) {
  bgMusic.src = CONFIG.musicSrc;
  bgMusic.volume = CONFIG.musicVolume;

  musicToggle.addEventListener("click", () => {
    if (bgMusic.paused) {
      // A missing file or a blocked play() leaves the icon showing "muted".
      bgMusic.play().catch(() => {});
    } else {
      bgMusic.pause();
    }
  });
  const setMusicIcon = (name) => musicToggleIcon && musicToggleIcon.setAttribute("icon", name);
  bgMusic.addEventListener("playing", () => setMusicIcon("lucide:volume-2"));
  bgMusic.addEventListener("pause", () => setMusicIcon("lucide:volume-x"));
}


// ============================================================
// SCRIPT READY — progressive enhancement gate
// Marking the document as .js only once the script has finished
// running lets the CSS keep content visible by default (no-JS / JS
// failure safe) while still enabling the reveal animation.
// ============================================================
document.documentElement.classList.add("js");
