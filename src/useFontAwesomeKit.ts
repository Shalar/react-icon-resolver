import { useEffect } from 'react';

const KIT_URL = /^https:\/\/[a-z0-9.-]+(?::\d+)?\/[0-9a-f]{10}\.js$/;
const loaded = new Set<string>();

/**
 * Loads a Font Awesome Kit script once per page, e.g. with `FontAwesomeProvider.kitScriptUrl`.
 * Accepts only `https://<host>/<10-hex kit code>.js`. Does nothing during server rendering.
 * For Font Awesome Free, load its stylesheet the usual way instead.
 */
export function useFontAwesomeKit(url: string | undefined): void {
  useEffect(() => {
    if (url === undefined || !KIT_URL.test(url) || loaded.has(url)) return;
    loaded.add(url);
    if (document.querySelector(`script[data-fontawesome-kit="${CSS.escape(url)}"]`) !== null) return;
    const script = document.createElement('script');
    script.src = url;
    script.crossOrigin = 'anonymous';
    script.async = true;
    script.dataset['fontawesomeKit'] = url;
    document.head.appendChild(script);
  }, [url]);
}

/** Test helper: forget which kits were loaded. */
export function resetFontAwesomeKitsForTests(): void {
  loaded.clear();
}
