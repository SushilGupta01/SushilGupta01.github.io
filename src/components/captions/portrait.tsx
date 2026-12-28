import large from "../../assets/sushil-1199.avif";
import largeWebp from "../../assets/sushil-1199.webp";
import small from "../../assets/sushil-720.avif";
import fallback from "../../assets/sushil-720.jpg";
import smallWebp from "../../assets/sushil-720.webp";
import cutout from "../../assets/sushil-cutout.avif";
import cutoutWebp from "../../assets/sushil-cutout.webp";

const ALT =
  "Sushil Kumar Gupta in a charcoal suit and white shirt, on a hill road with green trees and a green flag behind him";

export function Portrait({ className = "", sizes = "(min-width: 768px) 60vw, 108vw" }: { className?: string; sizes?: string }) {
  return (
    <picture>
      <source type="image/avif" srcSet={`${small} 720w, ${large} 1199w`} sizes={sizes} />
      <source type="image/webp" srcSet={`${smallWebp} 720w, ${largeWebp} 1199w`} sizes={sizes} />
      <img src={fallback} width={1199} height={1280} loading="lazy" decoding="async" alt={ALT} className={className} />
    </picture>
  );
}

/** Just the figure, cut from the same photo and laid exactly over it. */
export function Cutout() {
  return (
    <picture>
      <source type="image/avif" srcSet={cutout} />
      <img src={cutoutWebp} width={580} height={1020} loading="lazy" decoding="async" alt="" className="photo-cutout" />
    </picture>
  );
}
