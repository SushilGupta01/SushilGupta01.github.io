import { Fragment, useState } from "react";
import { can, countFor, routeGroups, type Role } from "../../data/routes";
import { RolePicker } from "./role-picker";

/** Every route by name, on a dark ground. */
export function RouteList() {
  const [role, setRole] = useState<Role>("Alumnus");
  return (
    <div>
      <RolePicker name="study-role" value={role} onChange={setRole} />
      <p className="type-body mt-3 text-ink-soft" aria-live="polite">
        {countFor(role)} of 66 routes work.
      </p>
      <div className="mt-8 gap-x-10 sm:columns-2">
        {routeGroups.map((group) => (
          <section key={group.name} className="mb-7 break-inside-avoid">
            <h3 className="font-semibold">{group.name}</h3>
            <ul className="type-small mt-1.5">
              {group.routes.map((route) => {
                const open = can(role, route);
                return (
                  <li key={route.method + route.path} className={`flex gap-3 py-0.5 transition-colors duration-300 ${open ? "text-amber" : "text-[#7b9a9b]"}`}>
                    <span className="w-14 shrink-0">{route.method}</span>
                    <span className="min-w-0">
                      {route.path.split("/").map((part, i) => (
                        <Fragment key={i}>
                          {i > 0 && "/"}
                          <wbr />
                          {part}
                        </Fragment>
                      ))}
                      {!open && <span className="sr-only"> (refused)</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
