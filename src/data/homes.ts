export type HomeId = "hawthorn" | "rowan" | "alder";

export type Home = {
  id: HomeId;
  name: string;
  description: string;
  beds: number;
  baths: number;
  livingArea: number; // m²
  plot: number; // m²
  price: number; // in site.currency
  image: { src: string; alt: string };
};

export const homes: Home[] = [
  {
    id: "hawthorn",
    name: "The Hawthorn",
    description: "A generous family home with a vaulted living room that opens onto the pines.",
    beds: 4,
    baths: 3,
    livingArea: 186,
    plot: 820,
    price: 465000,
    image: { src: "/images/homes/hawthorn.jpg", alt: "The Hawthorn, a dark timber house with tall windows among pine trees" },
  },
  {
    id: "rowan",
    name: "The Rowan",
    description: "Compact and full of light, built around a sheltered terrace in the trees.",
    beds: 3,
    baths: 2,
    livingArea: 148,
    plot: 640,
    price: 389000,
    image: { src: "/images/homes/rowan.jpg", alt: "The Rowan, a low modern house with a wooden terrace in the woods" },
  },
  {
    id: "alder",
    name: "The Alder",
    description: "Our largest home, with room for everyone and a long window onto the forest floor.",
    beds: 5,
    baths: 3,
    livingArea: 224,
    plot: 960,
    price: 548000,
    image: { src: "/images/homes/alder.jpg", alt: "The Alder, a large two-storey house framed by pines" },
  },
];
