/**
 * Main UI Behavior: Header Verification Hydration, Dropdowns, Mobile Nav,
 * Smooth Accordions, Optional Reviews Injection, Scroll Reveal & Back-to-Top.
 */
(function () {
  "use strict";

  var CONFIG = window.PRATHMESH_CONFIG || {};

  function getBase() {
    return (document.documentElement.getAttribute("data-base") || ".").replace(/\/$/, "");
  }

  function hydrateVerifiedConfigUI() {
    var contact = CONFIG.contact || {};
    var features = CONFIG.features || {};
    var social = CONFIG.socialLinks || {};

    // 1. Canonical URL (only when domain is confirmed)
    if (features.canonicalBaseUrl) {
      var cleanBase = features.canonicalBaseUrl.replace(/\/$/, "");
      var relPath = window.location.pathname.replace(/^\/+/, "");
      var existing = document.querySelector('link[rel="canonical"]');
      if (!existing) {
        existing = document.createElement("link");
        existing.setAttribute("rel", "canonical");
        document.head.appendChild(existing);
      }
      existing.setAttribute("href", cleanBase + "/" + relPath);
    }

    // 2. Email slots (only show when verified)
    document.querySelectorAll("[data-config-email-slot]").forEach(function (el) {
      if (contact.emailVerified && contact.email) {
        el.innerHTML =
          '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>' +
          '<a href="mailto:' +
          contact.email +
          '">' +
          contact.email +
          "</a>";
        el.hidden = false;
      } else {
        // Keep coverage pill or clean pending state without inventing an email
        var fallbackText = el.getAttribute("data-fallback-label");
        if (fallbackText) {
          el.innerHTML =
            '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>' +
            "<span>" +
            fallbackText +
            "</span>";
          el.hidden = false;
        } else {
          el.hidden = true;
        }
      }
    });

    // 3. WhatsApp slots (only show when confirmed & enabled)
    document.querySelectorAll("[data-config-whatsapp-slot]").forEach(function (el) {
      if (contact.whatsappEnabled && contact.whatsappNumber) {
        var digits = String(contact.whatsappNumber).replace(/\D/g, "");
        var msg = encodeURIComponent(
          "Hello Prathmesh Cargo Packers & Movers, I would like to enquire about relocation services."
        );
        el.hidden = false;
        var anchor = el.querySelector("a") || el;
        if (anchor.tagName === "A") {
          anchor.href = "https://wa.me/" + digits + "?text=" + msg;
          var label = anchor.querySelector("[data-wa-number]");
          if (label) label.textContent = "+" + digits;
        }
      } else {
        el.hidden = true;
      }
    });

    // 4. Verified Social Links (hide empty placeholder list when none verified)
    document.querySelectorAll("[data-social-list]").forEach(function (list) {
      var entries = [
        { key: "facebook", label: "Facebook", icon: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>' },
        { key: "instagram", label: "Instagram", icon: '<rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>' },
        { key: "youtube", label: "YouTube", icon: '<path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/>' },
        { key: "linkedin", label: "LinkedIn", icon: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>' }
      ].filter(function (s) {
        return Boolean(social[s.key]);
      });

      if (!entries.length) {
        list.hidden = true;
        return;
      }
      list.hidden = false;
      list.innerHTML = entries
        .map(function (s) {
          return (
            '<a class="social-pill" href="' +
            social[s.key] +
            '" target="_blank" rel="noopener noreferrer" aria-label="' +
            s.label +
            '">' +
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
            s.icon +
            "</svg></a>"
          );
        })
        .join("");
    });

    // 5. Section 8 Customer Reviews — disabled until genuine approved reviews are supplied
    var reviewsSec = document.getElementById("customer-reviews-section");
    if (reviewsSec) {
      if (features.reviewsEnabled && Array.isArray(CONFIG.reviews) && CONFIG.reviews.length > 0) {
        var track = reviewsSec.querySelector("[data-reviews-grid]");
        if (track) {
          track.innerHTML = CONFIG.reviews
            .map(function (rev) {
              var stars = Math.min(5, Math.max(1, parseInt(rev.rating || 5, 10)));
              var starSvg =
                '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
              return (
                '<article class="review-card">' +
                '<div class="review-stars" aria-label="' +
                stars +
                ' out of 5 stars">' +
                new Array(stars + 1).join(starSvg) +
                "</div>" +
                '<p class="review-quote">"' +
                rev.quote +
                '"</p>' +
                '<div class="review-author"><strong>' +
                rev.name +
                "</strong><span>" +
                (rev.route || "Verified Customer") +
                "</span></div>" +
                "</article>"
              );
            })
            .join("");
        }
        reviewsSec.hidden = false;
      } else {
        reviewsSec.hidden = true;
      }
    }

    // 6. Optional Insurance Highlight (only if confirmed)
    document.querySelectorAll("[data-insurance-confirmed-only]").forEach(function (el) {
      el.hidden = !(features && features.insuranceConfirmed);
    });
  }

  function initHeaderNavigation() {
    var header = document.querySelector(".site-header");
    var toggle = document.querySelector(".nav-hamburger");
    var drawer = document.getElementById("mobile-nav-drawer");
    var backdrop = document.querySelector(".mobile-nav-backdrop");

    // Sticky scroll elevation
    if (header) {
      var onScroll = function () {
        header.classList.toggle("is-scrolled", window.scrollY > 20);
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    // Desktop dropdown accessibility
    document.querySelectorAll(".nav-item-dropdown").forEach(function (item) {
      var trigger = item.querySelector(".nav-dropdown-trigger");
      if (!trigger) return;
      trigger.addEventListener("click", function (e) {
        if (window.innerWidth <= 1024) return;
        // Allow click to toggle or follow link cleanly
        var expanded = item.classList.contains("is-open");
        if (!expanded) {
          e.preventDefault();
          item.classList.add("is-open");
          trigger.setAttribute("aria-expanded", "true");
        }
      });
      item.addEventListener("mouseleave", function () {
        item.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("click", function (e) {
      document.querySelectorAll(".nav-item-dropdown.is-open").forEach(function (item) {
        if (!item.contains(e.target)) {
          item.classList.remove("is-open");
          var tr = item.querySelector(".nav-dropdown-trigger");
          if (tr) tr.setAttribute("aria-expanded", "false");
        }
      });
    });

    // Mobile drawer
    function setDrawer(open) {
      if (!drawer || !toggle) return;
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", open ? "false" : "true");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (backdrop) backdrop.hidden = !open;
      document.body.classList.toggle("modal-open", open);
    }

    if (toggle && drawer) {
      toggle.addEventListener("click", function () {
        setDrawer(!drawer.classList.contains("is-open"));
      });
      var closeBtn = drawer.querySelector(".mobile-drawer-close");
      if (closeBtn) closeBtn.addEventListener("click", function () { setDrawer(false); });
      if (backdrop) backdrop.addEventListener("click", function () { setDrawer(false); });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && drawer.classList.contains("is-open")) {
          setDrawer(false);
          toggle.focus();
        }
      });

      // Expandable mobile service sub-links
      drawer.querySelectorAll(".mobile-sub-toggle").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var sub = btn.nextElementSibling;
          if (!sub) return;
          var isOpen = btn.getAttribute("aria-expanded") === "true";
          btn.setAttribute("aria-expanded", isOpen ? "false" : "true");
          sub.hidden = isOpen;
        });
      });
    }

    // Highlight active page in nav
    var pageKey = document.body.getAttribute("data-page") || "";
    if (pageKey) {
      document.querySelectorAll("[data-nav-key]").forEach(function (link) {
        if (link.getAttribute("data-nav-key") === pageKey) {
          link.classList.add("is-active");
          link.setAttribute("aria-current", "page");
        }
      });
    }
  }

  function initFaqAccordions() {
    document.querySelectorAll(".faq-accordion").forEach(function (acc) {
      acc.addEventListener("click", function (e) {
        var btn = e.target.closest(".faq-trigger");
        if (!btn) return;
        var item = btn.closest(".faq-item");
        var panel = item && item.querySelector(".faq-panel");
        if (!item || !panel) return;
        var wasOpen = item.classList.contains("is-open");

        // Close siblings in same accordion
        acc.querySelectorAll(".faq-item.is-open").forEach(function (other) {
          other.classList.remove("is-open");
          var b = other.querySelector(".faq-trigger");
          var p = other.querySelector(".faq-panel");
          if (b) b.setAttribute("aria-expanded", "false");
          if (p) p.style.maxHeight = null;
        });

        if (!wasOpen) {
          item.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
          panel.style.maxHeight = panel.scrollHeight + "px";
        }
      });
    });
  }

  function initCollapsibleFooterOnMobile() {
    document.querySelectorAll(".footer-col-toggle").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (window.innerWidth > 640) return;
        var col = btn.closest(".footer-col");
        if (!col) return;
        var open = col.classList.toggle("is-expanded");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });
  }

  function initBackToTop() {
    var btn = document.getElementById("back-to-top");
    if (!btn) return;
    var toggleBtn = function () {
      btn.classList.toggle("is-visible", window.scrollY > 420);
    };
    toggleBtn();
    window.addEventListener("scroll", toggleBtn, { passive: true });
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function initRevealAnimations() {
    var els = document.querySelectorAll("[data-reveal]");
    if (!els.length) return;
    if (
      (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) ||
      !("IntersectionObserver" in window)
    ) {
      els.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var sweepVisible = function () {
      var threshold = (window.innerHeight || 900) + 180;
      els.forEach(function (el) {
        if (el.classList.contains("is-visible")) return;
        var rect = el.getBoundingClientRect();
        if (rect.top <= threshold) {
          el.classList.add("is-visible");
        }
      });
    };

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "150px 0px 150px 0px" }
    );
    els.forEach(function (el) { io.observe(el); });
    window.addEventListener("scroll", sweepVisible, { passive: true });
    sweepVisible();
  }

  function initWorkVideos() {
    var videos = document.querySelectorAll("video.work-video");
    if (!videos.length) return;
    videos.forEach(function (vid) {
      vid.muted = true;
      vid.defaultMuted = true;
      vid.volume = 0;
      vid.addEventListener("volumechange", function () {
        if (!vid.muted || vid.volume > 0) {
          vid.muted = true;
          vid.volume = 0;
        }
      });
      vid.addEventListener("play", function () {
        vid.muted = true;
        videos.forEach(function (other) {
          if (other !== vid && !other.paused) {
            other.pause();
          }
        });
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    hydrateVerifiedConfigUI();
    initHeaderNavigation();
    initFaqAccordions();
    initCollapsibleFooterOnMobile();
    initBackToTop();
    initRevealAnimations();
    initWorkVideos();
  });
})();
