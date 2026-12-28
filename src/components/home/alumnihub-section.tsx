import { useState } from "react";
import { projects } from "../../content";
import { allRoutes, can, countFor, type Role, type Route } from "../../data/routes";
import { to } from "../../lib/paths";
import { RolePicker } from "../alumnihub/role-picker";
import { Skyline } from "../alumnihub/skyline";
import { Stars } from "../terrain/sky";
import { ButtonLink, OutLink } from "../ui/links";
import { Title } from "../ui/title";

const refusal: Partial<Record<Route["who"], string>> = {
  member: "needs an account",
  alumnus: "needs an alumni profile",
  directory: "needs a verified alumnus or staff",
  admin: "needs a staff permission",
  super: "is for the Super Admin only",
  provider: "only accepts requests signed by Razorpay",
};

const called: Record<Role, string> = {
  Visitor: "a visitor",
  Alumnus: "a verified alumnus",
  Admin: "an admin",
  "Super Admin": "the super admin",
};

export function AlumniHubSection() {
  const { slug, name, links } = projects.alumnihub;
  const [role, setRole] = useState<Role>("Visitor");
  const [hover, setHover] = useState<Route | null>(null);

  return (
    <section data-tone="dark" data-section="work" className="city on-dark relative overflow-hidden pt-[clamp(5rem,11vw,10.5rem)]" aria-labelledby="alumnihub-title">
      <Stars className="h-[60%] opacity-70" />
      <div className="wrap relative">
        <Title id="alumnihub-title" className="!text-[clamp(3.4rem,12.9vw,15.4rem)] !leading-[0.84]">
          Who’s asking?
        </Title>
        <div className="mt-8 grid gap-x-12 gap-y-8 md:mt-12 md:grid-cols-12">
          <p className="type-lead md:col-span-5">
            <strong className="font-semibold">{name}</strong> is an alumni portal. Its server asks this on every request, and checks your role before letting you do anything.
          </p>
          <div className="md:col-span-6 md:col-start-7">
            <p className="type-body text-ink-soft">
              Each window is one route in the API. Pick a role to see which ones light up. No role can use all 66, because the payment webhook only accepts requests signed by Razorpay, and staff don’t have an alumni profile to edit.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-5">
              <ButtonLink href={to(`/work/${slug}/`)} ground="light">
                Read the case study
              </ButtonLink>
              <OutLink href={links[0]!.href}>{links[0]!.label}</OutLink>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-end justify-between gap-x-12 gap-y-4 md:mt-24">
          <RolePicker name="home-role" value={role} onChange={setRole} />
          <p className="type-body text-ink-soft lg:text-right">
            <span aria-live="polite" className="block">
              <span className="text-ink">
                {countFor(role)} of {allRoutes.length}
              </span>{" "}
              routes work for {called[role]}.
            </span>
            <span aria-hidden="true" className="block min-h-[1.6em]">
              {hover ? (
                <>
                  <span className="text-ink">
                    {hover.method} {hover.path}
                  </span>{" "}
                  {can(role, hover) ? "works" : refusal[hover.who]}
                </>
              ) : (
                "Hover over a window, or tap it, to see its route."
              )}
            </span>
          </p>
        </div>
      </div>

      <div className="relative mt-10 px-[max(0.5rem,1.2vw)] md:mt-14">
        <Skyline role={role} hover={hover} onHover={setHover} names />
        <div className="reflection mt-1 lg:mt-14" aria-hidden="true">
          <Skyline role={role} />
        </div>
      </div>
    </section>
  );
}
