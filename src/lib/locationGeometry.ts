import { location } from "@/data/location";
import { seeded } from "./random";

export type Tree = { x: number; y: number; r: number; opacity: number };

/** Tree dots filling the forest ellipse, kept clear of the homes marker. Fixed by the seed. */
function forestTrees(): Tree[] {
  const { forest, treeSeed, treeCount } = location.map;
  const { x: hx, y: hy } = location.home;
  const rand = seeded(treeSeed);
  const trees: Tree[] = [];
  for (let tries = 0; trees.length < treeCount && tries < 4000; tries++) {
    const r = 5 + rand() ** 2 * 9;
    const x = forest.cx + (rand() * 2 - 1) * forest.rx;
    const y = forest.cy + (rand() * 2 - 1) * forest.ry;
    const inside = ((x - forest.cx) / forest.rx) ** 2 + ((y - forest.cy) / forest.ry) ** 2 <= 1;
    const clear = Math.hypot(x - hx, y - hy) > 34 + r && trees.every((t) => Math.hypot(x - t.x, y - t.y) > t.r + r + 2);
    if (inside && clear) {
      trees.push({ x: Math.round(x), y: Math.round(y), r: Math.round(r * 10) / 10, opacity: Math.round((0.35 + rand() * 0.55) * 100) / 100 });
    }
  }
  return trees;
}

export const forest = forestTrees();
