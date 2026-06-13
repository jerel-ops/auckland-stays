/* ============================================================
   ONE-TIME EXPORT: js/properties.js  ->  data/properties.csv
                                          data/reviews.csv

   Run this once to generate spreadsheet seed files:
     node scripts/export-to-csv.js

   Import the two CSVs into Google Sheets as two tabs named
   "Properties" and "Reviews" (see CMS-GUIDE.md for the full
   walkthrough). After that, edit the Google Sheet — this
   script is not needed again unless you want to re-export.
   ============================================================ */

const fs = require("fs");
const path = require("path");
const PROPERTIES = require("../js/properties.js");

const LIST_SEP = " | ";

function csvField(value) {
  const s = value === null || value === undefined ? "" : String(value);
  if (/[",\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function toCsv(rows) {
  return rows.map((row) => row.map(csvField).join(",")).join("\r\n") + "\r\n";
}

const PROPERTY_COLUMNS = [
  "id", "name", "unit", "region", "area",
  "guests", "bedrooms", "beds", "bathrooms",
  "rating", "reviews", "tagline",
  "description", "amenities", "images", "highlights",
  "airbnbUrl", "status"
];

const propertyRows = [PROPERTY_COLUMNS];
const reviewRows = [["property_id", "author", "text"]];

PROPERTIES.forEach((p) => {
  propertyRows.push([
    p.id,
    p.name,
    p.unit || "",
    p.region,
    p.area,
    p.guests,
    p.bedrooms,
    p.beds,
    p.bathrooms,
    p.rating === null || p.rating === undefined ? "" : p.rating,
    p.reviews === null || p.reviews === undefined ? "" : p.reviews,
    p.tagline,
    (p.description || []).join("\n"),
    (p.amenities || []).join(LIST_SEP),
    (p.images || []).join(LIST_SEP),
    (p.highlights || []).join(LIST_SEP),
    p.airbnbUrl || "",
    p.status || "active"
  ]);

  (p.guestReviews || []).forEach((r) => {
    reviewRows.push([p.id, r.author, r.text]);
  });
});

const dataDir = path.join(__dirname, "..", "data");
fs.mkdirSync(dataDir, { recursive: true });
fs.writeFileSync(path.join(dataDir, "properties.csv"), toCsv(propertyRows));
fs.writeFileSync(path.join(dataDir, "reviews.csv"), toCsv(reviewRows));

console.log(`Wrote ${propertyRows.length - 1} properties to data/properties.csv`);
console.log(`Wrote ${reviewRows.length - 1} reviews to data/reviews.csv`);
