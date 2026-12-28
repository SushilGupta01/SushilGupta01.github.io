import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { Footer } from "../components/footer";
import { Header } from "../components/header";

export function Shell({ path, children }: { path: string; children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <a
          href="#content"
          className="fixed left-4 top-0 z-50 -translate-y-full bg-white px-4 py-3 font-semibold focus:translate-y-4"
        >
          Skip to content
        </a>
        <Header path={path} />
        <main id="content" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
      </MotionConfig>
    </LazyMotion>
  );
}
