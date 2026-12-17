export function observeResize(
  element: HTMLElement,
  callback: (entry: ResizeObserverEntry) => void,
): () => void {
  const observer = new ResizeObserver((entries) => {
    const first = entries[0];
    if (first) callback(first);
  });
  observer.observe(element);
  return () => observer.disconnect();
}
