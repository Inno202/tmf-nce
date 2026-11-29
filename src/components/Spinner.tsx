/** Small spinner shown inside a button while its action runs. */
export function Spinner({ label = 'Please wait' }: { label?: string }) {
  return <span className="spinner" role="status" aria-label={label} />;
}
