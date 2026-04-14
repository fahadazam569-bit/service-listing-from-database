/* ============================================================
   SERVICES LISTING — MAIN JAVASCRIPT
   ============================================================ */

const API_BASE = "http://localhost:5000";
const LIMIT = 6;

let state = {
  currentPage: 1,
  currentCategory: "all",
  searchQuery: "",
  totalPages: 1,
  total: 0,
};

// ── DOM references ─────────────────────────────────────────
const grid          = document.getElementById("servicesGrid");
const spinner       = document.getElementById("spinner");
const errorState    = document.getElementById("errorState");
const emptyState    = document.getElementById("emptyState");
const errorMessage  = document.getElementById("errorMessage");
const pagination    = document.getElementById("pagination");
const prevBtn       = document.getElementById("prevBtn");
const nextBtn       = document.getElementById("nextBtn");
const pageNumbers   = document.getElementById("pageNumbers");
const filterTabs    = document.getElementById("filterTabs");
const resultsCount  = document.getElementById("resultsCount");
const totalCount    = document.getElementById("totalCount");
const searchInput   = document.getElementById("searchInput");
const clearSearch   = document.getElementById("clearSearch");
const retryBtn      = document.getElementById("retryBtn");
const resetBtn      = document.getElementById("resetBtn");
const modalOverlay  = document.getElementById("modalOverlay");
const modalClose    = document.getElementById("modalClose");
const modalContent  = document.getElementById("modalContent");

// ── Category icon map ──────────────────────────────────────
const categoryIcons = {
  web:       "fas fa-globe",
  mobile:    "fas fa-mobile-alt",
  cloud:     "fas fa-cloud",
  design:    "fas fa-paint-brush",
  marketing: "fas fa-chart-line",
  security:  "fas fa-shield-alt",
  data:      "fas fa-database",
  all:       "fas fa-th-large",
};

// ── Fetch helpers ──────────────────────────────────────────
async function fetchServices() {
  showState("spinner");

  const params = new URLSearchParams({
    page:  state.currentPage,
    limit: LIMIT,
  });

  if (state.currentCategory !== "all") params.append("category", state.currentCategory);
  if (state.searchQuery)               params.append("search",   state.searchQuery);

  try {
    const res = await fetch(`${API_BASE}/services?${params}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);

    const json = await res.json();
    if (!json.success) throw new Error(json.message || "Unknown error");

    state.totalPages = json.totalPages;
    state.total      = json.total;

    renderServices(json.data);
    renderPagination(json.page, json.totalPages);

    totalCount.textContent    = json.total;
    resultsCount.textContent  = `${json.total} service${json.total !== 1 ? "s" : ""} found`;

    showState(json.data.length === 0 ? "empty" : "grid");
  } catch (err) {
    console.error("Fetch error:", err);
    errorMessage.textContent = err.message || "Unable to connect to the server.";
    showState("error");
  }
}

async function fetchCategories() {
  try {
    const res  = await fetch(`${API_BASE}/services/categories`);
    const json = await res.json();
    if (json.success) renderCategoryTabs(json.data);
  } catch (_) {
    // Categories tab rendering is non-critical; silently skip
  }
}

// ── Render: service cards ──────────────────────────────────
function renderServices(services) {
  grid.innerHTML = "";

  services.forEach((svc, i) => {
    const card = document.createElement("article");
    card.className = "service-card";
    card.style.animationDelay = `${i * 0.06}s`;
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", `View details for ${svc.title}`);

    const featuresHtml = (svc.features || [])
      .slice(0, 3)
      .map(f => `<span class="feature-tag">${f}</span>`)
      .join("");

    card.innerHTML = `
      <div class="card-top">
        <div class="card-icon"><i class="${svc.icon || "fas fa-cogs"}"></i></div>
        <span class="card-category">${svc.category}</span>
      </div>
      <h3 class="card-title">${svc.title}</h3>
      <p class="card-description">${svc.description}</p>
      <div class="card-features">${featuresHtml}</div>
      <div class="card-footer">
        <span class="card-price">${svc.price || "Contact us"}</span>
        <button class="view-details-btn" data-id="${svc._id}">
          View Details <i class="fas fa-arrow-right"></i>
        </button>
      </div>
    `;

    card.addEventListener("click", (e) => {
      if (!e.target.closest(".view-details-btn")) {
        openModal(svc);
      }
    });

    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") openModal(svc);
    });

    card.querySelector(".view-details-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      openModal(svc);
    });

    grid.appendChild(card);
  });

  // ── Scroll-reveal ─────────────────────────────────────────
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animationPlayState = "running";
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll(".service-card").forEach(card => {
    card.style.animationPlayState = "paused";
    observer.observe(card);
  });
}

// ── Render: category filter tabs ──────────────────────────
function renderCategoryTabs(categories) {
  // Keep "All" tab and add dynamic ones
  const existing = filterTabs.querySelector(".filter-tab");
  filterTabs.innerHTML = "";
  filterTabs.appendChild(existing);

  categories.sort().forEach((cat) => {
    const btn = document.createElement("button");
    btn.className  = "filter-tab";
    btn.dataset.category = cat;
    const icon = categoryIcons[cat] || "fas fa-tag";
    btn.innerHTML = `<i class="${icon}"></i> ${cat}`;
    filterTabs.appendChild(btn);
  });

  // Attach events to all tabs (including "All")
  document.querySelectorAll(".filter-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.currentCategory = btn.dataset.category;
      state.currentPage     = 1;
      setActiveTab(btn);
      fetchServices();
    });
  });
}

function setActiveTab(activeBtn) {
  document.querySelectorAll(".filter-tab").forEach((b) => b.classList.remove("active"));
  activeBtn.classList.add("active");
}

// ── Render: pagination ────────────────────────────────────
function renderPagination(page, totalPages) {
  if (totalPages <= 1) {
    pagination.style.display = "none";
    return;
  }

  pagination.style.display = "flex";
  prevBtn.disabled = page === 1;
  nextBtn.disabled = page === totalPages;

  pageNumbers.innerHTML = "";

  const range = buildPageRange(page, totalPages);

  range.forEach((p) => {
    if (p === "…") {
      const dots = document.createElement("span");
      dots.textContent = "…";
      dots.style.cssText = "color:var(--text-muted);display:flex;align-items:center;padding:0 4px";
      pageNumbers.appendChild(dots);
      return;
    }

    const btn = document.createElement("button");
    btn.className = `page-num${p === page ? " active" : ""}`;
    btn.textContent = p;
    btn.addEventListener("click", () => {
      state.currentPage = p;
      fetchServices();
      window.scrollTo({ top: document.querySelector(".main-content").offsetTop - 80, behavior: "smooth" });
    });
    pageNumbers.appendChild(btn);
  });
}

function buildPageRange(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, "…", total];
  if (current >= total - 3) return [1, "…", total - 4, total - 3, total - 2, total - 1, total];
  return [1, "…", current - 1, current, current + 1, "…", total];
}

// ── Modal ─────────────────────────────────────────────────
function openModal(svc) {
  const featuresHtml = (svc.features || [])
    .map(f => `
      <div class="modal-feature-item">
        <i class="fas fa-check-circle"></i>
        <span>${f}</span>
      </div>`)
    .join("");

  modalContent.innerHTML = `
    <div class="modal-header">
      <div class="modal-icon"><i class="${svc.icon || "fas fa-cogs"}"></i></div>
      <div class="modal-title-group">
        <h2>${svc.title}</h2>
        <span class="modal-category">${svc.category}</span>
      </div>
    </div>
    <p class="modal-description">${svc.description}</p>
    ${featuresHtml ? `
      <p class="modal-section-title">What's Included</p>
      <div class="modal-features">${featuresHtml}</div>` : ""}
    <div class="modal-price-row">
      <span class="modal-price-label">Starting Price</span>
      <span class="modal-price-value">${svc.price || "Contact us"}</span>
    </div>
    <div class="modal-actions">
      <button class="btn-primary" onclick="closeModal()">
        <i class="fas fa-paper-plane"></i> Get a Quote
      </button>
      <button class="btn-secondary" onclick="closeModal()">Close</button>
    </div>
  `;

  modalOverlay.classList.add("active");
  document.body.style.overflow = "hidden";
  modalClose.focus();
}

function closeModal() {
  modalOverlay.classList.remove("active");
  document.body.style.overflow = "";
}

// ── UI state manager ──────────────────────────────────────
function showState(which) {
  spinner.style.display      = which === "spinner" ? "flex"  : "none";
  errorState.style.display   = which === "error"   ? "flex"  : "none";
  emptyState.style.display   = which === "empty"   ? "flex"  : "none";
  grid.style.display         = which === "grid"    ? "grid"  : "none";
}

// ── Search (debounced) ────────────────────────────────────
let searchTimer;

searchInput.addEventListener("input", () => {
  state.searchQuery = searchInput.value.trim();
  clearSearch.style.display = state.searchQuery ? "flex" : "none";

  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.currentPage = 1;
    fetchServices();
  }, 420);
});

clearSearch.addEventListener("click", () => {
  searchInput.value   = "";
  state.searchQuery   = "";
  clearSearch.style.display = "none";
  state.currentPage = 1;
  fetchServices();
});

// ── Pagination prev/next ──────────────────────────────────
prevBtn.addEventListener("click", () => {
  if (state.currentPage > 1) {
    state.currentPage--;
    fetchServices();
    window.scrollTo({ top: document.querySelector(".main-content").offsetTop - 80, behavior: "smooth" });
  }
});

nextBtn.addEventListener("click", () => {
  if (state.currentPage < state.totalPages) {
    state.currentPage++;
    fetchServices();
    window.scrollTo({ top: document.querySelector(".main-content").offsetTop - 80, behavior: "smooth" });
  }
});

// ── Modal close ───────────────────────────────────────────
modalClose.addEventListener("click", closeModal);

modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

// ── Retry / Reset ─────────────────────────────────────────
retryBtn.addEventListener("click", fetchServices);

resetBtn.addEventListener("click", () => {
  state.currentCategory = "all";
  state.searchQuery     = "";
  state.currentPage     = 1;
  searchInput.value     = "";
  clearSearch.style.display = "none";

  const allTab = document.querySelector('.filter-tab[data-category="all"]');
  if (allTab) setActiveTab(allTab);

  fetchServices();
});

// ── Counter animation ─────────────────────────────────────
function animateCounter(el, target, duration = 1000) {
  const start = performance.now();
  const update = (time) => {
    const elapsed  = time - start;
    const progress = Math.min(elapsed / duration, 1);
    el.textContent = Math.floor(progress * target);
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = target;
  };
  requestAnimationFrame(update);
}

// ── Init ──────────────────────────────────────────────────
(async function init() {
  showState("spinner");
  await fetchCategories();
  await fetchServices();

  // Animate the total counter after data loads
  setTimeout(() => {
    if (state.total > 0) animateCounter(totalCount, state.total);
  }, 200);
})();
