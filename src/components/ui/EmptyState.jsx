export default function EmptyState({ text = 'Nothing here yet.' }) {
  return <p className="muted">{text}</p>;
}
