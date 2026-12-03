/**
 * Enquiry Form Validation, Autocomplete Fallback, Duplicate Guard & Submission
 * Strictly obeys:
 *  - Indian 10-digit mobile validation
 *  - Required fields + moving date validation (>= today)
 *  - Privacy consent required
 *  - Honeypot spam protection
 *  - Never displays fake success if backend fails or returns non-JSON/error
 */
(function () {
  "use strict";

  var CONFIG = window.PRATHMESH_CONFIG || {};
  var recentSubmissions = new Map();

  function getBasePrefix() {
    return document.documentElement.getAttribute("data-base") || ".";
  }

  function normalizeIndianMobile(raw) {
    return String(raw || "").replace(/\D/g, "");
  }

  function getTodayISO() {
    var d = new Date();
    var yyyy = d.getFullYear();
    var mm = String(d.getMonth() + 1).padStart(2, "0");
    var dd = String(d.getDate()).padStart(2, "0");
    return yyyy + "-" + mm + "-" + dd;
  }

  function populateDateMinimums() {
    var today = getTodayISO();
    document.querySelectorAll('input[name="moving_date"]').forEach(function (inp) {
      inp.setAttribute("min", today);
      inp.addEventListener("focus", function () {
        if (inp.type !== "date") {
          inp.type = "date";
          inp.setAttribute("min", today);
        }
      });
      inp.addEventListener("blur", function () {
        if (!inp.value && inp.getAttribute("data-date-placeholder")) {
          inp.type = "text";
        }
      });
    });
  }

  function ensureCityDatalist() {
    if (document.getElementById("indian-cities-datalist")) return;
    var cities = [
      "Koparkhairane, Navi Mumbai",
      "Vashi, Navi Mumbai",
      "Ghansoli, Navi Mumbai",
      "Airoli, Navi Mumbai",
      "Nerul, Navi Mumbai",
      "Sanpada, Navi Mumbai",
      "Belapur CBD, Navi Mumbai",
      "Kharghar, Navi Mumbai",
      "Panvel, Navi Mumbai",
      "Kamothe, Navi Mumbai",
      "Ulwe, Navi Mumbai",
      "Taloja, Navi Mumbai",
      "Thane, Maharashtra",
      "Mumbai, Maharashtra",
      "Pune, Maharashtra",
      "Nashik, Maharashtra",
      "Nagpur, Maharashtra",
      "Bengaluru, Karnataka",
      "Hyderabad, Telangana",
      "Chennai, Tamil Nadu",
      "Ahmedabad, Gujarat",
      "Surat, Gujarat",
      "Vadodara, Gujarat",
      "New Delhi, Delhi",
      "Gurugram, Haryana",
      "Noida, Uttar Pradesh",
      "Jaipur, Rajasthan",
      "Indore, Madhya Pradesh",
      "Kolkata, West Bengal",
      "Kochi, Kerala",
      "Chandigarh"
    ];
    var dl = document.createElement("datalist");
    dl.id = "indian-cities-datalist";
    cities.forEach(function (city) {
      var opt = document.createElement("option");
      opt.value = city;
      dl.appendChild(opt);
    });
    document.body.appendChild(dl);

    document.querySelectorAll('input[data-location-input="true"]').forEach(function (inp) {
      inp.setAttribute("list", "indian-cities-datalist");
    });
  }

  function initGooglePlacesIfConfigured() {
    var key = CONFIG.features && CONFIG.features.googlePlacesApiKey;
    if (!key) return;
    if (window.google && window.google.maps && window.google.maps.places) {
      attachPlacesToInputs();
      return;
    }
    var script = document.createElement("script");
    script.src =
      "https://maps.googleapis.com/maps/api/js?key=" +
      encodeURIComponent(key) +
      "&libraries=places&callback=__prathmeshInitPlaces";
    script.async = true;
    script.defer = true;
    window.__prathmeshInitPlaces = attachPlacesToInputs;
    document.head.appendChild(script);
  }

  function attachPlacesToInputs() {
    if (!(window.google && window.google.maps && window.google.maps.places)) return;
    document.querySelectorAll('input[data-location-input="true"]').forEach(function (inp) {
      new window.google.maps.places.Autocomplete(inp, {
        types: ["(regions)"],
        componentRestrictions: { country: "in" }
      });
    });
  }

  function setFieldError(fieldWrap, msg) {
    if (!fieldWrap) return;
    var err = fieldWrap.querySelector(".field-error");
    var input = fieldWrap.querySelector("input, select, textarea");
    if (msg) {
      fieldWrap.classList.add("has-error");
      if (input) input.setAttribute("aria-invalid", "true");
      if (err) err.textContent = msg;
    } else {
      fieldWrap.classList.remove("has-error");
      if (input) input.removeAttribute("aria-invalid");
      if (err) err.textContent = "";
    }
  }

  function validateForm(form) {
    var formType = form.getAttribute("data-form-type") || "quote";
    var valid = true;
    var values = {};

    var checkField = function (name, fn) {
      var el = form.elements[name];
      if (!el) return;
      var wrap = el.closest(".form-field, .form-consent");
      var val = el.type === "checkbox" ? el.checked : String(el.value || "").trim();
      values[name] = val;
      var errMsg = fn(val, el);
      setFieldError(wrap, errMsg);
      if (errMsg) valid = false;
    };

    checkField("full_name", function (v) {
      if (v.length < 2) return "Please enter your full name (at least 2 characters).";
      if (!/^[a-zA-Z.\s'-]{2,100}$/.test(v)) return "Please enter a valid name.";
      return "";
    });

    checkField("mobile", function (v) {
      var clean = normalizeIndianMobile(v);
      if (!/^[6-9]\d{9}$/.test(clean)) {
        return "Mobile number must be exactly 10 digits starting with 6, 7, 8, or 9.";
      }
      values.mobile = clean;
      return "";
    });

    if (form.elements.email) {
      checkField("email", function (v) {
        if (!v) return "";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
          return "Please enter a valid email address.";
        }
        return "";
      });
    }

    if (formType === "quote") {
      checkField("moving_from", function (v) {
        return v.length < 2 ? "Please enter your pickup location." : "";
      });
      checkField("moving_to", function (v) {
        return v.length < 2 ? "Please enter your destination city/area." : "";
      });
      checkField("moving_date", function (v) {
        if (!v) return "Please select your preferred moving date.";
        if (v < getTodayISO()) return "Moving date cannot be earlier than today.";
        return "";
      });
      checkField("move_type", function (v) {
        return !v ? "Please select the type of move." : "";
      });
    } else {
      checkField("move_type", function (v) {
        return !v ? "Please select the required service." : "";
      });
      checkField("message", function (v) {
        return v.length < 5 ? "Please enter a brief message about your enquiry." : "";
      });
    }

    checkField("privacy_consent", function (v) {
      return !v ? "Please confirm privacy consent before submitting." : "";
    });

    return { valid: valid, values: values };
  }

  function showFormStatus(form, type, html) {
    var box = form.querySelector(".form-status");
    if (!box) return;
    box.className = "form-status is-" + type;
    box.innerHTML = html;
    box.hidden = false;
  }

  function buildWhatsappUrl(values) {
    if (!(CONFIG.contact && CONFIG.contact.whatsappEnabled && CONFIG.contact.whatsappNumber)) {
      return "";
    }
    var num = String(CONFIG.contact.whatsappNumber).replace(/\D/g, "");
    var text = [
      "Hello Prathmesh Cargo Packers & Movers,",
      "*New Relocation Enquiry Details:*",
      "• Full Name: " + (values.full_name || ""),
      "• Mobile Number: +91 " + (values.mobile || ""),
      values.email ? "• Email: " + values.email : "",
      values.move_type ? "• Service / Type of Move: " + values.move_type : "",
      values.moving_from ? "• Moving From: " + values.moving_from : "",
      values.moving_to ? "• Moving To: " + values.moving_to : "",
      values.moving_date ? "• Preferred Moving Date: " + values.moving_date : "",
      values.message ? "• Message: " + values.message : ""
    ]
      .filter(Boolean)
      .join("\n");
    return "https://wa.me/" + num + "?text=" + encodeURIComponent(text);
  }

  function openWhatsappWindow(waUrl) {
    if (!waUrl) return false;
    try {
      var popup = window.open(waUrl, "_blank");
      if (popup) {
        try { popup.opener = null; } catch (e) {}
        return true;
      }
    } catch (e) {}
    return false;
  }

  function bindEnquiryForms() {
    populateDateMinimums();
    ensureCityDatalist();
    initGooglePlacesIfConfigured();

    document.querySelectorAll("form.enquiry-form").forEach(function (form) {
      // Pre-select move type if page defines default
      var preselect = form.getAttribute("data-default-service");
      if (preselect && form.elements.move_type && !form.elements.move_type.value) {
        form.elements.move_type.value = preselect;
      }

      // Strict live mobile sanitization: digits only, max 10, must start with 6/7/8/9
      form.addEventListener("input", function (e) {
        var target = e.target;
        var wrap = target.closest(".form-field, .form-consent");
        if (target && target.name === "mobile") {
          var digits = String(target.value || "").replace(/\D/g, "").slice(0, 10);
          if (target.value !== digits) {
            target.value = digits;
          }
          if (digits.length > 0 && !/^[6-9]/.test(digits)) {
            setFieldError(wrap, "Mobile number must start with 6, 7, 8, or 9.");
            return;
          }
        }
        if (wrap && wrap.classList.contains("has-error")) {
          setFieldError(wrap, "");
        }
      });

      form.addEventListener("submit", async function (e) {
        e.preventDefault();
        var statusBox = form.querySelector(".form-status");
        if (statusBox) statusBox.hidden = true;

        // Honeypot check
        var hp = form.elements.website_url;
        if (hp && hp.value.trim() !== "") {
          return;
        }

        var check = validateForm(form);
        if (!check.valid) {
          var firstErr = form.querySelector(".has-error input, .has-error select, .has-error textarea");
          if (firstErr) firstErr.focus();
          return;
        }

        // Duplicate client-side guard
        var sig = [
          check.values.mobile,
          check.values.move_type,
          check.values.moving_from || "",
          check.values.moving_to || ""
        ].join("|");
        var dupWin = (CONFIG.forms && CONFIG.forms.duplicateWindowMs) || 15000;
        var prevAt = recentSubmissions.get(sig) || 0;
        if (Date.now() - prevAt < dupWin) {
          showFormStatus(
            form,
            "warning",
            "<strong>Enquiry already sent:</strong> Please allow a few moments before submitting the same request again, or call <a href='tel:+919930927832'>+91 9930927832</a> directly."
          );
          return;
        }

        var waUrl = buildWhatsappUrl(check.values);
        var shouldOpenWa = !(CONFIG.forms && CONFIG.forms.whatsappOpenOnSubmit === false);
        var waOpened = false;
        if (shouldOpenWa && waUrl) {
          // Open WhatsApp synchronously within submit user gesture so popup blockers do not block it
          waOpened = openWhatsappWindow(waUrl);
        }

        var btn = form.querySelector('button[type="submit"]');
        var btnOrigHtml = btn ? btn.innerHTML : "";
        if (btn) {
          btn.disabled = true;
          btn.classList.add("is-loading");
          btn.innerHTML =
            '<span class="btn-spinner" aria-hidden="true"></span><span>Submitting Enquiry...</span>';
        }

        var payload = {
          form_type: form.getAttribute("data-form-type") || "quote",
          full_name: check.values.full_name,
          mobile: check.values.mobile,
          email: check.values.email || "",
          moving_from: check.values.moving_from || "",
          moving_to: check.values.moving_to || "",
          moving_date: check.values.moving_date || "",
          move_type: check.values.move_type || "",
          message: check.values.message || "",
          privacy_consent: Boolean(check.values.privacy_consent),
          website_url: "",
          page_source: window.location.pathname
        };

        var endpointRel = (CONFIG.forms && CONFIG.forms.enquiryEndpoint) || "api/submit-enquiry.php";
        var base = getBasePrefix();
        var endpointUrl =
          /^https?:\/\//i.test(endpointRel) || endpointRel.indexOf("/") === 0
            ? endpointRel
            : base.replace(/\/$/, "") + "/" + endpointRel;

        var waBtnHtml = waUrl
          ? '<div class="status-phone-actions"><a href="' +
            waUrl +
            '" target="_blank" rel="noopener noreferrer">Open WhatsApp with Details (+91 9930927832)</a></div>'
          : "";

        try {
          var response = await fetch(endpointUrl, {
            method: "POST",
            keepalive: true,
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json"
            },
            body: JSON.stringify(payload)
          });

          var text = await response.text();
          var data = null;
          try {
            data = JSON.parse(text);
          } catch (parseErr) {
            data = null;
          }

          if (response.ok && data && data.success === true) {
            recentSubmissions.set(sig, Date.now());
            showFormStatus(
              form,
              "success",
              "<strong>Enquiry Received (" +
                (data.reference_id || "Confirmed") +
                "):</strong> " +
                (data.message || "Our team will reach out shortly.") +
                (waOpened
                  ? " WhatsApp has also been opened with your complete details."
                  : "") +
                waBtnHtml
            );
            form.reset();
            populateDateMinimums();
          } else if (
            form.hasAttribute("data-netlify") &&
            (response.status === 404 || response.status === 405 || (response.ok && !data)) &&
            (window.location.hostname.indexOf("netlify") !== -1 || response.headers.get("x-nf-request-id"))
          ) {
            var nfParams = new URLSearchParams();
            nfParams.append("form-name", form.getAttribute("name") || "quote-enquiry");
            Object.keys(payload).forEach(function (k) {
              nfParams.append(k, String(payload[k]));
            });
            var nfRes = await fetch("/", {
              method: "POST",
              keepalive: true,
              headers: { "Content-Type": "application/x-www-form-urlencoded" },
              body: nfParams.toString()
            });
            if (nfRes.ok) {
              recentSubmissions.set(sig, Date.now());
              showFormStatus(
                form,
                "success",
                "<strong>Enquiry Received:</strong> Your moving enquiry has been transmitted" +
                  (waOpened
                    ? " and WhatsApp has opened with your full details."
                    : ". Tap below to open WhatsApp with your details:") +
                  waBtnHtml
              );
              form.reset();
              populateDateMinimums();
            } else {
              throw new Error("Netlify submission failed");
            }
          } else if (waUrl && (response.status === 404 || response.status === 405 || !data)) {
            // Pure static preview without PHP/Netlify: WhatsApp is the active enquiry channel
            recentSubmissions.set(sig, Date.now());
            if (!waOpened) {
              // Redirect directly as fallback if browser blocked new-tab popup
              window.location.href = waUrl;
            }
            showFormStatus(
              form,
              "success",
              "<strong>Opening WhatsApp (+91 9930927832):</strong> Your complete enquiry details are pre-filled in WhatsApp. Please tap <em>Send</em> in WhatsApp to finish." +
                waBtnHtml
            );
            form.reset();
            populateDateMinimums();
          } else {
            if (data && data.fields) {
              Object.keys(data.fields).forEach(function (fieldKey) {
                var el = form.elements[fieldKey];
                if (el) {
                  setFieldError(el.closest(".form-field, .form-consent"), data.fields[fieldKey]);
                }
              });
            }
            var errText =
              (data && data.error) ||
              "Could not verify online submission. Please open WhatsApp or call our team directly:";
            showFormStatus(
              form,
              "error",
              "<strong>Submission Issue:</strong> " +
                errText +
                '<div class="status-phone-actions"><a href="tel:+919930927832">Call +91 9930927832</a><a href="tel:+918850392009">Call +91 8850392009</a></div>' +
                waBtnHtml
            );
          }
        } catch (networkErr) {
          if (waUrl) {
            if (!waOpened) {
              window.location.href = waUrl;
            }
            showFormStatus(
              form,
              "success",
              "<strong>Opening WhatsApp (+91 9930927832):</strong> Your enquiry details are ready in WhatsApp. Please tap <em>Send</em> in WhatsApp." +
                waBtnHtml
            );
          } else {
            showFormStatus(
              form,
              "error",
              '<strong>Connection issue:</strong> Please call <a href="tel:+919930927832">+91 9930927832</a> or <a href="tel:+918850392009">+91 8850392009</a> directly.'
            );
          }
        } finally {
          if (btn) {
            btn.disabled = false;
            btn.classList.remove("is-loading");
            btn.innerHTML = btnOrigHtml;
          }
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", bindEnquiryForms);
})();
