import type { CSSProperties } from "react";
import { can, routeGroups, type Role, type Route } from "../../data/routes";

/** Windows per floor on wide screens. Phones give every tower a single column. */
const columns = [2, 1, 1, 2, 1, 2, 1, 2, 1, 2, 1, 1, 2];
/** Empty wall under the lowest window, in rem, so that the roofs make a skyline. */
const base = [3.4, 5.6, 1.6, 6.8, 1.2, 4.6, 7.4, 3, 5.2, 2.2, 6.2, 1.4, 3.8];

interface Props {
  role: Role;
  hover?: Route | null;
  onHover?: (route: Route | null) => void;
  names?: boolean;
}

/** AlumniHub’s API as a city: one tower per group of routes, one window per route. */
export function Skyline({ role, hover, onHover, names }: Props) {
  return (
    <ul className="skyline" onPointerLeave={onHover && (() => onHover(null))}>
      {routeGroups.map((group, t) => (
        <li key={group.name} className="tower" style={{ "--cols": columns[t], "--base": `clamp(0.6rem, ${base[t]! * 0.75}vw, ${base[t]}rem)` } as CSSProperties}>
          <div className="tower-body" aria-hidden="true">
            {group.routes.map((route, i) => (
              <span
                key={route.method + route.path + (can(role, route) ? role : "")}
                className="pane"
                data-lit={can(role, route) || undefined}
                data-hover={hover === route || undefined}
                style={{ "--delay": `${((t * 7 + i * 5) % 13) * 45}ms`, "--curtain": [0, 38, 0, 0, 62, 0, 24][(t * 5 + i * 3) % 7] } as CSSProperties}
                onPointerEnter={onHover && (() => onHover(route))}
                onPointerDown={onHover && (() => onHover(route))}
              />
            ))}
          </div>
          {names && (
            <span className="type-small absolute inset-x-0 top-full pt-3 text-center !text-[0.8125rem] leading-tight text-ink-soft max-lg:sr-only">
              {group.name}
              <span className="sr-only">
                : {group.routes.filter((route) => can(role, route)).length} of {group.routes.length}
              </span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
