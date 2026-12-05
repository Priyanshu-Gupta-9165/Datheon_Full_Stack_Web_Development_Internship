/**
 * Curated DevGear catalog using exact integer-cent pricing to prevent floating-point drift.
 */

export const PRODUCTS = [
  {
    id: "mech-keyboard-tkl",
    title: "Tactile Pro 75% Mechanical Keyboard",
    category: "Peripherals",
    priceCents: 12999,
    rating: 4.9,
    description: "Hot-swappable gasket-mount keyboard with PBT keycaps and tri-mode wireless.",
    image: "./assets/products/keyboard.jpg",
  },
  {
    id: "ergo-wireless-mouse",
    title: "Precision Vertical Wireless Mouse",
    category: "Peripherals",
    priceCents: 6450,
    rating: 4.7,
    description: "8,000 DPI optical sensor, silent micro-switches, and multi-host Bluetooth switching.",
    image: "./assets/products/mouse.jpg",
  },
  {
    id: "anc-studio-headphones",
    title: "FocusWave ANC Studio Headphones",
    category: "Audio",
    priceCents: 17900,
    rating: 4.8,
    description: "Hybrid active noise cancellation, 45-hour battery, and low-latency USB-C audio.",
    image: "./assets/products/headphones.jpg",
  },
  {
    id: "usb-condenser-mic",
    title: "ClearCast USB-C Desk Microphone",
    category: "Audio",
    priceCents: 8999,
    rating: 4.6,
    description: "Cardioid broadcast capsule with hardware mute touch ring and zero-latency monitoring.",
    image: "./assets/products/microphone.jpg",
  },
  {
    id: "aluminum-laptop-stand",
    title: "AeroLift CNC Laptop Riser",
    category: "Workspace",
    priceCents: 4950,
    rating: 4.8,
    description: "Anodized aluminum ergonomic stand with ventilated tray and silicone contact pads.",
    image: "./assets/products/stand.jpg",
  },
  {
    id: "monitor-light-bar",
    title: "HaloBeam Asymmetric Monitor Light",
    category: "Workspace",
    priceCents: 7495,
    rating: 4.9,
    description: "Zero-glare optical desk illumination with stepless warm-to-cool wireless dial.",
    image: "./assets/products/lightbar.jpg",
  },
  {
    id: "thunderbolt-usb-hub",
    title: "DockCore 11-in-1 USB-C Hub",
    category: "Accessories",
    priceCents: 5899,
    rating: 4.7,
    description: "Dual 4K HDMI, 100W Power Delivery pass-through, Gigabit Ethernet, and SD 4.0 reader.",
    image: "./assets/products/hub.jpg",
  },
  {
    id: "merino-desk-mat",
    title: "StudioWeave Merino Desk Mat",
    category: "Accessories",
    priceCents: 3499,
    rating: 4.8,
    description: "Extra-wide acoustic wool-felt mat with stitched edges and anti-slip base.",
    image: "./assets/products/deskmat.jpg",
  },
];

export const PRODUCT_MAP = new Map(PRODUCTS.map((product) => [product.id, product]));

/**
 * Formats integer cents cleanly as USD currency (e.g., 12999 -> "$129.99").
 * @param {number} cents
 * @returns {string}
 */
export function formatCents(cents) {
  const safe = Number.isFinite(cents) ? Math.round(cents) : 0;
  const sign = safe < 0 ? "-" : "";
  const abs = Math.abs(safe);
  const dollars = Math.floor(abs / 100);
  const rem = String(abs % 100).padStart(2, "0");
  return `${sign}$${dollars.toLocaleString("en-US")}.${rem}`;
}

