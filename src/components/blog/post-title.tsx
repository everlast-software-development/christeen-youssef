/**
 * An article's title, with words like "hands-on" and "scar-free" kept whole.
 * Balanced headings are happy to break at a hyphen, and in type this size the
 * half left at the end of the line reads as a word of its own.
 */
export function PostTitle({ children }: { children: string }) {
  return children.split(/(\S+-\S+)/).map((part, index) =>
    index % 2 ? (
      <span key={index} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
