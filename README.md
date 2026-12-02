# Prathmesh Cargo Packers & Movers — Website

Multi-page responsive relocation website for **Prathmesh Cargo Packers & Movers** (Koparkhairane, Navi Mumbai — Service Coverage: All India).

## Verified Business Details (`assets/js/config.js`)
- **Company:** Prathmesh Cargo Packers & Movers
- **Phones:** `+91 9930927832`, `+91 8850392009`
- **Office Address:** Krishna Apartment, Shop No. 15, Sector 12A, Plot No. 1, Koparkhairane, Navi Mumbai, Maharashtra – 400709.
- **Coverage:** All India

## Pending Owner Confirmations (Before Production Launch)
1. **Verified Business Email:** Update `contact.email` & `contact.emailVerified = true` in `assets/js/config.js`, and set `email_configured = true` + `recipient_email` in `api/config.php`.
2. **Active WhatsApp Number:** Confirm active number and set `contact.whatsappNumber` & `contact.whatsappEnabled = true` in `assets/js/config.js`.
3. **Live Domain / Canonical URL:** Set `features.canonicalBaseUrl` in `assets/js/config.js` and update `sitemap.xml` / `robots.txt` URLs once domain is live.
4. **Customer Reviews:** Keep `features.reviewsEnabled = false` until genuine customer reviews are approved by the owner and added to `reviews` in `assets/js/config.js`.
5. **Transit Insurance & Legal Policies:** Review `privacy.html`, `terms.html`, `refund.html` and set `features.insuranceConfirmed = true` only if transit insurance terms are formally offered.
6. **Optional Google Places Autocomplete:** Add restricted Google Places JS API key to `features.googlePlacesApiKey` if desired (manual entry + Indian cities datalist fallback works out of the box).
7. **Company Videos (Optional):** Place muted-ready `.mp4`/`.webm` clips and posters in `assets/videos/` and embed them in `gallery.html`.

## Local Preview (with PHP Enquiry Backend)
```bash
php -S 127.0.0.1:8088
```
Open `http://127.0.0.1:8088/index.html`.
