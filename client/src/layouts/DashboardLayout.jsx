import { NavLink, Outlet } from 'react-router-dom';
import {
  GitCompareArrows,
  Heart,
  LayoutDashboard,
  MessageSquareText,
  Settings,
  Sparkles,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const links = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/garage', label: 'My Garage', icon: Heart },
  { to: '/comparisons', label: 'Comparison History', icon: GitCompareArrows },
  { to: '/my-reviews', label: 'My Reviews', icon: MessageSquareText },
  { to: '/recommend', label: 'Finder Quiz', icon: Sparkles },
  { to: '/settings', label: 'Profile Settings', icon: Settings },
];

export default function DashboardLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#080B12]">
      <Navbar />
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <aside className="lg:col-span-3">
            <div className="surface-card p-3 sticky top-24">
              <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                User Workspace
              </p>
              <nav className="space-y-1">
                {links.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#2563EB] text-white'
                          : 'text-slate-600 dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-[#F8FAFC]'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{label}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
          </aside>
          <main className="lg:col-span-9 min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
      <Footer />
    </div>
  );
}
