import { createRoot, hydrateRoot } from "react-dom/client";
import { currentPath } from "../lib/paths";
import "../styles.css";
import { findPage } from "./pages";
import { Shell } from "./shell";

const page = findPage(currentPath(location.pathname));
const root = document.getElementById("root")!;
const { default: Content } = await page.load();

const app = (
  <Shell path={page.path}>
    <Content />
  </Shell>
);

// The production build ships finished HTML for every page. In development the root is empty.
if (root.dataset.page === page.path) {
  hydrateRoot(root, app);
} else {
  document.title = page.title;
  createRoot(root).render(app);
}
