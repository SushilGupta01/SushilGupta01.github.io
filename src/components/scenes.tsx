import { Skyline } from "./alumnihub/skyline";
import { Cutout, Portrait } from "./captions/portrait";
import { Stars } from "./terrain/sky";
import { TerrainView } from "./terrain/terrain-view";

/** What each case study opens on: its own subject, at full size. */

export function RangeScene() {
  return (
    <>
      <div className="night-sky absolute inset-0" />
      <Stars className="h-1/2" />
      <TerrainView className="!absolute inset-x-0 bottom-0 h-full" skyline={0.66} />
      <div className="scene-floor" />
    </>
  );
}

export function PhotoScene() {
  return (
    <div className="photo-scene">
      <div className="photo-frame">
        <Portrait className="photo-back size-full" />
        <Cutout />
      </div>
      <div className="scene-floor" />
    </div>
  );
}

export function CityScene() {
  return (
    <>
      <div className="city absolute inset-0" />
      <Stars className="h-2/3" />
      <div className="absolute inset-x-0 bottom-[34%] md:bottom-[16%] px-[max(0.5rem,1.2vw)]" aria-hidden="true">
        <Skyline role="Visitor" />
        <div className="reflection mt-0.5 !absolute inset-x-[max(0.5rem,1.2vw)] top-full">
          <Skyline role="Visitor" />
        </div>
      </div>
      <div className="scene-floor" />
    </>
  );
}
