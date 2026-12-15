import { lots, siteMap } from "@/data/lots";

type Point = [number, number];

/** The lane as an SVG path string. */
export const lanePath = [
  `M${siteMap.lane.start.join(" ")}`,
  ...siteMap.lane.curves.map(([c1, c2, end]) => `C${c1.join(" ")} ${c2.join(" ")} ${end.join(" ")}`),
].join(" ");

/** Points along the lane (for keeping trees off it). */
function laneSamples(perCurve = 40): Point[] {
  const out: Point[] = [];
  let p0 = siteMap.lane.start as readonly number[];
  for (const [c1, c2, end] of siteMap.lane.curves) {
    for (let i = 0; i <= perCurve; i++) {
      const t = i / perCurve;
      const u = 1 - t;
      out.push([
        u ** 3 * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t ** 3 * end[0],
        u ** 3 * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t ** 3 * end[1],
      ]);
    }
    p0 = end;
  }
  return out;
}

/** Small deterministic PRNG (mulberry32): same seed, same forest, on server and client. */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Tree = { x: number; y: number; r: number; opacity: number };

/** Scatters tree dots over the map, keeping clear of the lane, the lots and the lake. */
function scatterTrees(): Tree[] {
  const rand = seeded(siteMap.treeSeed);
  const lane = laneSamples();
  const { width, height } = siteMap.viewBox;
  const trees: Tree[] = [];
  const clear = (x: number, y: number, r: number) =>
    lane.every(([lx, ly]) => Math.hypot(x - lx, y - ly) > 30 + r) &&
    lots.every((l) => Math.hypot(x - l.x, y - l.y) > siteMap.lotSize * 0.75 + r) &&
    // lake: an ellipse around it, with some shore
    ((x - 1432) / 175) ** 2 + ((y - 560) / 110) ** 2 > 1 &&
    trees.every((t) => Math.hypot(x - t.x, y - t.y) > t.r + r + 3);

  for (let tries = 0; trees.length < siteMap.treeCount && tries < 5000; tries++) {
    const r = 4 + rand() ** 2 * 12;
    const x = rand() * width;
    const y = rand() * height;
    if (clear(x, y, r)) trees.push({ x: Math.round(x), y: Math.round(y), r: Math.round(r * 10) / 10, opacity: Math.round((0.3 + rand() * 0.6) * 100) / 100 });
  }
  return trees;
}

export const trees = scatterTrees();
