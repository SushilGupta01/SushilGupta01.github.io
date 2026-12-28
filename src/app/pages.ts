import type { ComponentType } from "react";
import { projects, site } from "../content";

export interface Page {
  path: string;
  title: string;
  description: string;
  /** colour behind the browser's own toolbar */
  theme: string;
  load: () => Promise<{ default: ComponentType }>;
}

export const pages: Page[] = [
  {
    path: "/",
    title: site.title,
    description: site.description,
    theme: "#050f13",
    load: () => import("../pages/home"),
  },
  {
    path: `/work/${projects.bearing.slug}/`,
    title: "Bearing Health Monitoring, a case study",
    description:
      "How I caught all four bearing failures in NASA's run-to-failure data a median 9.6 days early, and where the method still breaks.",
    theme: "#050f13",
    load: () => import("../pages/bearing"),
  },
  {
    path: `/work/${projects.captions.slug}/`,
    title: "Image Caption Generator, a case study",
    description:
      "A frozen ResNet50 and a Transformer decoder trained on 8,091 photos: what it writes, why it overfits and what I would change.",
    theme: "#050f13",
    load: () => import("../pages/captions"),
  },
  {
    path: `/work/${projects.alumnihub.slug}/`,
    title: "AlumniHub, a case study",
    description:
      "An alumni portal with 66 API routes, four levels of access and sign-in sessions that shut down when a token is stolen.",
    theme: "#050f13",
    load: () => import("../pages/alumnihub"),
  },
];

export const notFound: Page = {
  path: "/404",
  title: "Page not found",
  description: site.description,
  theme: "#050f13",
  load: () => import("../pages/not-found"),
};

export const findPage = (path: string) => pages.find((page) => page.path === path) ?? notFound;
