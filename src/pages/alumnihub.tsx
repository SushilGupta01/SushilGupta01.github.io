import directory from "../assets/alumnihub-directory.webp";
import review from "../assets/alumnihub-review.webp";
import { RouteList } from "../components/alumnihub/route-list";
import { CaseStudy, Chapter } from "../components/case-study";
import { CityScene } from "../components/scenes";
import { projects } from "../content";

const theft = [
  { who: "You", what: "sign in and get token A", state: "A works" },
  { who: "Thief", what: "copies token A", state: "Nobody knows yet" },
  { who: "You", what: "refresh, swapping A for B", state: "B works, A is used up" },
  { who: "Thief", what: "tries token A", state: "A has already been used" },
  { who: "Server", what: "ends every session on the account", state: "A and B both stop working", alert: true },
];

export default function AlumniHub() {
  return (
    <CaseStudy
      project={projects.alumnihub}
      headline="An alumni portal that trusts nobody by default"
      scene={<CityScene />}
      note="66 API routes. The lit ones work without signing in."
    >
      <Chapter
        title="What it does"
        wide={
          <div className="mt-12 grid gap-x-10 gap-y-10 lg:grid-cols-2">
            <figure>
              <img src={review} width={1026} height={344} loading="lazy" alt="Review screen: Priya Verma, status pending, with a button to inspect the profile" className="w-full" />
              <figcaption className="type-small mt-3 text-ink-soft">A new graduate waits here until staff approve them.</figcaption>
            </figure>
            <figure>
              <img src={directory} width={1026} height={400} loading="lazy" alt="Two verified alumni cards showing role, graduating class, city and skills" className="w-full" />
              <figcaption className="type-small mt-3 text-ink-soft">Once approved, they appear in the directory. All names are demo data.</figcaption>
            </figure>
          </div>
        }
      >
        <p className="type-lead">
          Alumni keep a profile with their education, work, projects, achievements and skills. Staff verify who they are, run events and track donations.
        </p>
        <p>
          Once they’re verified, alumni can search the directory by department, programme, year, company, skill or city. Unverified accounts can’t open it at all, because it’s meant to hold real people’s details.
        </p>
      </Chapter>

      <section data-tone="dark" className="on-dark bg-dusk py-16 md:py-24">
        <div className="wrap grid gap-x-12 gap-y-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="type-heading">Who can call what</h2>
            <p className="type-body mt-4 text-ink-soft">
              There are eight permissions behind the roles, and each route checks for the one it needs. The check happens on the server, so hiding a button on the page is only there to keep things tidy.
            </p>
            <p className="type-body mt-4 text-ink-soft">Pick a role to see which routes it can use.</p>
          </div>
          <div className="md:col-span-8">
            <RouteList />
          </div>
        </div>
      </section>

      <Chapter
        title="When a session is stolen"
        wide={
          <div className="mt-12 grid gap-x-12 md:grid-cols-12">
            <ol className="md:col-span-8 md:col-start-5">
            {theft.map((step, i) => (
              <li key={i} className={`grid gap-x-8 border-t border-line py-4 sm:grid-cols-[6rem_1fr_1fr] ${step.alert ? "text-rhodo-light" : ""}`}>
                <span className="font-semibold">{step.who}</span>
                <span className="type-body">{step.what}</span>
                <span className={`type-body ${step.alert ? "font-semibold" : "text-ink-soft"}`}>{step.state}</span>
              </li>
            ))}
            </ol>
          </div>
        }
      >
        <p>
          When you sign in, you get a pass that lasts 15 minutes and a longer-lived token for getting a new pass. The token is the one worth stealing, so it only works once. Each time you use it, the server swaps it for a new one.
        </p>
        <p>If a used token turns up again, two people are probably sharing the session, so the server ends every session on that account.</p>
      </Chapter>

      <Chapter title="Behind the screens">
        <p>
          React talks to an Express API, which uses Prisma and PostgreSQL. There are 25 models. Passwords are hashed with bcrypt, and Zod checks request bodies before they reach the database.
        </p>
        <p>
          Emails aren’t sent during the request. The API saves a notification to the database and a separate worker sends it. If the mail service is down, the worker tries again after 1, 5, 15 and 60 minutes. Decisions like approving an alumnus go into an audit log. Docker Compose starts the database, API, worker and web app together.
        </p>
      </Chapter>

      <Chapter title="Where it stands">
        <p>
          The version on GitHub is the first one, in JavaScript and MySQL. This page is about the rewrite in TypeScript and PostgreSQL, which isn’t public yet. It runs locally with a mock payment provider, so it has never handled real money.
        </p>
      </Chapter>
    </CaseStudy>
  );
}
