// Guide articles for Google (you can edit any text here later)
// Each guide gets its own page at /guides/<slug>

export type GuideSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

export type Guide = {
  slug: string;
  emoji: string;
  title: string; // page title and Google result title (keep under 60 letters)
  description: string; // grey text under the Google result (about 150 letters)
  intro: string;
  readMinutes: number;
  updated: string; // YYYY-MM-DD, change it when you edit the guide
  sections: GuideSection[];
  related: { label: string; href: string }[]; // links to product pages
};

export const GUIDES: Guide[] = [
  {
    slug: "how-to-start-paver-tile-business",
    emoji: "🏭",
    title: "How to Start a Paver Tile Business: Step-by-Step Guide",
    description:
      "A simple guide to starting a paver tile and paver block business: space, machines, moulds, raw materials, the making process and selling tips.",
    intro:
      "Paver tiles are used in homes, parks, footpaths, parking areas and factories, so the demand is steady in both cities and villages. The good part is that you can start small and grow step by step. This guide explains what you need and how the work is done.",
    readMinutes: 5,
    updated: "2026-12-24",
    sections: [
      {
        heading: "1. Decide what you will make",
        paragraphs: [
          "Start with the products people around you already buy. Visit local builders, contractors and hardware shops and ask which designs and sizes sell the most.",
        ],
        bullets: [
          "Outdoor paver tiles for driveways, footpaths and gardens",
          "Heavy parking tiles for vehicles",
          "Indoor and ceiling tiles for decoration",
          "3D wall panels for modern walls and front elevations",
        ],
      },
      {
        heading: "2. Space you need",
        paragraphs: [
          "You need a covered area for mixing and filling moulds, an open or shaded area where tiles can dry and cure, a water supply, and space to stack finished tiles. Keep the floor level and clean so tiles come out flat.",
        ],
      },
      {
        heading: "3. Machines and tools",
        bullets: [
          "Concrete mixer: mixes the material evenly",
          "Vibration table: removes air bubbles so tiles are strong and smooth",
          "Moulds: decide the design, size and finish of every tile",
          "Basic tools: buckets, trowels, wheelbarrow, measuring containers",
        ],
      },
      {
        heading: "4. Raw materials",
        bullets: [
          "Cement",
          "Sand or stone dust and small aggregate (grit)",
          "Water",
          "Oxide colours for red, yellow, black, green and other shades",
          "Mould release oil and construction chemicals that improve strength and finish",
        ],
      },
      {
        heading: "5. How tiles are made",
        bullets: [
          "Oil the moulds lightly so tiles come out easily",
          "Mix the material and colour in the mixer to an even, workable mix",
          "Fill the moulds and place them on the vibration table until air bubbles stop rising",
          "Leave the filled moulds to set, usually overnight",
          "Take the tiles out of the moulds carefully (many makers dip plastic moulds in warm water to loosen them)",
          "Cure the tiles with water for several days; longer curing gives stronger tiles",
          "Stack the tiles neatly and keep them ready for delivery",
        ],
      },
      {
        heading: "6. How many moulds to buy",
        paragraphs: [
          "Each mould usually makes one tile per day, because the tile stays in the mould until it sets. So the number of moulds decides how many tiles you can make every day. Start with a few popular designs in good quantity instead of many designs in small quantity.",
        ],
      },
      {
        heading: "7. Quality and selling tips",
        bullets: [
          "Keep the mix the same every day so colour and strength stay the same",
          "Clean the moulds after every use so the design stays sharp",
          "Make sample tiles of each design to show customers",
          "Share photos and videos on WhatsApp and Instagram",
          "Build long-term relations with builders, contractors and shops",
        ],
      },
    ],
    related: [
      { label: "Paver & tile moulds", href: "/products/moulds" },
      { label: "Tile making machines", href: "/products/tile-machines" },
      { label: "Oxide colours", href: "/products/oxide-colours" },
      { label: "Construction chemicals", href: "/products/construction-chemicals" },
    ],
  },
  {
    slug: "how-to-choose-tile-moulds",
    emoji: "🧩",
    title: "How to Choose the Right Paver & Wall Panel Moulds",
    description:
      "What to check before buying paver tile, parking tile and 3D wall panel moulds: design demand, size, finish, quantity and how to make moulds last longer.",
    intro:
      "Your moulds decide how your tiles look and how many you can make, so choosing them well is one of the most important decisions in a tile business. Here is what to check before you buy.",
    readMinutes: 4,
    updated: "2026-12-24",
    sections: [
      {
        heading: "1. Pick designs that sell in your area",
        paragraphs: [
          "Look at the tiles used in new houses, shops and roads near you. Simple, popular designs sell every day, while special designs help you stand out. A mix of both works well.",
        ],
      },
      {
        heading: "2. Match the size and thickness to the use",
        bullets: [
          "Footpaths, gardens and home driveways: regular paver tiles",
          "Parking areas and heavy vehicles: thicker, stronger parking tiles",
          "Walls and front elevations: 3D wall panels",
          "Indoor floors and ceilings: indoor and ceiling tiles",
        ],
      },
      {
        heading: "3. Check the mould finish",
        paragraphs: [
          "The surface of the mould is copied onto every tile. A smooth, glossy mould gives a shiny tile, and a textured mould gives a matt or stone-like tile. Check that the edges and design lines are sharp and the mould is not bent.",
        ],
      },
      {
        heading: "4. Plan the quantity",
        paragraphs: [
          "Each mould usually gives one tile per day. Work out how many tiles of each design you want to make daily and buy that many moulds of the design. You can add more designs as orders grow.",
        ],
      },
      {
        heading: "5. Make your moulds last longer",
        bullets: [
          "Apply a thin layer of release oil before every use",
          "Wash off cement after taking out the tile",
          "Do not hit the mould hard to remove a tile",
          "Store moulds flat, in shade and away from strong sun",
        ],
      },
      {
        heading: "6. Buy from a trusted supplier",
        paragraphs: [
          "A good supplier helps you choose designs, gives you matching oxide colours and chemicals, and is there when you need more moulds. Ask for photos or videos of real tiles made from the moulds before you order.",
        ],
      },
    ],
    related: [
      { label: "Paver & tile moulds", href: "/products/moulds" },
      { label: "3D wall panels", href: "/products/3d-wall-panels" },
      { label: "Parking tiles", href: "/products/parking-tiles" },
      { label: "Outdoor tiles", href: "/products/outdoor-tiles" },
    ],
  },
];

export function findGuide(slug: string) {
  return GUIDES.find((g) => g.slug === slug);
}