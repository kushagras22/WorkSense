// Runs a change inside a view transition, or straight away where the browser
// doesn't support them or the visitor prefers less motion. The name goes on
// <html data-vt="...">, which globals.css uses to pick the animation.
export function withViewTransition(name, change) {
  const root = document.documentElement;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || !document.startViewTransition) {
    change();
    return;
  }

  root.dataset.vt = name;
  const transition = document.startViewTransition(change);
  // "ready" rejects when a newer transition replaces this one, which is fine
  transition.ready.catch(() => {});
  transition.finished
    .catch(() => {})
    .finally(() => {
      if (root.dataset.vt === name) delete root.dataset.vt;
    });
}
