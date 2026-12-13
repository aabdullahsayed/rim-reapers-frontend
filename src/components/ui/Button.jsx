export default function Button({ className = '', type = 'button', ...props }) {
  return <button type={type} className={`btn ${className}`} {...props} />;
}
