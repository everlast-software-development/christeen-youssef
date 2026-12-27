/**
 * The mark on anything that unfolds. Two strokes, and opening closes the upright
 * one into the other. The `<details>` it sits in needs the `group` class.
 */
export function FoldMark() {
  return (
    <span aria-hidden className="relative size-4 shrink-0 text-eosin-deep">
      <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-current" />
      <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-current transition-transform duration-500 ease-part group-open:scale-y-0" />
    </span>
  );
}
