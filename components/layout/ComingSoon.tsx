/** ⚠ Placeholder page: the real content comes from the client. */
export function ComingSoon({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="container-ampy section-y">
      <h1 className="text-display font-semibold">{title}</h1>
      <p className="mt-6 text-lead text-muted-ink">Content coming soon.</p>
      {children}
    </div>
  );
}
