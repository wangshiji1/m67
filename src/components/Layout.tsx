import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BarChart3, LayoutDashboard, FileBarChart, Home, Menu, X } from 'lucide-react';
import { cn } from '../lib/utils';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  const navItems = [
    { path: '/', label: '首页', icon: Home },
    { path: '/dashboard', label: '可视化大屏', icon: LayoutDashboard },
    { path: '/reports', label: '多维查询报表', icon: FileBarChart },
  ];

  return (
    <div className="min-h-screen bg-dark-bg bg-grid">
      <header className="fixed top-0 left-0 right-0 z-50 bg-glass border-b border-dark-border">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden text-neon-cyan"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-8 h-8 text-neon-cyan" />
              <h1 className="text-xl font-bold font-display text-gradient-cyan">
                网约车大数据分析平台
              </h1>
            </div>
          </div>
          <div className="hidden lg:flex items-center gap-2">
            {navItems.map((item) => (
              <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300",
                location.pathname === item.path
                  ? "bg-neon-cyan/20 text-neon-cyan border-glow-cyan"
                  : "text-gray-400 hover:text-neon-cyan hover:bg-dark-card"
              )}
            >
              <item.icon size={18} />
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
          </div>
          <div className="flex items-center gap-3">
            <div className="text-sm text-gray-400">
              <span className="text-neon-green">● </span>
              实时更新中
            </div>
          </div>
        </div>
      </header>

      <aside
        className={cn(
          "fixed top-[73px] left-0 bottom-0 w-64 bg-glass border-r border-dark-border z-40 transform transition-transform duration-300 z-40",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <nav className="p-4 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300",
                location.pathname === item.path
                  ? "bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/50"
                  : "text-gray-400 hover:text-neon-cyan hover:bg-dark-card"
              )}
              onClick={() => setSidebarOpen(false)}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="pt-[73px] lg:pl-64">
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
};
