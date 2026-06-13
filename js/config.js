/* ============================================================
   SITE CONFIGURATION
   ============================================================
   Edit these values to control branding, contact details, and
   booking integration shown across the site. See CMS-GUIDE.md
   for more info.
   ============================================================ */

const SITE_CONFIG = {
  siteName: "Auckland Stays",
  tagline: "Boutique apartments in the heart of Auckland -- and beyond.",
  metaDescription:
    "A curated portfolio of boutique short-stay apartments in " +
    "Auckland CBD. Browse our properties and " +
    "book directly.",

  // Contact details used for the enquiry form & footer
  contactEmail: "host@aucklandstays.com",
  contactPhone: "", // optional, leave blank to hide

  // Footer text
  footerNote: "Direct bookings get our best rates -- no platform fees.",

  // Hero section (homepage)
  heroEyebrow: "Auckland CBD",
  heroHeading: "Stay somewhere with character",
  heroSubheading:
    "A handpicked collection of boutique apartments across " +
    "Auckland's CBD. " +
    "Book direct for the best rates, paid securely online.",

  // Used as the hero background photo. Swap for any image URL or local path.
  heroImage:
    "https://a0.muscache.com/im/pictures/4bf55809-69e7-442b-b435-7bedd2ce541a.jpg?im_w=1920",

  /* ----------------------------------------------------------
     HOSPITABLE DIRECT BOOKING
     ----------------------------------------------------------
     Once you've enabled "Direct" on your Hospitable account and
     created a Direct Booking Site / Widget, set enabled to true
     and paste the snippet Hospitable gives you into
     hospitable.embedSnippet below (Settings, Direct,
     Website Widgets in Hospitable). See CMS-GUIDE.md, section 5.
     ---------------------------------------------------------- */
  hospitable: {
    enabled: false,
    // Paste the <script> + <div> embed snippet from Hospitable here.
    // Leave blank until you've set up Direct in Hospitable.
    embedSnippet: ""
  }
};

if (typeof module !== "undefined") module.exports = SITE_CONFIG;
