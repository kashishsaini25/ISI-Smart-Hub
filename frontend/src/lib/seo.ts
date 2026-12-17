// Text for each category page: what Google reads and what customers see.
// You can change any wording here later. Keep "title" short (under 60 letters)
// and "description" around 140–160 letters.

export type CategorySeo = {
  emoji: string;
  title: string; // shown in the browser tab and as the Google result title
  h1: string; // big heading on the page
  description: string; // the grey text under the Google result title
  intro: string; // paragraph under the heading
  points: string[]; // 3 short highlight chips
};

export const CATEGORY_SEO: Record<string, CategorySeo> = {
  "3d-wall-panels": {
    emoji: "🧱",
    title: "3D Wall Panel Moulds",
    h1: "3D Wall Panel Moulds",
    description:
      "3D wall panel moulds in many designs for elevation and interior walls. Browse ISI designs by code and get wholesale rates on WhatsApp.",
    intro:
      "Give walls depth and texture. Our 3D wall panel mould designs help you make panels for home elevations, feature walls, shops and offices. Every design has its own code, so ordering is simple.",
    points: ["Many 3D designs", "For elevation & interior walls", "Order by design code"],
  },
  "indoor-tiles": {
    emoji: "🏠",
    title: "Indoor Tile Moulds",
    h1: "Indoor Tile Moulds",
    description:
      "Indoor tile mould designs for floors and walls of homes, shops and offices. See every ISI design and get wholesale rates on WhatsApp.",
    intro:
      "Make neat, good-looking tiles for rooms, verandahs, shops and offices. Choose from our indoor tile mould designs and send us the design code to get your rate.",
    points: ["Designs for floors & walls", "Clean, modern patterns", "Wholesale rates"],
  },
  "outdoor-tiles": {
    emoji: "🌿",
    title: "Outdoor Tile & Paver Moulds",
    h1: "Outdoor Tile & Paver Moulds",
    description:
      "Outdoor tile and paver moulds for gardens, courtyards, footpaths and driveways. Browse ISI designs and get wholesale rates on WhatsApp.",
    intro:
      "Strong, good-looking outdoor tiles start with the right mould. Our outdoor designs suit gardens, courtyards, footpaths, terraces and driveways.",
    points: ["For gardens & pathways", "Many paver patterns", "Order by design code"],
  },
  "parking-tiles": {
    emoji: "🚗",
    title: "Parking Tile Moulds",
    h1: "Parking Tile Moulds",
    description:
      "Parking tile moulds for car parks, driveways and heavy-use areas. Browse ISI parking tile designs and get wholesale rates on WhatsApp.",
    intro:
      "Parking areas need tiles that look good and take daily load. Choose from our parking tile mould designs for homes, societies, showrooms and commercial parking.",
    points: ["For car parks & driveways", "Bold, grippy patterns", "Wholesale rates"],
  },
  "ceiling-tiles": {
    emoji: "✨",
    title: "Ceiling Tile Moulds",
    h1: "Ceiling Tile Moulds",
    description:
      "Ceiling tile mould designs for homes, halls, shops and offices. Browse decorative ISI ceiling designs and get wholesale rates on WhatsApp.",
    intro:
      "Decorative ceiling tiles make any room feel finished. Pick from our ceiling tile mould designs for homes, halls, shops and offices.",
    points: ["Decorative designs", "For homes & halls", "Order by design code"],
  },
  "sandstone-tiles": {
    emoji: "🪨",
    title: "Sandstone Tile Moulds",
    h1: "Sandstone Tile Moulds",
    description:
      "Sandstone-finish tile moulds that give a natural stone look. Browse ISI sandstone tile designs and get wholesale rates on WhatsApp.",
    intro:
      "Get the natural look of stone with sandstone-finish tiles. Our designs suit elevations, boundary walls, gardens and outdoor areas.",
    points: ["Natural stone look", "For walls & outdoor areas", "Wholesale rates"],
  },
  moulds: {
    emoji: "🧩",
    title: "Paver & Tile Moulds",
    h1: "Paver & Tile Moulds",
    description:
      "Paver and tile moulds in 500+ designs from Indian Silicon Industry (ISI). 25+ years of experience. Get wholesale rates on WhatsApp.",
    intro:
      "Moulds are the heart of every tile business. With 25+ years in this work, ISI offers a wide range of paver and tile mould designs to help you start or grow your production.",
    points: ["500+ designs", "25+ years of experience", "Wholesale rates"],
  },
  "tile-machines": {
    emoji: "⚙️",
    title: "Tile Making Machines",
    h1: "Tile Making Machines",
    description:
      "Tile and paver making machines for your production unit. Talk to Indian Silicon Industry (ISI) on WhatsApp for the right machine and rate.",
    intro:
      "Starting or expanding a tile unit? We help you choose the right machines for your production, along with the moulds and colours you need.",
    points: ["For new & growing units", "Help choosing the right machine", "Complete setups"],
  },
  "oxide-colours": {
    emoji: "🎨",
    title: "Oxide Colours for Tiles",
    h1: "Oxide Colours for Tiles & Pavers",
    description:
      "Oxide colours for paver blocks and tiles from Indian Silicon Industry (ISI). Ask for shades and wholesale rates on WhatsApp.",
    intro:
      "Rich, even colour makes tiles sell. We supply oxide colours for paver blocks, tiles and wall panels. Message us with the shade you need.",
    points: ["Colours for tiles & pavers", "Many shades", "Wholesale rates"],
  },
  "construction-chemicals": {
    emoji: "🧪",
    title: "Construction Chemicals",
    h1: "Construction Chemicals",
    description:
      "Construction chemicals for tile and paver making from Indian Silicon Industry (ISI). Ask what suits your work and get rates on WhatsApp.",
    intro:
      "The right chemicals help your tiles come out clean and strong. Tell us about your work and we will suggest what suits it.",
    points: ["For tile & paver making", "Advice on what to use", "Wholesale rates"],
  },
};