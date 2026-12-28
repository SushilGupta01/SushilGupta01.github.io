const base = import.meta.env.BASE_URL.replace(/\/$/, "");

/** Turns a site path such as "/work/alumnihub/" into one that also works under a sub-path host. */
export const to = (path: string) => base + path;

/** The reverse, for the address bar: always starts and ends with a slash. */
export function currentPath(pathname: string): string {
  const path = pathname.slice(base.length).replace(/index\.html$/, "");
  return path.endsWith("/") ? path : `${path}/`;
}
