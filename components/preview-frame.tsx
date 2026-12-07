"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function PreviewFrame({
  mobile,
  tablet = false,
  children,
}: {
  mobile: boolean;
  tablet?: boolean;
  children: ReactNode;
}) {
  const container = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const width = mobile ? 360 : tablet ? 720 : 960;
  const [scale, setScale] = useState(mobile ? 0.8 : 0.48);
  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const resize = () => setScale(Math.min(1, element.clientWidth / width));
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => observer.disconnect();
  }, [width]);
  useEffect(() => {
    scroller.current?.scrollTo(0, 0);
  }, [width]);
  return (
    <div
      className={"preview-frame-area" + (mobile ? " is-mobile" : "")}
      ref={container}
    >
      <div className="preview-frame-mask" style={{ width: width * scale }}>
        <div
          className="preview-frame-scroller"
          data-preview-scroller
          tabIndex={0}
          aria-label={
            mobile
              ? "Mobile invitation preview"
              : tablet
                ? "Tablet invitation preview"
                : "Desktop invitation preview"
          }
          ref={scroller}
          style={{
            width,
            height: "calc(var(--preview-height) / " + scale + ")",
            transform: "scale(" + scale + ")",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
