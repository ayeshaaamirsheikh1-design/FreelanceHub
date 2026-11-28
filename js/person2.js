// FreelanceHub — Person 2: category cards, freelancer cards, and categories modal.
// Requires js/data.js to load before this file.
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var data = window.appData || {};
    var categories = Array.isArray(data.categories) ? data.categories : [];
    var freelancers = Array.isArray(data.freelancers) ? data.freelancers : [];

    var categorySection = document.getElementById("categories");
    var talentSection = document.getElementById("top-talent");
    var modalHost = document.getElementById("modal-container");

    if (!categorySection || !talentSection) return;

    categorySection.classList.add("p2-categories");
    talentSection.classList.add("p2-talent");

    function escapeHTML(value) {
      return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
        return ({
          "&": "&amp;", "<": "&lt;", ">": "&gt;",
          '"': "&quot;", "'": "&#39;"
        })[char];
      });
    }

    function categoryCard(category) {
      return `
        <button class="p2-category-card" type="button"
          data-category="${escapeHTML(category.title)}">
          <span class="p2-category-icon" aria-hidden="true">${escapeHTML(category.icon || "✦")}</span>
          <span class="p2-category-name">${escapeHTML(category.title)}</span>
          <span class="p2-category-count">${escapeHTML(category.count || "")}</span>
        </button>`;
    }

    function renderCategories() {
      categorySection.innerHTML = `
        <div class="p2-section-head">
          <div>
            <p class="p2-eyebrow">Browse Categories</p>
            <h2 class="p2-heading">Find work in your field</h2>
          </div>
          <button class="p2-view-all" id="p2-view-all" type="button">View all →</button>
        </div>
        <div class="p2-category-grid">
          ${categories.slice(0, 8).map(categoryCard).join("")}
        </div>`;
    }

    function freelancerCard(person) {
      var initials = String(person.name || "F")
        .trim().split(/\s+/).slice(0, 2).map(function (part) {
          return part.charAt(0);
        }).join("").toUpperCase();

      var skills = Array.isArray(person.skills) ? person.skills : [];
      return `
        <article class="p2-freelancer-card">
          <div class="p2-profile-top">
            <div class="p2-avatar" aria-hidden="true">${escapeHTML(initials)}</div>
            <div>
              <h3 class="p2-profile-name">${escapeHTML(person.name || "Freelancer")}</h3>
              <p class="p2-profile-role">${escapeHTML(person.role || "Independent Professional")}</p>
            </div>
          </div>
          <p class="p2-rating">
            <span class="p2-star" aria-hidden="true">★</span>
            <strong>${escapeHTML(person.rating || "New")}</strong>
            ${person.reviews ? `(${escapeHTML(person.reviews)} reviews)` : "New profile"}
          </p>
          <div class="p2-skills">
            ${skills.map(function (skill) {
              return `<span class="p2-skill">${escapeHTML(skill)}</span>`;
            }).join("")}
          </div>
          <div class="p2-card-bottom">
            <span class="p2-rate">${escapeHTML(person.rate || "Rate not listed")}</span>
            ${person.badge ? `<span class="p2-badge">${escapeHTML(person.badge)}</span>` : ""}
          </div>
        </article>`;
    }

    function renderTalent() {
      talentSection.innerHTML = `
        <div class="p2-section-head">
          <div>
            <p class="p2-eyebrow">Top Talent</p>
            <h2 class="p2-heading">Meet our best freelancers</h2>
          </div>
          <span class="p2-view-all">Browse all →</span>
        </div>
        <div class="p2-freelancer-grid">
          ${freelancers.length
            ? freelancers.map(freelancerCard).join("")
            : '<p class="p2-empty">Freelancer profiles will appear here soon.</p>'}
        </div>`;
    }

    function openCategoriesModal() {
      if (!modalHost) return;
      closeCategoriesModal();

      var backdrop = document.createElement("div");
      backdrop.className = "p2-modal-backdrop";
      backdrop.id = "p2-category-modal";
      backdrop.innerHTML = `
        <section class="p2-modal" role="dialog" aria-modal="true"
          aria-labelledby="p2-modal-title">
          <div class="p2-modal-head">
            <div>
              <h2 class="p2-modal-title" id="p2-modal-title">Explore all categories</h2>
              <p class="p2-modal-subtitle">Find the right skills for your next project.</p>
            </div>
            <button class="p2-modal-close" type="button" aria-label="Close dialog">×</button>
          </div>
          <div class="p2-modal-grid">${categories.map(categoryCard).join("")}</div>
        </section>`;

      modalHost.appendChild(backdrop);
      document.body.classList.add("p2-modal-open");
      backdrop.querySelector(".p2-modal-close").focus();

      backdrop.addEventListener("click", function (event) {
        if (event.target === backdrop || event.target.closest(".p2-modal-close")) {
          closeCategoriesModal();
        }
      });

      backdrop.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closeCategoriesModal();
      });
    }

    function closeCategoriesModal() {
      var existing = document.getElementById("p2-category-modal");
      if (existing) existing.remove();
      document.body.classList.remove("p2-modal-open");
    }

    renderCategories();
    renderTalent();

    categorySection.addEventListener("click", function (event) {
      if (event.target.closest("#p2-view-all")) {
        openCategoriesModal();
      }
    });
  });
})();