import { NavLink } from 'react-router-dom';
import { publicNav } from '@/config/navigation';
import { useAuth } from '@/hooks/useAuth';
import { homePathFor } from '@/routes/homePath';

export default function Navbar() {
  const { user } = useAuth();
  return (
    <nav className="navbar">
      <NavLink to="/" className="brand">Rim Reapers</NavLink>
      {publicNav.map((item) => (
        <NavLink key={item.to} to={item.to}>{item.label}</NavLink>
      ))}
      <NavLink to={user ? homePathFor(user) : '/login'}>{user ? 'Dashboard' : 'Login'}</NavLink>
    </nav>
  );
}
