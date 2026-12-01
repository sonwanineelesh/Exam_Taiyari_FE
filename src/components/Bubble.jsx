export default function Bubble({ label, state = 'idle', disabled = false, onClick, title }) {
  const className = [
    'bubble',
    state === 'idle' ? '' : `bubble-${state}`,
  ].filter(Boolean).join(' ');

  return (
    <button
      type="button"
      className={className}
      disabled={disabled}
      onClick={onClick}
      title={title}
      aria-label={title}
    >
      {label}
    </button>
  );
}
