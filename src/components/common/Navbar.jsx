import { NavLink } from 'react-router-dom';
import MenuButton from '@/components/ui/MenuButton';
import { publicNav } from '@/config/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useMenu } from '@/hooks/useMenu';
import { homePathFor } from '@/routes/homePath';
import '@/styles/menu.css';
import '@/styles/navigation.css';

export default function Navbar() {
  const { user } = useAuth();
  const { open, toggle, close } = useMenu(1100);
  const links = [
    ...publicNav,
    user ? { to: homePathFor(user), label: 'Dashboard' } : { to: '/login', label: 'Login' },
  ];

  return (
    <nav className={`navbar has-menu ${open ? 'is-open' : ''}`}>
      <NavLink to="/" className="brand" onClick={close}>Rim Reapers</NavLink>
      <MenuButton open={open} onClick={toggle} controls="site-menu" />
      <div id="site-menu" className="menu-links">
        {links.map((item, i) => (
          <NavLink key={item.to} to={item.to} onClick={close} style={{ '--i': i }}>
            {item.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
