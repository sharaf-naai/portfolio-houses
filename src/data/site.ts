import { homes } from "./homes";

export const site = {
  name: "Thornfield Woods",
  tagline: "Homes in the pines.",
  description: "Thirty-six homes set among protected pines, eighteen minutes from town.",
  currency: { code: "EUR", locale: "en-IE" },

  nav: {
    links: [
      { label: "Homes", href: "#homes" },
      { label: "Floor plans", href: "#floor-plan" },
      { label: "Site map", href: "#site-map" },
      { label: "Location", href: "#location" },
    ],
    contact: { label: "Contact", href: "#contact" },
    cta: { label: "Book a visit", href: "#contact" },
    home: { label: "Thornfield Woods, back to top", href: "#top" },
    menu: { open: "Menu", close: "Close", label: "Main" },
  },

  loader: {
    label: "Loading Thornfield Woods",
    minDuration: 1.6, // seconds
    maxDuration: 8, // give up waiting on slow images after this
  },

  hero: {
    // Wrap the accent word in *asterisks*.
    headline: "Live where the *woods* begin.",
    sub: "Thirty-six homes set among protected pines, eighteen minutes from town.",
    image: { src: "/images/hero/hero.jpg", alt: "A modern dark timber house among tall pines in daylight" },
    // The search is visual only: "Search" scrolls to the homes section.
    search: {
      target: "homes",
      button: "Search",
      fields: [
        { name: "model", label: "Model", options: homes.map((h) => h.name) },
        { name: "bedrooms", label: "Bedrooms", options: ["3 bedrooms", "4 bedrooms", "5 bedrooms"] },
        { name: "budget", label: "Budget", options: ["Up to €400,000", "Up to €500,000", "Up to €600,000"] },
      ],
    },
    priceCard: {
      prefix: "From",
      // Thumbnail of the most affordable model.
      home: homes.reduce((a, b) => (b.price < a.price ? b : a)),
    },
  },

  story: {
    headline: "Your flat in the city will *miss* you.",
    body: "Mornings here start slowly. Light comes through the pines in long, warm lines, the air smells faintly of resin, and the loudest thing on the lane is a woodpecker. Town is eighteen minutes away: close enough for school and work, far enough to forget about it.",
    cta: { label: "See the site plan", href: "#site-map" },
    // Order matters: tall portrait, wide landscape, small detail.
    images: [
      { src: "/images/story/story-1.jpg", alt: "The corner of a timber house between pine trunks" },
      { src: "/images/story/story-2.jpg", alt: "A sandy path winding through the pine woods" },
      { src: "/images/story/story-3.jpg", alt: "A wooden terrace raised among the trees" },
    ],
  },

  homes: {
    headline: "Explore the homes",
    tabsLabel: "House models",
    specs: [
      { key: "beds", label: "Bedrooms", unit: "" },
      { key: "baths", label: "Bathrooms", unit: "" },
      { key: "livingArea", label: "Living area", unit: "m²" },
      { key: "plot", label: "Plot", unit: "m²" },
    ],
    priceLabel: "Price",
    available: (count: number) => `${count} still available`,
    cta: { label: "Book a visit", href: "#contact" },
    floorPlan: { label: "Floor plan", href: "#floor-plan" },
  },

  floorPlan: {
    headline: "Step inside *The Hawthorn*",
    planLabel: "Ground floor plan of The Hawthorn. Select a room to see it.",
    roomsLabel: "Rooms",
  },

  siteMap: {
    headline: "Find your *plot*",
    mapLabel: "Site map of Thornfield Woods: 36 lots along a lane through the pines, with a lake to the east.",
    status: { available: "Available", reserved: "Reserved", sold: "Sold" },
    lotLabel: (id: number) => `Lot ${id}`,
    plotLabel: "Plot",
    priceLabel: "Price",
    // The nav's "Location" link points at the stats row.
    statsId: "location",
    statsLabel: "Thornfield Woods in numbers",
  },

  stats: [
    { value: 36, unit: "", label: "homes in total" },
    { value: 8, unit: "ha", label: "protected woodland" },
    { value: 14, unit: "km", label: "to the town centre" },
    { value: 18, unit: "min", label: "by car" },
  ],
};

/** Formats a price in the site currency, e.g. €465,000. */
export const formatPrice = (value: number) =>
  new Intl.NumberFormat(site.currency.locale, {
    style: "currency",
    currency: site.currency.code,
    maximumFractionDigits: 0,
  }).format(value);

/** Images the loader waits for: everything visible in the first screens. */
export const preloadImages = [
  site.hero.image.src,
  ...site.story.images.map((i) => i.src),
  ...homes.map((h) => h.image.src),
];
