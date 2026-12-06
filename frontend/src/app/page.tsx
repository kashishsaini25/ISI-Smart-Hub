type Product = {
  id: number;
  name: string;
  category: string;
  size: string | null;
  unit: string;
  description: string | null;
  image_url: string | null;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";
const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";

async function getProducts(): Promise<Product[]> {
  const res = await fetch(`${API_URL}/products`, { cache: "no-store" });
  if (!res.ok) throw new Error("Could not load products");
  return res.json();
}

function whatsappLink(product: Product) {
  const sizeText = product.size ? ` (${product.size})` : "";
  const message =
    `Hi ISI, please share the rate for ${product.name}${sizeText}.\n` +
    `Quantity needed: `;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export default async function Home() {
  const products = await getProducts();

  return (
    <main className="min-h-screen bg-stone-50 text-stone-900">
      {/* Header */}
      <header className="bg-stone-900 text-white">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <p className="text-sm uppercase tracking-widest text-amber-400">
            ISI
          </p>
          <h1 className="mt-2 text-4xl font-bold">Indian Silicon Industry</h1>
          <p className="mt-3 max-w-xl text-stone-300">
            500+ paver, tile and 3D wall panel mould designs, tile and paver making
            machines, iron oxide colours and construction chemicals – everything for
            your tile business. 25 years of experience.
          </p>
          <p className="mt-4 text-sm text-amber-300">
            Wholesale rates depend on quantity. Message us on WhatsApp for the best rate.
          </p>
        </div>
      </header>

      {/* Product grid */}
      <section className="mx-auto max-w-6xl px-6 py-10">
        <h2 className="text-2xl font-semibold">Our Products</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <article
              key={product.id}
              className="flex flex-col rounded-xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <span className="w-fit rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
                {product.category}
              </span>
              <h3 className="mt-3 text-lg font-semibold">{product.name}</h3>
              {product.size && (
                <p className="text-sm text-stone-500">Size: {product.size}</p>
              )}
              {product.description && (
                <p className="mt-2 flex-1 text-sm text-stone-600">{product.description}</p>
              )}
              <a
                href={whatsappLink(product)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 rounded-lg bg-green-600 px-4 py-2 text-center font-medium text-white hover:bg-green-700"
              >
                Get rate on WhatsApp
              </a>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}