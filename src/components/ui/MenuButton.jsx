// 3x3 dot matrix that turns into an X when the menu is open.
export default function MenuButton({ open, onClick, controls }) {
  return (
    <button
      type="button"
      className="menu-btn"
      onClick={onClick}
      aria-expanded={open}
      aria-controls={controls}
      aria-label={open ? 'Close menu' : 'Open menu'}
    >
      {Array.from({ length: 9 }, (_, i) => <i key={i} />)}
    </button>
  );
}
