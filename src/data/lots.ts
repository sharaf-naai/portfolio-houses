import { homes, type HomeId } from "./homes";

export type LotStatus = "available" | "reserved" | "sold";

export type Lot = {
  id: number;
  x: number; // position on the site map (SVG units, see siteMap.viewBox)
  y: number;
  model: HomeId;
  plotSize: number; // m²
  status: LotStatus;
};

/** Geometry of the illustrated map. The lane is a chain of cubic curves. */
export const siteMap = {
  viewBox: { width: 1600, height: 700 },
  lane: {
    start: [-40, 470],
    // [control 1, control 2, end] for each curve
    curves: [
      [[180, 470], [260, 330], [470, 340]],
      [[680, 350], [720, 470], [940, 450]],
      [[1160, 430], [1180, 290], [1400, 290]],
      [[1520, 290], [1580, 320], [1640, 330]],
    ],
  },
  lake: "M1290 560 C1290 500 1360 470 1440 478 C1530 486 1580 520 1574 572 C1568 628 1490 650 1410 642 C1330 634 1290 610 1290 560 Z",
  lotSize: 34,
  /** Seed for the tree scatter: change it for a different (but still fixed) forest. */
  treeSeed: 1984,
  treeCount: 170,
} as const;

// 36 lots, numbered along the lane. Mix: 22 available, 5 reserved, 9 sold.
export const lots: Lot[] = [
  { id: 1, x: 67, y: 402, model: "hawthorn", plotSize: 780, status: "available" },
  { id: 2, x: 95, y: 507, model: "rowan", plotSize: 695, status: "reserved" },
  { id: 3, x: 144, y: 376, model: "alder", plotSize: 960, status: "sold" },
  { id: 4, x: 186, y: 475, model: "hawthorn", plotSize: 845, status: "sold" },
  { id: 5, x: 225, y: 339, model: "alder", plotSize: 990, status: "available" },
  { id: 6, x: 268, y: 438, model: "hawthorn", plotSize: 800, status: "sold" },
  { id: 7, x: 314, y: 305, model: "alder", plotSize: 950, status: "sold" },
  { id: 8, x: 344, y: 409, model: "hawthorn", plotSize: 835, status: "available" },
  { id: 9, x: 412, y: 287, model: "rowan", plotSize: 600, status: "available" },
  { id: 10, x: 420, y: 395, model: "rowan", plotSize: 695, status: "available" },
  { id: 11, x: 511, y: 289, model: "alder", plotSize: 960, status: "reserved" },
  { id: 12, x: 498, y: 396, model: "hawthorn", plotSize: 845, status: "available" },
  { id: 13, x: 608, y: 310, model: "alder", plotSize: 990, status: "reserved" },
  { id: 14, x: 576, y: 413, model: "rowan", plotSize: 620, status: "available" },
  { id: 15, x: 697, y: 345, model: "rowan", plotSize: 630, status: "available" },
  { id: 16, x: 652, y: 443, model: "rowan", plotSize: 655, status: "available" },
  { id: 17, x: 775, y: 378, model: "hawthorn", plotSize: 780, status: "available" },
  { id: 18, x: 739, y: 480, model: "hawthorn", plotSize: 875, status: "available" },
  { id: 19, x: 849, y: 396, model: "hawthorn", plotSize: 820, status: "available" },
  { id: 20, x: 837, y: 503, model: "rowan", plotSize: 665, status: "available" },
  { id: 21, x: 928, y: 397, model: "rowan", plotSize: 670, status: "sold" },
  { id: 22, x: 936, y: 505, model: "hawthorn", plotSize: 800, status: "sold" },
  { id: 23, x: 1005, y: 384, model: "hawthorn", plotSize: 810, status: "available" },
  { id: 24, x: 1034, y: 488, model: "rowan", plotSize: 655, status: "available" },
  { id: 25, x: 1077, y: 355, model: "rowan", plotSize: 600, status: "sold" },
  { id: 26, x: 1127, y: 451, model: "rowan", plotSize: 695, status: "available" },
  { id: 27, x: 1150, y: 312, model: "rowan", plotSize: 640, status: "available" },
  { id: 28, x: 1207, y: 403, model: "alder", plotSize: 985, status: "available" },
  { id: 29, x: 1236, y: 266, model: "rowan", plotSize: 670, status: "available" },
  { id: 30, x: 1277, y: 366, model: "alder", plotSize: 940, status: "reserved" },
  { id: 31, x: 1335, y: 240, model: "rowan", plotSize: 630, status: "reserved" },
  { id: 32, x: 1349, y: 347, model: "rowan", plotSize: 655, status: "available" },
  { id: 33, x: 1434, y: 237, model: "hawthorn", plotSize: 780, status: "sold" },
  { id: 34, x: 1429, y: 345, model: "hawthorn", plotSize: 875, status: "sold" },
  { id: 35, x: 1531, y: 248, model: "alder", plotSize: 960, status: "available" },
  { id: 36, x: 1510, y: 354, model: "hawthorn", plotSize: 845, status: "available" },
];

/** Price of a lot: the model's base price, adjusted for a larger or smaller plot. */
const PRICE_PER_EXTRA_M2 = 120;
export function lotPrice(lot: Lot) {
  const home = homes.find((h) => h.id === lot.model)!;
  return Math.round((home.price + (lot.plotSize - home.plot) * PRICE_PER_EXTRA_M2) / 1000) * 1000;
}

/** How many lots of each model are still available (used by the Homes section). */
export const availableByModel = Object.fromEntries(
  homes.map((h) => [h.id, lots.filter((l) => l.model === h.id && l.status === "available").length]),
) as Record<HomeId, number>;
