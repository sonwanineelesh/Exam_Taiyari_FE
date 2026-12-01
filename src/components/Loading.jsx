export function Loading({ text = 'Loading…' }) {
  return <p className="muted" role="status">{text}</p>;
}

export function ErrorNote({ error }) {
  return (
    <p className="error" role="alert">
      {error instanceof Error ? error.message : String(error)}
    </p>
  );
}
