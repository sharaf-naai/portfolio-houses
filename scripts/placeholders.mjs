// Generates soft gradient placeholder photos for every image the site expects.
// Existing files are never overwritten, so real photos can be dropped in at any time.
// Usage: npm run placeholders
import sharp from "sharp";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

const root = join(process.cwd(), "public", "images");

// [from, to, label color]
const tones = {
  hero: ["#121C15", "#3E5A3F", "#F5F4EF"],
  story: ["#7A9A5B", "#BFD9DE", "#18201A"],
  homes: ["#1E3326", "#7A9A5B", "#F5F4EF"],
  interiors: ["#E2E3DC", "#C9C2B2", "#5E665F"],
};

const files = [
  ["hero/hero.jpg", 2400, 1350],
  ["story/story-1.jpg", 1400, 1750],
  ["story/story-2.jpg", 1600, 1067],
  ["story/story-3.jpg", 1400, 1050],
  ["homes/hawthorn.jpg", 1800, 1200],
  ["homes/rowan.jpg", 1800, 1200],
  ["homes/alder.jpg", 1800, 1200],
  ...["living", "kitchen", "main-bedroom", "bedroom-2", "bedroom-3", "bathroom", "main-bathroom", "hall"].map(
    (n) => [`interiors/${n}.jpg`, 1600, 1067],
  ),
];

for (const [rel, w, h] of files) {
  const out = join(root, rel);
  if (existsSync(out)) continue;
  mkdirSync(dirname(out), { recursive: true });
  const [a, b, ink] = tones[rel.split("/")[0]];
  const fs = Math.round(w / 60);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/>
    </linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <text x="${fs * 1.5}" y="${h - fs * 1.5}" font-family="Helvetica, Arial, sans-serif"
      font-size="${fs}" fill="${ink}" fill-opacity="0.55">${rel}</text>
  </svg>`;
  await sharp(Buffer.from(svg)).jpeg({ quality: 78, mozjpeg: true }).toFile(out);
  console.log("created", rel);
}
