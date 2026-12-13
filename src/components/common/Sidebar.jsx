import { NavLink } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import Button from '@/components/ui/Button';

export default function Sidebar({ title, items }) {
  const { logout } = useAuth();
  return (
    <aside className="sidebar">
      <strong>{title}</strong>
      {items.map((item) => (
        <NavLink key={item.to} to={item.to} end>{item.label}</NavLink>
      ))}
      <NavLink to="/">Public site</NavLink>
      <Button onClick={logout}>Log out</Button>
    </aside>
  );
}
