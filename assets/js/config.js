/**
 * Centralized Company Configuration — Prathmesh Cargo Packers & Movers
 * ---------------------------------------------------------------------
 * Update verified owner details here once confirmed.
 * Unverified contact fields (email, WhatsApp, social links, reviews, domain,
 * insurance confirmation) stay disabled until confirmed by the business owner.
 */
(function (global) {
  "use strict";

  var SITE_CONFIG = {
    company: {
      name: "Prathmesh Cargo Packers & Movers",
      shortName: "Prathmesh Cargo",
      tagline:
        "Reliable, Safe & Professional Relocation Services for Home, Office, Vehicle and More Across India.",
      serviceCoverage: "All India",
      copyrightYear: 2026,
      developerCredit: {
        name: "Websirg",
        url: "https://www.websirg.com/"
      }
    },

    contact: {
      primaryPhoneDisplay: "+91 9930927832",
      primaryPhoneHref: "tel:+919930927832",
      secondaryPhoneDisplay: "+91 8850392009",
      secondaryPhoneHref: "tel:+918850392009",

      // Office location verified from company signage & project brief
      address:
        "Krishna Apartment, Shop No. 15, Sector 12A, Plot No. 1, Koparkhairane, Navi Mumbai, Maharashtra – 400709.",
      shortAddress:
        "Shop No. 15, Sector 12A, Koparkhairane, Navi Mumbai – 400709",
      mapQuery:
        "Krishna Apartment, Shop No. 15, Sector 12A, Plot No. 1, Koparkhairane, Navi Mumbai, Maharashtra 400709",
      googleMapsEmbedUrl:
        "https://maps.google.com/maps?q=Krishna+Apartment,+Sector+12A,+Koparkhairane,+Navi+Mumbai,+Maharashtra+400709&t=&z=16&ie=UTF8&iwloc=&output=embed",

      // Pending owner confirmation — leave empty/false until confirmed
      email: "",
      emailVerified: false,

      // Confirmed primary WhatsApp number (+91 9930927832)
      whatsappNumber: "919930927832",
      whatsappEnabled: true
    },

    features: {
      // Section 8: Keep disabled until genuine approved customer reviews are provided
      reviewsEnabled: false,
      // Only enable insurance highlights once owner confirms transit coverage terms
      insuranceConfirmed: false,
      // Optional Google Maps Places JS API key (keep empty if using manual + datalist fallback)
      googlePlacesApiKey: "",
      // Set confirmed domain (e.g. "https://prathmeshcargomovers.com") once live
      canonicalBaseUrl: ""
    },

    // Verified social URLs only — leave blank until confirmed
    socialLinks: {
      facebook: "",
      instagram: "",
      youtube: "",
      linkedin: ""
    },

    // Enquiry lead submission backend endpoint (Hostinger PHP compatible)
    forms: {
      enquiryEndpoint: "api/submit-enquiry.php",
      whatsappOpenOnSubmit: true,
      minLoadingMs: 350,
      duplicateWindowMs: 15000
    },

    // Confirmed Navi Mumbai & Pan-India coverage areas
    serviceAreas: [
      "Koparkhairane",
      "Vashi",
      "Ghansoli",
      "Airoli",
      "Nerul",
      "Sanpada",
      "Belapur",
      "Kharghar",
      "Panvel",
      "Kamothe",
      "Ulwe",
      "Taloja",
      "Navi Mumbai"
    ],

    // Genuine approved reviews array (populate only with verified customer reviews)
    reviews: []
  };

  global.PRATHMESH_CONFIG = SITE_CONFIG;
})(window);
