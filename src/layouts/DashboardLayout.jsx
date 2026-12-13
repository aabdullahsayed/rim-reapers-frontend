import { Outlet } from 'react-router-dom';
import Sidebar from '@/components/common/Sidebar';

export default function DashboardLayout({ title, items }) {
  return (
    <div className="dashboard">
      <Sidebar title={title} items={items} />
      <main className="container"><Outlet /></main>
    </div>
  );
}
