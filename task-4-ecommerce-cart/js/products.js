/**
 * Curated DevGear catalog using exact integer-paise INR pricing to prevent floating-point drift.
 */

export const PRODUCTS = [
  {
    id: "mech-keyboard-tkl",
    title: "Tactile Pro 75% Mechanical Keyboard",
    category: "Peripherals",
    pricePaise: 649900,
    rating: 4.9,
    description: "Hot-swappable gasket-mount keyboard with PBT keycaps and tri-mode wireless.",
    image: "./assets/products/keyboard.jpg",
  },
  {
    id: "ergo-wireless-mouse",
    title: "Precision Vertical Wireless Mouse",
    category: "Peripherals",
    pricePaise: 299900,
    rating: 4.7,
    description: "8,000 DPI optical sensor, silent micro-switches, and multi-host Bluetooth switching.",
    image: "./assets/products/mouse.jpg",
  },
  {
    id: "anc-studio-headphones",
    title: "FocusWave ANC Studio Headphones",
    category: "Audio",
    pricePaise: 899900,
    rating: 4.8,
    description: "Hybrid active noise cancellation, 45-hour battery, and low-latency USB-C audio.",
    image: "./assets/products/headphones.jpg",
  },
  {
    id: "usb-condenser-mic",
    title: "ClearCast USB-C Desk Microphone",
    category: "Audio",
    pricePaise: 449900,
    rating: 4.6,
    description: "Cardioid broadcast capsule with hardware mute touch ring and zero-latency monitoring.",
    image: "./assets/products/microphone.jpg",
  },
  {
    id: "aluminum-laptop-stand",
    title: "AeroLift CNC Laptop Riser",
    category: "Workspace",
    pricePaise: 199900,
    rating: 4.8,
    description: "Anodized aluminum ergonomic stand with ventilated tray and silicone contact pads.",
    image: "./assets/products/stand.jpg",
  },
  {
    id: "monitor-light-bar",
    title: "HaloBeam Asymmetric Monitor Light",
    category: "Workspace",
    pricePaise: 349900,
    rating: 4.9,
    description: "Zero-glare optical desk illumination with stepless warm-to-cool wireless dial.",
    image: "./assets/products/lightbar.jpg",
  },
  {
    id: "thunderbolt-usb-hub",
    title: "DockCore 11-in-1 USB-C Hub",
    category: "Accessories",
    pricePaise: 279900,
    rating: 4.7,
    description: "Dual 4K HDMI, 100W Power Delivery pass-through, Gigabit Ethernet, and SD 4.0 reader.",
    image: "./assets/products/hub.jpg",
  },
  {
    id: "merino-desk-mat",
    title: "StudioWeave Merino Desk Mat",
    category: "Accessories",
    pricePaise: 149900,
    rating: 4.8,
    description: "Extra-wide acoustic wool-felt mat with stitched edges and anti-slip base.",
    image: "./assets/products/deskmat.jpg",
  },
];

export const PRODUCT_MAP = new Map(PRODUCTS.map((product) => [product.id, product]));

const INR_FORMATTER = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats integer paise cleanly in Indian Rupees (e.g., 649900 -> "₹6,499.00").
 * @param {number} paise
 * @returns {string}
 */
export function formatInr(paise) {
  const safe = Number.isFinite(paise) ? Math.round(paise) : 0;
  const sign = safe < 0 ? "-" : "";
  const rupees = Math.abs(safe) / 100;
  return `${sign}\u20B9${INR_FORMATTER.format(rupees)}`;
}
