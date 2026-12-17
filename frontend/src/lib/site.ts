export type Product = {
  id: number;
  name: string;
  code: string | null;
  category: string;
  category_slug: string | null;
  size: string | null;
  unit: string;
  description: string | null;
  image_url: string | null;
};

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";
export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";

// The website's main address. Change it when the domain indiansiliconindustry.com is bought.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://isi-smart-hub-opal.vercel.app";

export const PHONES = ["97975 40063", "90708 56232", "94196 15254"];
export const INSTAGRAM_URL = "https://www.instagram.com/indian_silicon_industry/";
// If one is left empty "", its icon is hidden on the website.
export const FACEBOOK_URL = "https://www.facebook.com/share/1DHYEHxic3/";
export const EMAIL = "indiansiliconindustry@gmail.com";

// Category cards: slug must match the folder names used for products
export const CATEGORIES = [
  { slug: "3d-wall-panels", label: "3D Wall Panels", cover: "/images/categories/3D-wall-panels.jpg" },
  { slug: "indoor-tiles", label: "Indoor Tiles", cover: "/images/categories/indoor-tiles.jpg" },
  { slug: "outdoor-tiles", label: "Outdoor Tiles", cover: "/images/categories/outdoor-tiles.jpg" },
  { slug: "parking-tiles", label: "Parking Tiles", cover: "/images/categories/parking-tiles.jpg" },
  { slug: "ceiling-tiles", label: "Ceiling Tiles", cover: "/images/categories/ceiling-tiles.jpg" },
  { slug: "sandstone-tiles", label: "Sandstone Tiles", cover: "/images/categories/sandstone-tiles.jpg" },
  { slug: "moulds", label: "Moulds", cover: "/images/categories/moulds.jpg" },
  { slug: "tile-machines", label: "Tile Machines", cover: "/images/categories/tile-machines.jpg" },
  { slug: "oxide-colours", label: "Oxide Colours", cover: "/images/categories/oxide-colours.jpg" },
  { slug: "construction-chemicals", label: "Construction Chemicals", cover: "/images/categories/construction-chemicals.jpg" },
];

export function whatsappLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function productEnquiryLink(product: Product) {
  const size = product.size ? ` (${product.size})` : "";
  return whatsappLink(`Hi ISI, please share the rate for ${product.name}${size}.\nQuantity needed: `);
}

export const GENERAL_ENQUIRY_LINK = whatsappLink(
  "Hi ISI, I would like to know more about your products."
);