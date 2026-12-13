import { NavLink } from 'react-router-dom';
import Button from '@/components/ui/Button';
import MenuButton from '@/components/ui/MenuButton';
import { useAuth } from '@/hooks/useAuth';
import { useMenu } from '@/hooks/useMenu';
import '@/styles/menu.css';

export default function Sidebar({ title, items }) {
  const { logout } = useAuth();
  const { open, toggle, close } = useMenu(700);
  const links = [...items, { to: '/', label: 'Public site' }];

  return (
    <aside className={`sidebar has-menu ${open ? 'is-open' : ''}`}>
      <strong>{title}</strong>
      <MenuButton open={open} onClick={toggle} controls="dashboard-menu" />
      <div id="dashboard-menu" className="menu-links">
        {links.map((item, i) => (
          <NavLink key={item.to} to={item.to} end onClick={close} style={{ '--i': i }}>
            {item.label}
          </NavLink>
        ))}
        <Button onClick={logout}>Log out</Button>
      </div>
    </aside>
  );
}
