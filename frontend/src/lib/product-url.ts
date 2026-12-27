import type { Product } from "@/lib/site";

// Turns "WP-07 Flower Panel" into "wp-07-flower-panel"
function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Address part for one product, e.g. "wp-07-flower-panel-12" (the number at the end is its id)
export function productSlug(product: Product) {
  const words = product.code ? `${product.code} ${product.name}` : product.name;
  return `${slugify(words) || "product"}-${product.id}`;
}

// Full path, e.g. "/products/3d-wall-panels/wp-07-flower-panel-12"
export function productPath(product: Product) {
  return product.category_slug ? `/products/${product.category_slug}/${productSlug(product)}` : null;
}

// Reads the id back from the end of the address
export function idFromSlug(slug: string) {
  const id = Number(slug.split("-").pop());
  return Number.isInteger(id) && id > 0 ? id : null;
}