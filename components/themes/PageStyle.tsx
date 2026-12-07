"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * A document-wide <style> that only applies while its page is on screen.
 *
 * With Cache Components, client navigation keeps the previous page mounted but
 * hidden (React `<Activity>`), so a plain <style> would keep styling `:root`
 * after you leave its page. React destroys a hidden page's effects, so the
 * cleanup below switches the sheet off (`media="not all"`) the moment the page
 * is hidden, and the effect switches it back on when the page is shown again.
 * It is server-rendered without `media`, so the first paint is already right.
 */
export function PageStyle({ css }: { css: string }) {
  const ref = useRef<HTMLStyleElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.removeAttribute("media");
    return () => {
      el.media = "not all";
    };
  }, []);
  return <style ref={ref}>{css}</style>;
}
