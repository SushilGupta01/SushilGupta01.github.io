import { projects } from "../../content";
import { to } from "../../lib/paths";
import { CaptionExplorer } from "../captions/caption-explorer";
import { Cutout, Portrait } from "../captions/portrait";
import { ButtonLink, OutLink } from "../ui/links";

/** The sentence scrolls between the photo and the person standing in it. */
export function CaptionsSection() {
  const { slug, name, links } = projects.captions;
  return (
    <section data-tone="dark" data-section="work" className="on-dark relative isolate bg-night" aria-labelledby="captions-title">
      <div className="photo-stage z-20 max-md:hidden" aria-hidden="true">
        <div className="photo-frame">
          <Cutout />
        </div>
      </div>
      <div className="photo-stage">
        <div className="photo-frame">
          <Portrait className="photo-back size-full" />
        </div>
        <div className="photo-dusk absolute inset-0" />
      </div>
      <div className="wrap relative z-10 -mt-[21vw] pb-20 md:mt-0 md:pb-[14svh] md:pt-[max(6rem,12.5svh)]">
        <h2 id="captions-title" className="type-lead relative z-30 mb-6 md:mb-8">
          I showed this photo to a model I trained. It wrote:
        </h2>
        <CaptionExplorer home>
          <div>
            <p className="type-body">
              My suit is actually charcoal. The green is from the hills and the flag. <strong className="font-semibold">{name}</strong>{" "}
              squeezes the whole photo into one list of 2,048 numbers before it writes anything, so that’s probably how the green ended up on the suit.
            </p>
            <p className="type-body mt-4 text-ink-soft">
              The amber line under each word shows how sure the model was. All of this is its real output.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-5">
              <ButtonLink href={to(`/work/${slug}/`)} ground="light">
                Read the case study
              </ButtonLink>
              <OutLink href={links[0]!.href}>Try your own photo</OutLink>
            </div>
          </div>
        </CaptionExplorer>
      </div>
    </section>
  );
}
