/**
 * Gallery Filter, Carousel & Full-Screen Accessible Lightbox
 * Uses ONLY genuine company photographs organized in assets/images/.
 */
(function () {
  "use strict";

  var ITEMS = [
    {
      id: "team-thumbs-up",
      src: "assets/images/team/team-thumbs-up",
      category: "team",
      categoryLabel: "Our Team",
      title: "Prathmesh Cargo Crew at Koparkhairane Office",
      caption: "Our trained uniformed team ready with bubble wrap and heavy-duty packing rolls."
    },
    {
      id: "team-lineup-front",
      src: "assets/images/team/team-lineup-front",
      category: "team",
      categoryLabel: "Our Team",
      title: "Full Relocation Team Lineup",
      caption: "Dedicated packers and loaders serving Navi Mumbai and Pan-India moves."
    },
    {
      id: "team-with-rolls",
      src: "assets/images/team/team-with-rolls",
      category: "team",
      categoryLabel: "Our Team",
      title: "Packing Specialists with Cushion Rolls",
      caption: "In-house packing crew in light mint-green shirts and black trousers."
    },
    {
      id: "team-uniform-back",
      src: "assets/images/team/team-uniform-back",
      category: "team",
      categoryLabel: "Our Team",
      title: "Uniformed Crew Team Identity",
      caption: "Prathmesh Cargo uniformed relocation specialists."
    },
    {
      id: "office-storefront",
      src: "assets/images/office/office-storefront",
      category: "team",
      categoryLabel: "Our Team",
      title: "Koparkhairane Head Office Storefront",
      caption: "Shop No. 15, Krishna Apartment, Sector 12A, Koparkhairane, Navi Mumbai."
    },
    {
      id: "furniture-wrapped-yard",
      src: "assets/images/gallery/furniture-wrapped-yard",
      category: "packing",
      categoryLabel: "Packing Work",
      title: "Multi-Layer Corrugated & Film Wrapping",
      caption: "Tall wardrobes and wooden units sealed with corrugated sheet and stretch film."
    },
    {
      id: "cartons-pallet-fragile",
      src: "assets/images/gallery/cartons-pallet-fragile",
      category: "packing",
      categoryLabel: "Packing Work",
      title: "Strapped & Fragile-Marked Pallets",
      caption: "Heavy cartons strapped securely with fragile orientation markings."
    },
    {
      id: "wooden-crate-packing",
      src: "assets/images/gallery/wooden-crate-packing",
      category: "packing",
      categoryLabel: "Packing Work",
      title: "Custom Wooden Crating for High-Value Goods",
      caption: "Tailored timber crate built for delicate appliances and glass items."
    },
    {
      id: "wardrobe-fragile-wrap",
      src: "assets/images/gallery/wardrobe-fragile-wrap",
      category: "packing",
      categoryLabel: "Packing Work",
      title: "Fragile-Tape Secured Cabinets",
      caption: "Scratch-resistant bubble and corrugated wrapping with fragile care tape."
    },
    {
      id: "household-cartons-stack",
      src: "assets/images/gallery/household-cartons-stack",
      category: "packing",
      categoryLabel: "Packing Work",
      title: "Labeled Household Shifting Cartons",
      caption: "Neatly taped multi-ply cardboard boxes arranged for dispatch."
    },
    {
      id: "truck-loading-bay",
      src: "assets/images/gallery/truck-loading-bay",
      category: "loading",
      categoryLabel: "Loading & Unloading",
      title: "Organized Cargo Vehicle Loading",
      caption: "Systematic carton stacking inside our cargo carrier bed."
    },
    {
      id: "packed-parcels-fleet",
      src: "assets/images/gallery/packed-parcels-fleet",
      category: "loading",
      categoryLabel: "Loading & Unloading",
      title: "Ready-to-Load Wrapped Household Consignment",
      caption: "Cushioned furniture and boxes staged cleanly beside the transport truck."
    },
    {
      id: "living-room-sofa-wrap",
      src: "assets/images/gallery/living-room-sofa-wrap",
      category: "home",
      categoryLabel: "Home Shifting",
      title: "Living Room Sofa Stretch-Wrap Protection",
      caption: "Upholstered sofa sets shielded from dust and moisture prior to transit."
    },
    {
      id: "quilted-appliance-covers",
      src: "assets/images/gallery/quilted-appliance-covers",
      category: "home",
      categoryLabel: "Home Shifting",
      title: "Quilted Protective Appliance Covers",
      caption: "Padded quilted jackets fitted onto refrigerators and home appliances."
    },
    {
      id: "terrace-packed-household",
      src: "assets/images/gallery/terrace-packed-household",
      category: "home",
      categoryLabel: "Home Shifting",
      title: "Complete Flat Relocation Packing",
      caption: "Corrugated rolls and wrapped household furniture staged for transport."
    },
    {
      id: "wrapped-furniture-room",
      src: "assets/images/gallery/wrapped-furniture-room",
      category: "home",
      categoryLabel: "Home Shifting",
      title: "Moisture-Barrier Shrink Wrapping",
      caption: "Sealed furniture and mattresses prepared for monsoon-safe transport."
    },
    {
      id: "bike-wrapped-real",
      src: "assets/images/gallery/bike-wrapped-real",
      category: "bike",
      categoryLabel: "Bike Transportation",
      title: "Bubble & Foam Wrapped Two-Wheeler",
      caption: "Full-body cushion foam, cardboard armor, and stretch film on scooter."
    },
    {
      id: "furniture-corrugated-wrap",
      src: "assets/images/gallery/furniture-corrugated-wrap",
      category: "office",
      categoryLabel: "Office & Commercial",
      title: "Wrapped Office Desks & Storage Units",
      caption: "Corrugated sheets protecting commercial cabinets and workstations."
    },
    {
      id: "red-wrapped-appliances",
      src: "assets/images/gallery/red-wrapped-appliances",
      category: "vehicles",
      categoryLabel: "Dispatch & Protection",
      title: "Padded Transit Protection Jackets",
      caption: "Shock-absorbing wraps used during long-distance fleet transit."
    }
  ];

  var currentFiltered = ITEMS.slice();
  var activeLightboxIdx = 0;

  function resolvePath(rel) {
    var base = document.documentElement.getAttribute("data-base") || ".";
    return base.replace(/\/$/, "") + "/" + rel;
  }

  function createPictureHTML(basePath, alt, eager) {
    var loadAttr = eager ? "eager" : "lazy";
    var decAttr = eager ? "sync" : "async";
    return (
      "<picture>" +
      '<source srcset="' +
      resolvePath(basePath + ".avif") +
      '" type="image/avif">' +
      '<source srcset="' +
      resolvePath(basePath + ".webp") +
      '" type="image/webp">' +
      '<img src="' +
      resolvePath(basePath + ".jpg") +
      '" alt="' +
      alt.replace(/"/g, "&quot;") +
      '" loading="' +
      loadAttr +
      '" decoding="' +
      decAttr +
      '">' +
      "</picture>"
    );
  }

  function renderGalleryGrid(container, filterCat) {
    var limit = parseInt(container.getAttribute("data-limit") || "0", 10);
    var forceEager = container.getAttribute("data-eager") === "true";
    var subset = ITEMS.filter(function (item) {
      return !filterCat || filterCat === "all" || item.category === filterCat;
    });
    if (limit > 0) {
      subset = subset.slice(0, limit);
    }
    currentFiltered = subset;

    if (!subset.length) {
      container.innerHTML =
        '<div class="gallery-empty">No real company photographs available in this category yet. Please check back as we upload verified work photos.</div>';
      return;
    }

    container.innerHTML = subset
      .map(function (item, index) {
        return (
          '<figure class="gallery-card" data-index="' +
          index +
          '" tabindex="0" role="button" aria-label="View ' +
          item.title.replace(/"/g, "&quot;") +
          '">' +
          '<div class="gallery-thumb">' +
          createPictureHTML(item.src, item.title, forceEager || index < 4) +
          '<span class="gallery-cat-badge">' +
          item.categoryLabel +
          "</span>" +
          '<span class="gallery-zoom-pill" aria-hidden="true">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>' +
          "</span>" +
          "</div>" +
          '<figcaption class="gallery-caption">' +
          "<strong>" +
          item.title +
          "</strong>" +
          "<span>" +
          item.caption +
          "</span>" +
          "</figcaption>" +
          "</figure>"
        );
      })
      .join("");
  }

  function ensureLightbox() {
    var lb = document.getElementById("gallery-lightbox");
    if (lb) return lb;
    lb = document.createElement("div");
    lb.id = "gallery-lightbox";
    lb.className = "lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Image preview");
    lb.hidden = true;
    lb.innerHTML =
      '<div class="lightbox-backdrop" data-lb-close="true"></div>' +
      '<div class="lightbox-dialog">' +
      '<button type="button" class="lightbox-close" aria-label="Close image preview" data-lb-close="true">' +
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
      "</button>" +
      '<button type="button" class="lightbox-nav lightbox-prev" aria-label="Previous photograph">' +
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>' +
      "</button>" +
      '<div class="lightbox-media-wrap"></div>' +
      '<button type="button" class="lightbox-nav lightbox-next" aria-label="Next photograph">' +
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>' +
      "</button>" +
      '<div class="lightbox-meta"><strong class="lightbox-title"></strong><p class="lightbox-caption"></p><span class="lightbox-counter"></span></div>' +
      "</div>";
    document.body.appendChild(lb);

    lb.addEventListener("click", function (e) {
      if (e.target.closest("[data-lb-close='true']")) closeLightbox();
      if (e.target.closest(".lightbox-prev")) stepLightbox(-1);
      if (e.target.closest(".lightbox-next")) stepLightbox(1);
    });

    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });

    return lb;
  }

  function openLightbox(idx) {
    if (!currentFiltered.length) return;
    activeLightboxIdx = (idx + currentFiltered.length) % currentFiltered.length;
    var lb = ensureLightbox();
    var item = currentFiltered[activeLightboxIdx];
    lb.querySelector(".lightbox-media-wrap").innerHTML = createPictureHTML(item.src, item.title, true);
    lb.querySelector(".lightbox-title").textContent = item.title;
    lb.querySelector(".lightbox-caption").textContent = item.caption;
    lb.querySelector(".lightbox-counter").textContent =
      activeLightboxIdx + 1 + " / " + currentFiltered.length;
    lb.hidden = false;
    document.body.classList.add("modal-open");
    lb.querySelector(".lightbox-close").focus();
  }

  function closeLightbox() {
    var lb = document.getElementById("gallery-lightbox");
    if (!lb) return;
    lb.hidden = true;
    document.body.classList.remove("modal-open");
  }

  function stepLightbox(delta) {
    openLightbox(activeLightboxIdx + delta);
  }

  function initGallery() {
    var grids = document.querySelectorAll("[data-gallery-grid]");
    if (!grids.length) return;

    grids.forEach(function (grid) {
      var initialCat = grid.getAttribute("data-initial-category") || "all";
      renderGalleryGrid(grid, initialCat);

      grid.addEventListener("click", function (e) {
        var card = e.target.closest(".gallery-card");
        if (!card) return;
        openLightbox(parseInt(card.getAttribute("data-index") || "0", 10));
      });

      grid.addEventListener("keydown", function (e) {
        if (e.key !== "Enter" && e.key !== " ") return;
        var card = e.target.closest(".gallery-card");
        if (!card) return;
        e.preventDefault();
        openLightbox(parseInt(card.getAttribute("data-index") || "0", 10));
      });
    });

    // Category Filter Tabs
    document.querySelectorAll("[data-gallery-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cat = btn.getAttribute("data-gallery-filter");
        var scope = btn.closest("section") || document;
        scope.querySelectorAll("[data-gallery-filter]").forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        var targetGrid = scope.querySelector("[data-gallery-grid]");
        if (targetGrid) {
          renderGalleryGrid(targetGrid, cat);
        }
      });
    });

    // Home Gallery Carousel Controls
    document.querySelectorAll("[data-carousel-prev], [data-carousel-next]").forEach(function (ctrl) {
      ctrl.addEventListener("click", function () {
        var wrap = ctrl.closest(".gallery-carousel-shell");
        if (!wrap) return;
        var track = wrap.querySelector(".gallery-carousel-track");
        if (!track) return;
        var dir = ctrl.hasAttribute("data-carousel-next") ? 1 : -1;
        var step = Math.max(280, track.clientWidth * 0.72);
        track.scrollBy({ left: dir * step, behavior: "smooth" });
      });
    });
  }

  document.addEventListener("DOMContentLoaded", initGallery);
})();
