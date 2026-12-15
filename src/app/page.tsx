import Hero from "@/components/sections/Hero";
import Story from "@/components/sections/Story";
import Homes from "@/components/sections/Homes";
import FloorPlan from "@/components/sections/FloorPlan";
import SiteMap from "@/components/sections/SiteMap";
import Location from "@/components/sections/Location";

export default function Home() {
  return (
    <main id="main">
      <Hero />
      <Story />
      <Homes />
      <FloorPlan />
      <SiteMap />
      <Location />
    </main>
  );
}
