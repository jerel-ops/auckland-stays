/* ============================================================
   AUCKLAND STAYS — SITE LOGIC
   Renders the homepage property grid and the property detail
   page from the data in js/properties.js and js/config.js.
   ============================================================ */

(function () {
  "use strict";

  function fmtFacts(p) {
    const facts = [];
    facts.push(`${p.guests} guest${p.guests === 1 ? "" : "s"}`);
    facts.push(`${p.bedrooms} bedroom${p.bedrooms === 1 ? "" : "s"}`);
    facts.push(`${p.beds} bed${p.beds === 1 ? "" : "s"}`);
    facts.push(`${p.bathrooms} bath${p.bathrooms === 1 ? "" : "s"}`);
    return facts;
  }

  function ratingBadge(p) {
    if (!p.rating) return "";
    return `<div class="card-rating">★ ${p.rating.toFixed(2)}</div>`;
  }

  function propertyCard(p) {
    const cover = p.images && p.images[0] ? p.images[0] : "";
    return `
      <a class="property-card" href="property.html?id=${encodeURIComponent(p.id)}">
        <div class="card-img">
          <img src="${cover}" alt="${p.name}" loading="lazy">
          ${ratingBadge(p)}
          ${p.status === "coming-soon" ? '<div class="badge-soon">Coming soon</div>' : ""}
        </div>
        <div class="card-body">
          <div class="card-area">${p.area}</div>
          <h3>${p.name}</h3>
          <p class="card-tagline">${p.tagline}</p>
          <div class="card-facts">
            ${fmtFacts(p).map((f) => `<span>${f}</span>`).join("<span>·</span>")}
          </div>
          <span class="card-link">View property</span>
        </div>
      </a>`;
  }

  function renderHomepage() {
    const root = document.getElementById("property-listings");
    if (!root) return;

    // Group properties by region, preserving first-seen order
    const regions = [];
    const byRegion = {};
    PROPERTIES.forEach((p) => {
      if (!byRegion[p.region]) {
        byRegion[p.region] = [];
        regions.push(p.region);
      }
      byRegion[p.region].push(p);
    });

    root.innerHTML = regions
      .map((region) => {
        const cards = byRegion[region].map(propertyCard).join("");
        return `
          <div class="region-group">
            <h3 class="region-title">${region}</h3>
            <div class="property-grid">${cards}</div>
          </div>`;
      })
      .join("");
  }

  function highlightsMarkup(p) {
    if (!p.highlights || !p.highlights.length) return "";
    return `
      <div class="detail-highlights">
        ${p.highlights.map((h) => `<div class="highlight-chip">${h}</div>`).join("")}
      </div>`;
  }

  function reviewsMarkup(p) {
    if (!p.guestReviews || !p.guestReviews.length) return "";
    return `
      <div class="detail-section reviews-section">
        <h2>What guests are saying</h2>
        <div class="review-grid">
          ${p.guestReviews
            .map(
              (r) => `
            <div class="review-card">
              <p class="review-quote">${r.text}</p>
              <div class="review-author">${r.author}</div>
            </div>`
            )
            .join("")}
        </div>
      </div>`;
  }

  function galleryMarkup(images, name) {
    const total = images.length;
    const imgs = images.slice(0, 5);
    while (imgs.length < 5) imgs.push(imgs[imgs.length - 1] || "");
    const extra = total - 5;
    return `
      <div class="gallery">
        <div class="g-main gallery-item" data-index="0" role="button" tabindex="0" aria-label="View ${name} photos, photo 1">
          <img src="${imgs[0]}" alt="${name} — main photo" loading="lazy">
        </div>
        ${imgs
          .slice(1)
          .map(
            (src, i) => `
          <div class="gallery-item" data-index="${i + 1}" role="button" tabindex="0" aria-label="View ${name} photos, photo ${i + 2}">
            <img src="${src}" alt="${name} — photo ${i + 2}" loading="lazy">
            ${i === 3 && extra > 0 ? `<div class="gallery-more">+${extra} photo${extra === 1 ? "" : "s"}</div>` : ""}
          </div>`
          )
          .join("")}
      </div>`;
  }

  function lightboxMarkup() {
    return `
      <div class="lightbox" id="lightbox" hidden>
        <button type="button" class="lightbox-close" aria-label="Close gallery">&times;</button>
        <button type="button" class="lightbox-nav lightbox-prev" aria-label="Previous photo">&#8249;</button>
        <img class="lightbox-img" alt="">
        <button type="button" class="lightbox-nav lightbox-next" aria-label="Next photo">&#8250;</button>
        <div class="lightbox-counter"></div>
      </div>`;
  }

  function setupLightbox(p) {
    const lightbox = document.getElementById("lightbox");
    if (!lightbox) return;
    const imgEl = lightbox.querySelector(".lightbox-img");
    const counterEl = lightbox.querySelector(".lightbox-counter");
    const images = p.images;
    let index = 0;

    function show(i) {
      index = (i + images.length) % images.length;
      imgEl.src = images[index];
      imgEl.alt = `${p.name} — photo ${index + 1}`;
      counterEl.textContent = `${index + 1} / ${images.length}`;
    }

    function open(i) {
      show(i);
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
    }

    function close() {
      lightbox.hidden = true;
      document.body.style.overflow = "";
    }

    document.querySelectorAll(".gallery-item").forEach((el) => {
      el.addEventListener("click", () => open(Number(el.dataset.index)));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open(Number(el.dataset.index));
        }
      });
    });

    lightbox.querySelector(".lightbox-close").addEventListener("click", close);
    lightbox.querySelector(".lightbox-prev").addEventListener("click", () => show(index - 1));
    lightbox.querySelector(".lightbox-next").addEventListener("click", () => show(index + 1));

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) close();
    });

    document.addEventListener("keydown", (e) => {
      if (lightbox.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(index - 1);
      if (e.key === "ArrowRight") show(index + 1);
    });
  }

  function bookingPanelMarkup(p) {
    const h = (typeof SITE_CONFIG !== "undefined" && SITE_CONFIG.hospitable) || {};
    if (h.enabled && h.embedSnippet) {
      return `<div class="hospitable-embed" id="hospitable-embed"></div>`;
    }
    return `
      <div class="hospitable-placeholder">
        Online payment isn't connected yet. Once <strong>Direct</strong> is
        enabled on your Hospitable account, paste the widget embed code into
        <strong>js/config.js</strong> (<code>hospitable.embedSnippet</code>)
        and this panel will show a live availability calendar with secure
        payment — synced automatically with your Hospitable calendar.
      </div>`;
  }

  function enquiryFormMarkup(p) {
    return `
      <form id="enquiry-form" data-property="${p.name}">
        <div class="field">
          <label for="ef-name">Name</label>
          <input type="text" id="ef-name" name="name" required>
        </div>
        <div class="field">
          <label for="ef-email">Email</label>
          <input type="email" id="ef-email" name="email" required>
        </div>
        <div class="field-row">
          <div class="field">
            <label for="ef-checkin">Check-in</label>
            <input type="date" id="ef-checkin" name="checkin">
          </div>
          <div class="field">
            <label for="ef-checkout">Check-out</label>
            <input type="date" id="ef-checkout" name="checkout">
          </div>
        </div>
        <div class="field">
          <label for="ef-guests">Guests</label>
          <input type="number" id="ef-guests" name="guests" min="1" max="${p.guests}" value="1">
        </div>
        <div class="field">
          <label for="ef-message">Message</label>
          <textarea id="ef-message" name="message" rows="3" placeholder="Tell us a little about your trip..."></textarea>
        </div>
        <button type="submit" class="btn btn-primary">Send enquiry</button>
        <p class="form-note">We'll reply by email to confirm availability &amp; pricing.</p>
      </form>`;
  }

  function renderPropertyPage() {
    const root = document.getElementById("property-detail");
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const p = PROPERTIES.find((x) => x.id === id);

    if (!p) {
      root.innerHTML = `
        <div class="container section">
          <div class="section-head">
            <h2>Property not found</h2>
            <p>We couldn't find that listing. It may have been removed or the link is incorrect.</p>
            <a class="btn btn-primary" href="index.html">Back to all properties</a>
          </div>
        </div>`;
      document.title = `Property not found — ${SITE_CONFIG.siteName}`;
      return;
    }

    document.title = `${p.name} — ${SITE_CONFIG.siteName}`;

    const facts = fmtFacts(p);
    const hospitableEnabled = !!(SITE_CONFIG.hospitable && SITE_CONFIG.hospitable.enabled && SITE_CONFIG.hospitable.embedSnippet);

    root.innerHTML = `
      <div class="container">
        <div class="breadcrumb">
          <a href="index.html">← All properties</a>
        </div>
        <div class="detail-header">
          <div class="card-area">${p.area}</div>
          <h1>${p.name}</h1>
          <div class="detail-meta">
            ${facts.map((f) => `<span><strong>${f.split(" ")[0]}</strong> ${f.split(" ").slice(1).join(" ")}</span>`).join("")}
            ${p.rating ? `<span>★ <strong>${p.rating.toFixed(2)}</strong> (${p.reviews} reviews)</span>` : ""}
          </div>
          ${highlightsMarkup(p)}
        </div>

        ${galleryMarkup(p.images, p.name)}

        <div class="detail-layout">
          <div>
            <div class="detail-section">
              <h2>About this space</h2>
              ${p.description.map((para) => `<p>${para}</p>`).join("")}
            </div>
            <div class="detail-section">
              <h2>What this place offers</h2>
              <ul class="amenity-grid">
                ${p.amenities.map((a) => `<li>${a}</li>`).join("")}
              </ul>
            </div>
          </div>

          <div>
            <div class="enquiry-card">
              <h3>Book your stay</h3>
              <p class="price-note">Message us your dates, or pay securely online once direct booking is enabled.</p>

              <div class="booking-toggle">
                <button type="button" class="active" data-panel="book">Book now</button>
                <button type="button" data-panel="enquire">Enquire</button>
              </div>

              <div data-panel-content="book">
                ${bookingPanelMarkup(p)}
              </div>
              <div data-panel-content="enquire" style="display:none;">
                ${enquiryFormMarkup(p)}
              </div>

              <a class="airbnb-link" href="${p.airbnbUrl}" target="_blank" rel="noopener">View this listing on Airbnb →</a>
            </div>
          </div>
        </div>

        ${reviewsMarkup(p)}
      </div>
      ${lightboxMarkup()}`;

    setupBookingPanels();
    setupEnquiryForm();
    setupLightbox(p);
    if (hospitableEnabled) injectHospitableEmbed();
  }

  function setupBookingPanels() {
    const buttons = document.querySelectorAll(".booking-toggle button");
    if (!buttons.length) return;
    buttons.forEach((btn) => {
      btn.addEventListener("click", function () {
        buttons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const target = btn.getAttribute("data-panel");
        document.querySelectorAll("[data-panel-content]").forEach((panel) => {
          panel.style.display = panel.getAttribute("data-panel-content") === target ? "" : "none";
        });
      });
    });
  }

  // Injects the Hospitable embed snippet (HTML + <script> tags) so any
  // embedded scripts actually execute, which a plain innerHTML set won't do.
  function injectHospitableEmbed() {
    const container = document.getElementById("hospitable-embed");
    if (!container) return;
    const snippet = SITE_CONFIG.hospitable.embedSnippet;
    const temp = document.createElement("div");
    temp.innerHTML = snippet;

    Array.from(temp.childNodes).forEach((node) => {
      if (node.tagName === "SCRIPT") {
        const script = document.createElement("script");
        Array.from(node.attributes).forEach((attr) => script.setAttribute(attr.name, attr.value));
        script.textContent = node.textContent;
        container.appendChild(script);
      } else {
        container.appendChild(node);
      }
    });
  }

  function setupEnquiryForm() {
    const form = document.getElementById("enquiry-form");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const data = new FormData(form);
      const property = form.dataset.property;
      const subject = encodeURIComponent(`Booking enquiry: ${property}`);
      const body = encodeURIComponent(
        `Property: ${property}\n` +
          `Name: ${data.get("name")}\n` +
          `Email: ${data.get("email")}\n` +
          `Check-in: ${data.get("checkin") || "—"}\n` +
          `Check-out: ${data.get("checkout") || "—"}\n` +
          `Guests: ${data.get("guests")}\n\n` +
          `Message:\n${data.get("message") || "—"}`
      );
      window.location.href = `mailto:${SITE_CONFIG.contactEmail}?subject=${subject}&body=${body}`;
    });
  }

  function applyBranding() {
    document.querySelectorAll("[data-site-name]").forEach((el) => {
      el.textContent = SITE_CONFIG.siteName;
    });
    document.querySelectorAll("[data-tagline]").forEach((el) => {
      el.textContent = SITE_CONFIG.tagline;
    });
    document.querySelectorAll("[data-hero-eyebrow]").forEach((el) => {
      el.textContent = SITE_CONFIG.heroEyebrow;
    });
    document.querySelectorAll("[data-hero-heading]").forEach((el) => {
      el.textContent = SITE_CONFIG.heroHeading;
    });
    document.querySelectorAll("[data-hero-subheading]").forEach((el) => {
      el.textContent = SITE_CONFIG.heroSubheading;
    });
    document.querySelectorAll("[data-footer-note]").forEach((el) => {
      el.textContent = SITE_CONFIG.footerNote;
    });
    document.querySelectorAll("[data-contact-email]").forEach((el) => {
      el.textContent = SITE_CONFIG.contactEmail;
      if (el.tagName === "A") el.href = `mailto:${SITE_CONFIG.contactEmail}`;
    });
    document.querySelectorAll("[data-year]").forEach((el) => {
      el.textContent = new Date().getFullYear();
    });
    const hero = document.getElementById("hero");
    if (hero && SITE_CONFIG.heroImage) {
      hero.style.backgroundImage = `url("${SITE_CONFIG.heroImage}")`;
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", SITE_CONFIG.metaDescription);
  }

  document.addEventListener("DOMContentLoaded", function () {
    applyBranding();
    renderHomepage();
    renderPropertyPage();
  });
})();
