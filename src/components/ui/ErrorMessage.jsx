export default function ErrorMessage({ error }) {
  return <p role="alert" className="error">{error?.message || 'Something went wrong.'}</p>;
}
