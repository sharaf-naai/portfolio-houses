// "Location" section: an illustrated area map and journey times.
// All places and times are fictional, and kept consistent with the stats (14 km, 18 min to town).

export type Place = {
  id: string;
  name: string;
  detail: string;
  minutes: number;
  mode: "car" | "bike" | "foot";
  /** Pin position on the area map (SVG units). Omit for places off the map. */
  pin?: { x: number; y: number };
};

export const location = {
  headline: "The woods are quiet. Town is *close*.",
  intro:
    "Thornfield Woods sits on the edge of a protected forest. The town centre, schools and the station are a short drive down the valley road, and the swimming lake is an easy bike ride away.",
  mapLabel: "Area map: Thornfield Woods in the forest, with the valley road leading to the town, the station and the lake.",
  listLabel: "Journey times from Thornfield Woods",
  modes: { car: "by car", bike: "by bike", foot: "on foot" },
  minutesUnit: "min",
  home: { name: "Thornfield Woods", x: 170, y: 300 },
  townLabel: { name: "Town", x: 640, y: 196 },
  airportLabel: "Airport",
  places: [
    {
      id: "town",
      name: "Town centre",
      detail: "Shops, cafés and the Saturday market",
      minutes: 18,
      mode: "car",
      pin: { x: 640, y: 268 },
    },
    {
      id: "station",
      name: "Train station",
      detail: "Direct trains to the city every half hour",
      minutes: 16,
      mode: "car",
      pin: { x: 700, y: 352 },
    },
    {
      id: "school",
      name: "Primary and secondary school",
      detail: "On the quiet side of town, with a bus from the lane",
      minutes: 12,
      mode: "car",
      pin: { x: 560, y: 220 },
    },
    {
      id: "supermarket",
      name: "Supermarket",
      detail: "Everyday shopping on the valley road",
      minutes: 9,
      mode: "car",
      pin: { x: 470, y: 370 },
    },
    {
      id: "lake",
      name: "Swimming lake",
      detail: "Sandy beach, jetty and summer café",
      minutes: 15,
      mode: "bike",
      pin: { x: 400, y: 150 },
    },
    {
      id: "airport",
      name: "Airport",
      detail: "Off the map, along the motorway east",
      minutes: 45,
      mode: "car",
    },
  ] as Place[],

  // Map geometry (viewBox 0 0 800 520)
  map: {
    width: 800,
    height: 520,
    forest: { cx: 170, cy: 290, rx: 150, ry: 190 },
    road: "M170 300 C260 330 330 410 470 370 S 590 270 640 268",
    motorway: "M640 268 C700 266 740 230 820 200",
    rail: "M560 540 C620 440 680 380 700 352 S 760 250 820 210",
    lake: "M340 150 C340 112 380 96 420 100 C462 104 478 130 470 158 C462 186 428 196 392 190 C356 184 340 172 340 150 Z",
    // Town blocks: [x, y, width, height]
    blocks: [
      [600, 230, 28, 20], [634, 222, 22, 26], [662, 236, 30, 18], [598, 292, 26, 22], [630, 296, 34, 18],
      [668, 284, 22, 24], [690, 258, 26, 18], [574, 258, 18, 22], [612, 318, 20, 16], [676, 312, 18, 18],
    ],
    treeSeed: 7,
    treeCount: 70,
  },
};
