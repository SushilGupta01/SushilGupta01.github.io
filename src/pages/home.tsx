import { About } from "../components/home/about";
import { AlumniHubSection } from "../components/home/alumnihub-section";
import { CaptionsSection } from "../components/home/captions-section";
import { Contact } from "../components/home/contact";
import { Experience } from "../components/home/experience";
import { Results } from "../components/home/results";
import { Skills } from "../components/home/skills";
import { Opening } from "../components/home/opening";

export default function Home() {
  return (
    <>
      <Opening />
      <CaptionsSection />
      <AlumniHubSection />
      <Experience />
      <About />
      <Skills />
      <Results />
      <Contact />
    </>
  );
}
