import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

interface Props {
  id?: string;
  as?: "h2" | "h3";
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/** A section heading that slides into place the first time it is scrolled to. */
export function Title({ id, as: Tag = "h2", className = "", style, children }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const heading = ref.current;
    if (!heading || heading.getBoundingClientRect().top < window.innerHeight) return;
    heading.dataset.reveal = "waiting";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        heading.dataset.reveal = "shown";
        observer.disconnect();
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(heading);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref} id={id} data-reveal="shown" style={style} className={className.includes("company") ? className : `type-title ${className}`}>
      <span>{children}</span>
    </Tag>
  );
}
