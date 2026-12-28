import { renderToString } from "react-dom/server";
import { profile, site } from "../content";
import { notFound, pages, type Page } from "./pages";
import { Shell } from "./shell";

export { profile, site };
export const allPages = [...pages, notFound];

export async function render(page: Page): Promise<string> {
  const { default: Content } = await page.load();
  return renderToString(
    <Shell path={page.path}>
      <Content />
    </Shell>,
  );
}
