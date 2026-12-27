/** Structured data, for search engines. Renders nothing a reader sees. */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        // Escaped so that no string in the data can close the script early.
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  );
}
