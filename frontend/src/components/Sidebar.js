import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, UploadCloud, TrendingUp, FileText, Factory, AlertTriangle, Cpu } from 'lucide-react';
import nflLogo from '../assets/nfl-logo.jpg';

const Sidebar = () => {
  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={14} strokeWidth={1.5} /> },
    { name: 'Ingest', path: '/ingest', icon: <UploadCloud size={14} strokeWidth={1.5} /> },
    { name: 'Forecast', path: '/forecast', icon: <TrendingUp size={14} strokeWidth={1.5} /> },
    { name: 'Reports', path: '/reports', icon: <FileText size={14} strokeWidth={1.5} /> },
    { name: 'Plants', path: '/plants', icon: <Factory size={14} strokeWidth={1.5} /> },
    { name: 'Alerts', path: '/alerts', icon: <AlertTriangle size={14} strokeWidth={1.5} /> },
    { name: 'AI Insights', path: '/insights', icon: <Cpu size={14} strokeWidth={1.5} /> },
  ];

  return (
    <div className="w-[180px] bg-[#0d0d0f] border-r border-border h-screen fixed top-0 left-0 flex flex-col z-20 font-sans">
      <div className="border-b border-border flex flex-col items-center py-3 px-3 gap-1.5 shrink-0">
        <img
          src={nflLogo}
          alt="NFL Logo"
          className="w-10 h-10 object-contain"
          style={{ filter: 'drop-shadow(0 0 6px rgba(255,255,255,0.08))' }}
        />
        <h1 className="text-[10px] font-black text-white tracking-widest uppercase leading-none">DARPAN</h1>
      </div>
      
      <div className="px-4 py-4 text-[10px] font-bold text-textMuted tracking-widest uppercase">
        SYSTEM
      </div>

      <nav className="flex-1 px-2 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 text-xs transition-colors duration-0 ${
                isActive
                  ? 'bg-[#18181b] text-white border-l border-primary font-medium'
                  : 'text-textMuted hover:text-white hover:bg-border/30 font-medium'
              }`
            }
          >
            {item.icon}
            <span className="tracking-wide">{item.name}</span>
          </NavLink>
        ))}
      </nav>
      
      <div className="p-4 flex justify-center border-t border-border mt-auto">
        <span className="text-[10px] text-textMuted font-mono">v1.0.4-STABLE</span>
      </div>
    </div>
  );
};

export default Sidebar;
