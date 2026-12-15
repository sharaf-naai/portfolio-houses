// Tiny shared flag so sections (e.g. the hero reveal) can wait for the loader to finish.
type Listener = () => void;

let done = false;
const listeners = new Set<Listener>();

export function markLoaderDone() {
  if (done) return;
  done = true;
  listeners.forEach((fn) => fn());
  listeners.clear();
}

/** Calls `fn` once the loader is gone (immediately if it already is). Returns an unsubscribe. */
export function onLoaderDone(fn: Listener) {
  if (done) {
    fn();
    return () => {};
  }
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export const LOADER_KEY = "tw-loader-seen";

/**
 * Runs inline in <head> before first paint: marks <html> so the loader is either
 * skipped (already seen this session) or the page is locked while it plays, and
 * hides intro elements (data-intro) until their animation takes over.
 */
export const loaderBootScript = `(function(){var d=document.documentElement;d.setAttribute("data-intro","");try{if(sessionStorage.getItem("${LOADER_KEY}")){d.setAttribute("data-loader-seen","");return}}catch(e){}d.setAttribute("data-loading","")})();`;
