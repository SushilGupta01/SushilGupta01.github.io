import { CaptionExplorer } from "../components/captions/caption-explorer";
import { Portrait } from "../components/captions/portrait";
import { CaseStudy, Chapter } from "../components/case-study";
import { LossChart } from "../components/charts/loss-chart";
import { Squeeze } from "../components/reductions";
import { PhotoScene } from "../components/scenes";
import { projects } from "../content";

export default function Captions() {
  return (
    <CaseStudy project={projects.captions} measure="11ch" scene={<PhotoScene />} headline="Teaching a model to say what it sees">
      <Chapter
        title="How it works"
        wide={<Squeeze />}
      >
        <p className="type-lead">
          It’s two models, one after the other. The first, ResNet50, was already trained to recognise what’s in a picture. The second turns that into English, and that’s the one I built and trained.
        </p>
        <p>
          I trained it on Flickr8k, which has 8,091 photos and 40,455 captions written by people. I kept a tenth of the photos out of training, along with all their captions, so the model is never tested on a photo it has already seen.
        </p>
      </Chapter>

      <Chapter
        title="Watch it choose"
        wide={
          <div className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <Portrait className="h-auto w-full" />
            </div>
            <div className="md:col-span-8">
              <CaptionExplorer>
                <p className="type-body text-ink-soft">
                  “holds” scored higher than “walks” at that step, but “walks down the street” made a better sentence overall. Beam search compares whole drafts, so that’s the one it kept.
                </p>
              </CaptionExplorer>
            </div>
          </div>
        }
      >
        <p>
          This is what it really wrote about a photo of me. The amber line shows how sure it was of each word. Pick a word, then an alternative, to see the sentence it would have written instead.
        </p>
      </Chapter>

      <Chapter
        title="When to stop training"
        wide={
          <div className="mt-12">
            <LossChart />
          </div>
        }
      >
        <p>
          I trained for 20 passes over the data, but the model was at its best after four. After that it kept getting better on the training photos and worse on new ones, which means it was memorising. The version I use is the one from pass four.
        </p>
      </Chapter>

      <Chapter title="Why the suit is green">
        <p>
          ResNet50 can describe a photo region by region, but I only kept the average over the whole image. So when the decoder writes “suit”, it knows there’s a man, a suit and a lot of green, but it can’t tell what the green belongs to.
        </p>
        <p>
          Next I’d give the decoder all 49 regions of the image, so each word can look at its own part of the photo. More captions, or fewer passes, would help with the memorising.
        </p>
      </Chapter>

      <Chapter title="Try it">
        <p>
          There’s a live demo on Hugging Face where you can upload your own photo. It goes to sleep when nobody is using it, so it can take a minute to wake up. The demo picks the single most likely word each time, so its captions may differ from the ones here. The Flask version in the repository uses beam search.
        </p>
      </Chapter>
    </CaseStudy>
  );
}
