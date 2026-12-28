import paper from "../../assets/identifyou-certificate.webp";
import { certificate, results } from "../../content";
import { OutLink } from "../ui/links";
import { Title } from "../ui/title";

export function Results() {
  return (
    <section
      data-tone="dark"
      data-section="about"
      className="section on-dark overflow-hidden bg-linear-to-b from-slate via-[#28404c] to-[#4a4a57]"
    >
      <div className="wrap">
        <Title className="max-w-[12ch]">Results and certificates</Title>
        <div className="mt-14 grid items-end gap-x-12 gap-y-10 md:mt-24 md:grid-cols-12">
          <a href={paper} target="_blank" rel="noreferrer" className="certificate isolate md:col-span-8" tabIndex={-1}>
            <img src={paper} width={1800} height={1012} alt={certificate.alt} loading="lazy" decoding="async" className="h-auto w-full" />
          </a>
          <div className="relative md:col-span-4">
            <h3 className="type-chapter">{certificate.name}</h3>
            <p className="type-lead mt-5">{certificate.issuer}</p>
            <p className="type-body mt-1 text-ink/80">{certificate.detail}</p>
            <OutLink href={paper} className="type-body mt-5">
              See it full size
            </OutLink>
          </div>
        </div>
        <ul className="mt-20 md:mt-32">
          {results.map((item) => (
            <li key={item.claim} className="grid gap-x-12 gap-y-4 border-t-2 border-amber pt-6 md:grid-cols-12 md:pt-8">
              <h3 className="type-chapter max-w-[16ch] md:col-span-8">{item.claim}</h3>
              <div className="md:col-span-4">
                <p className="type-body text-ink/80">{item.detail}</p>
                {item.link && (
                  <OutLink href={item.link.href} className="type-body mt-4">
                    {item.link.label}
                  </OutLink>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
