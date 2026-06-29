import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import nflLogo from '../assets/nfl-logo.jpg';

const Layout = ({ children }) => {
  const [time, setTime] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(
        new Date().toISOString().split('T')[0] + ' ' + 
        new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute:'2-digit' }) + ' UTC'
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-background bg-grid-pattern text-textMain flex font-sans overflow-hidden">
      <Sidebar />
      <div className="flex-1 ml-[180px] flex flex-col h-screen overflow-hidden relative">
        {/* Top bar */}
        <header className="h-10 border-b border-border bg-background/80 flex items-center px-6 sticky top-0 z-10 text-[10px] tracking-widest font-mono shrink-0">
          <div className="flex items-center gap-3">
            <img src={nflLogo} alt="NFL" className="w-5 h-5 object-contain bg-white rounded p-0.5" />
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse"></span>
              <span className="font-bold text-secondary uppercase">LIVE FEED - ONLINE</span>
            </div>
          </div>
          <div className="ml-auto text-textMuted flex items-center gap-4">
            <span>{time}</span>
            <span className="cursor-pointer hover:text-white border border-border p-1 rounded bg-surface">⚙</span>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-20">
          <div className="max-w-[1600px] mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
