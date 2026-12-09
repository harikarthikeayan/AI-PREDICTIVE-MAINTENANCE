export default function Panel({ title, action, children, className = "" }) {
  return (
    <section className={`panel ${className}`}>
      {(title || action) && (
        <header className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="panel-title mb-0">{title}</h2>}
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
