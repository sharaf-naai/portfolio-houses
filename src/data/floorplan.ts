// The Hawthorn: ground floor plan. Coordinates are in the SVG's own units
// (the outer walls run from 50,50 to 950,650).

export type Room = {
  id: string;
  name: string;
  area: number; // m²
  image: { src: string; alt: string };
  /** Room outline as an SVG path. */
  shape: string;
  /** Where the room's name sits on the plan. */
  label: { x: number; y: number };
};

export const floorplan = {
  model: "The Hawthorn",
  viewBox: "30 30 940 640",
  defaultRoom: "living",
  /** Rooms cycle on their own until the visitor picks one. Seconds per room. */
  autoplaySeconds: 3.5,
  rooms: [
    {
      id: "living",
      name: "Living room",
      area: 38,
      image: { src: "/images/interiors/living.jpg", alt: "Living room with tall windows looking into the pines" },
      shape: "M50 290 H440 V650 H50 Z",
      label: { x: 245, y: 470 },
    },
    {
      id: "kitchen",
      name: "Kitchen & dining",
      area: 24,
      image: { src: "/images/interiors/kitchen.jpg", alt: "Kitchen with a long oak dining table" },
      shape: "M50 50 H440 V290 H50 Z",
      label: { x: 245, y: 170 },
    },
    {
      id: "main-bedroom",
      name: "Main bedroom",
      area: 18,
      image: { src: "/images/interiors/main-bedroom.jpg", alt: "Main bedroom with linen bedding and a window onto the trees" },
      shape: "M740 390 H950 V650 H740 Z",
      label: { x: 845, y: 520 },
    },
    {
      id: "bedroom-2",
      name: "Bedroom 2",
      area: 15,
      image: { src: "/images/interiors/bedroom-2.jpg", alt: "A calm second bedroom in soft daylight" },
      shape: "M590 50 H770 V300 H590 Z",
      label: { x: 680, y: 175 },
    },
    {
      id: "bedroom-3",
      name: "Bedroom 3",
      area: 13,
      image: { src: "/images/interiors/bedroom-3.jpg", alt: "A small bedroom with a desk under the window" },
      shape: "M770 50 H950 V300 H770 Z",
      label: { x: 860, y: 175 },
    },
    {
      id: "bathroom",
      name: "Bathroom",
      area: 7,
      image: { src: "/images/interiors/bathroom.jpg", alt: "Bathroom with pale stone tiles" },
      shape: "M440 50 H590 V200 H440 Z",
      label: { x: 515, y: 125 },
    },
    {
      id: "main-bathroom",
      name: "Main bathroom",
      area: 10,
      image: { src: "/images/interiors/main-bathroom.jpg", alt: "Main bathroom with a freestanding bath" },
      shape: "M590 390 H740 V650 H590 Z",
      label: { x: 665, y: 520 },
    },
    {
      id: "hall",
      name: "Hall",
      area: 16,
      image: { src: "/images/interiors/hall.jpg", alt: "Entrance hall with a timber bench and coat hooks" },
      // L-shaped: entrance column, then the corridor to the bedrooms.
      shape: "M440 200 H590 V300 H950 V390 H590 V650 H440 Z",
      label: { x: 515, y: 520 },
    },
  ] satisfies Room[],
};
