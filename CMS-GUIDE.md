# Auckland Stays — Content Management Guide

This site is plain HTML/CSS/JS — no server, database, or build step. All
your content lives in two files inside the `js/` folder. Edit those, save,
refresh the page, and your changes are live (once re-uploaded to your host).

```
├── index.html          ← homepage (don't usually need to edit)
├── property.html        ← property detail page template (don't usually need to edit)
├── css/styles.css        ← visual design
├── js/
│   ├── config.js         ← site name, tagline, contact email
│   ├── properties.js      ← ALL your property listings — edit this often
│   └── main.js            ← page logic (don't edit unless changing behaviour)
└── CMS-GUIDE.md          ← this file
```

## 1. Editing site-wide info (`js/config.js`)

Open `js/config.js` in any text editor (Notepad, TextEdit, VS Code). Change
the values inside `SITE_CONFIG`:

- `siteName` — shown in the header/footer/logo
- `tagline` / `heroHeading` / `heroSubheading` — homepage hero text
- `contactEmail` — where booking enquiries are sent
- `footerNote` — small line of text in the footer

Save the file and refresh the browser to see changes.

## 2. Adding, editing, or removing a property (`js/properties.js`)

Every property is one `{ ... }` block inside the `PROPERTIES` array. To add
a new one, **copy an existing block** (including the `{` and `}` and the
comma after it), paste it just before the closing `];`, and edit the values.

```js
{
  id: "my-new-listing",            // unique, no spaces — used in the URL
  name: "Cozy 1BR Near the Beach",
  unit: "Unit 5B",
  region: "Auckland CBD",           // properties with the same region are grouped together
  area: "Ponsonby, Auckland",
  guests: 2,
  bedrooms: 1,
  beds: 1,
  bathrooms: 1,
  rating: 4.9,                      // set to null to hide the rating badge
  reviews: 12,
  tagline: "A short one-line hook shown on the homepage card.",
  description: [
    "First paragraph of the full description.",
    "Second paragraph.",
    "Third paragraph."
  ],
  amenities: [
    "High-speed WiFi", "Smart TV", "Self check-in", "Air conditioning"
  ],
  images: [
    "https://example.com/photo1.jpg",
    "https://example.com/photo2.jpg"
  ],
  airbnbUrl: "https://www.airbnb.co.nz/rooms/XXXXXXXXXX",
  status: "active"                  // or "coming-soon" to show a badge and hide it from booking
}
```

**To remove a property**, delete its whole `{ ... }` block (and the comma
that follows it).

**To reorder regions on the homepage**, reorder the property blocks —
regions appear in the order their first property appears.

### Where do the photos come from?

Right now every photo is "hot-linked" directly from Airbnb's image servers
(`a0.muscache.com`). This works because those images are publicly
accessible — but if Airbnb ever changes those URLs, the photos will break.

**To use your own photos instead:**
1. Save your photos into an `images/` folder next to `index.html` (e.g.
   `images/guardian-518-1.jpg`).
2. In `properties.js`, change the URL to a relative path:
   `"images/guardian-518-1.jpg"`.

The **first image** in the `images` array is used as the cover photo on
the homepage card and the large photo in the gallery.

## 3. Pulling new listings from Airbnb

There's no automatic sync yet (Airbnb doesn't offer a public API for this).
For each new listing:

1. Open the listing on Airbnb and copy its title, description, amenities,
   and the room URL (`airbnb.co.nz/rooms/XXXXXXXX`).
2. Right-click → "Open image in new tab" on each photo you want to use, and
   copy the image URL (or download and host your own — see above).
3. Paste everything into a new property block as shown in section 2.

## 4. Booking enquiries (fallback)

Each property page has a "Book now / Enquire" toggle. The **Enquire** tab
opens the visitor's email client with a pre-filled message addressed to
`contactEmail` in `config.js` — no backend required. This stays useful as a
backup even after online payment is connected (section 5).

**To upgrade to a real enquiry form** (so messages land in an inbox or
spreadsheet without opening the visitor's email app), connect the form to a
free service like [Formspree](https://formspree.io) or
[Netlify Forms](https://www.netlify.com/products/forms/):

- Formspree: replace the `<form>`'s behaviour in `js/main.js` with a
  `fetch()` POST to your Formspree endpoint.
- Netlify Forms: if you host on Netlify, add `data-netlify="true"` and a
  hidden `form-name` field to the form in `property.html`/`main.js` and
  Netlify will capture submissions automatically.

## 5. Connecting online payment + your Hospitable calendar

Because the portfolio is already managed in **Hospitable**, the most direct
path to "guests can pay upfront on the site, and the calendar updates
immediately" is Hospitable's own **Direct Booking** feature — it shares the
same unified calendar as your Airbnb/Booking.com listings, so a payment made
on your website instantly blocks those dates everywhere else. No separate
sync step needed.

**What to do in Hospitable:**

1. In Hospitable, go to **Direct** and turn it on for the properties you
   want to sell directly. There are two tiers:
   - **Direct Lite** — free direct booking site/requests, but **you take
     payment yourself** (e.g. bank transfer) — bookings still sync to the
     calendar.
   - **Direct Premium** (from $5/property/month + a per-booking fee, ~6% of
     the nightly rate + payment fees) — adds **built-in c