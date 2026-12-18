/** Structured data for search engines. Nothing, when data is undefined. */
export function JsonLd({
  data,
}: {
  data: Record<string, unknown> | undefined;
}) {
  if (!data) return null;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        // "<" escaped, so that no text can close the script tag.
        __html: JSON.stringify({
          "@context": "https://schema.org",
          ...data,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
