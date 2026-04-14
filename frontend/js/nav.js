/* ============================================================
   SHARED NAVIGATION & QUOTE MODAL — nav.js
   ============================================================ */

// ── Hamburger menu ────────────────────────────────────────
const hamburger = document.getElementById("hamburger");
const navLinks  = document.querySelector(".nav-links");

if (hamburger && navLinks) {
  hamburger.addEventListener("click", () => navLinks.classList.toggle("open"));
  document.addEventListener("click", (e) => {
    if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
      navLinks.classList.remove("open");
    }
  });
}

// ── Quote modal ───────────────────────────────────────────
const quoteBtn     = document.getElementById("quoteBtn");
const quoteOverlay = document.getElementById("quoteOverlay");
const quoteClose   = document.getElementById("quoteClose");
const quoteForm    = document.getElementById("quoteForm");

function openQuote() {
  quoteOverlay.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeQuote() {
  quoteOverlay.classList.remove("active");
  document.body.style.overflow = "";
}

if (quoteBtn)     quoteBtn.addEventListener("click", openQuote);
if (quoteClose)   quoteClose.addEventListener("click", closeQuote);

if (quoteOverlay) {
  quoteOverlay.addEventListener("click", (e) => {
    if (e.target === quoteOverlay) closeQuote();
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeQuote();
});

if (quoteForm) {
  quoteForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const btn = quoteForm.querySelector("button[type=submit]");
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    btn.disabled = true;
    setTimeout(() => {
      btn.innerHTML = '<i class="fas fa-check"></i> Sent! We\'ll be in touch.';
      btn.style.background = "var(--accent)";
      setTimeout(() => {
        closeQuote();
        quoteForm.reset();
        btn.innerHTML = 'Send Request <i class="fas fa-paper-plane"></i>';
        btn.style.background = "";
        btn.disabled = false;
      }, 2000);
    }, 1400);
  });
}
