'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Train, BarChart3, List, Calendar, Zap, Settings } from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname()
  
  const menuItems = [
    { href: '/hackathon', label: 'Dashboard', icon: BarChart3 },
    { href: '/hackathon/trains', label: 'Train List', icon: List },
    { href: '/hackathon/roster', label: 'Roster', icon: Calendar },
    { href: '/hackathon/simulation', label: 'Simulation', icon: Zap },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <Train size={24} />
        </div>
        <h2>KRML SYSTEM</h2>
      </div>
      
      <nav className="sidebar-nav">
        {menuItems.map(item => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      
      <div className="sidebar-footer">
        <button className="nav-item">
          <Settings size={20} />
          <span>Settings</span>
        </button>
      </div>
    </div>
  );
}