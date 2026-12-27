// Business details used on the About and Contact pages and for Google.
// Change anything here and it updates everywhere.

export const ADDRESS = {
  label: "Main office & factory",
  street: "Nagbani, Machliyan, Akhnoor Road",
  city: "Jammu",
  region: "Jammu & Kashmir",
  postalCode: "", // add the 6-digit PIN code here, e.g. "181122"
  country: "IN",
};

export const ADDRESS_LINE = [ADDRESS.street, ADDRESS.city, ADDRESS.region, ADDRESS.postalCode]
  .filter(Boolean)
  .join(", ");

const mapQuery = encodeURIComponent(`Indian Silicon Industry, ${ADDRESS_LINE}`);
export const MAPS_LINK = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
export const MAP_EMBED = `https://maps.google.com/maps?q=${encodeURIComponent(ADDRESS_LINE)}&z=14&output=embed`;

export const YEARS = "25+";
export const DELIVERY = "Pan-India delivery";

// Brands whose products we sell
export const BRANDS = [
  { name: "LANXESS", what: "Oxide colours" },
  { name: "Sika", what: "Construction chemicals" },
  { name: "Asian Paints", what: "Construction chemicals" },
  { name: "Pidilite", what: "Construction chemicals" },
  { name: "Keaterra", what: "Concrete chemicals" },
];