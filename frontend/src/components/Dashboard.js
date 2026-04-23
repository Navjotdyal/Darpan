import React, { useState, useEffect, useCallback } from 'react';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { dashboard, socket } from '../api/api';

const RANGES = [
  { label: '7D', days: 7 },
  { label: '30D', days: 30 },
  { label: '60D', days: 60 },
  { label: '90D', days: 90 },
];

const formatNumber = (num) => {
  if (num == null || isNaN(num)) return '0.00';
  return Number(num).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const Dashboard = () => {
  const [activeRange, setActiveRange] = useState(30);
  const [summary, setSummary] = useState(null);
  const [trends, setTrends] = useState([]);
  const [plantData, setPlantData] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [summaryRes, trendsRes, comparisonRes, alertsRes] = await Promise.all([
        dashboard.getSummary({ days: activeRange }),
        dashboard.getTrends({ days: activeRange }),
        dashboard.getComparison({ days: activeRange }),
        dashboard.getAlerts(),
      ]);

      setSummary(summaryRes.data);
      setTrends(trendsRes.data);
      setPlantData(comparisonRes.data);
      setAlerts(alertsRes.data);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [activeRange]);

  // Initial fetch and re-fetch when range changes
  useEffect(() => {
    setLoading(true);
    fetchData();
  }, [fetchData]);

  // Socket.IO: auto-refresh when new emission is uploaded
  useEffect(() => {
    const handleUpdate = () => {
      fetchData();
    };
    socket.on('emission-update', handleUpdate);
    return () => socket.off('emission-update', handleUpdate);
  }, [fetchData]);

  // Generate electricity and coal chart data from trends
  const elecData = trends.map((t) => ({ date: t.date, val: t.electricity || 0 }));
  const coalData = trends.map((t) => ({ date: t.date, val: t.coal || 0 }));
  const co2Data = trends.map((t) => ({ date: t.date, val: t.co2 || 0 }));
  const noxSoxData = trends.map((t) => ({ date: t.date, nox: t.nox || 0, sox: t.sox || 0 }));

  const stats = [
    { title: 'TOTAL CO₂', val: formatNumber(summary?.totalCO2), unit: 'tonnes' },
    { title: 'TOTAL NOX', val: formatNumber(summary?.totalNOx), unit: 'kilograms' },
    { title: 'TOTAL SOX', val: formatNumber(summary?.totalSOx), unit: 'kilograms' },
    { title: 'ELECTRICITY', val: formatNumber(summary?.totalElectricity), unit: 'MWh' },
  ];

  if (loading && !summary) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-textMuted font-sans">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <div className="text-sm font-mono tracking-wider uppercase">Loading telemetry data...</div>
      </div>
    );
  }

  const hasData = summary && summary.dataPoints > 0;

  return (
    <div className="h-full flex flex-col space-y-4 text-textMain font-sans pb-4">
      
      {/* Header Area */}
      <div className="flex justify-between items-end mb-2">
        <div>
          <div className="text-[10px] text-textMuted tracking-[0.2em] font-bold uppercase mb-1">Command Deck</div>
          <h1 className="text-3xl font-black tracking-tight mb-1">Operational Dashboard</h1>
          <p className="text-xs text-textMuted font-medium">
            Real-time environmental telemetry across all monitored units.
            {summary?.dataPoints > 0 && <span className="text-primary ml-2">({summary.dataPoints} records)</span>}
          </p>
        </div>
        <div className="flex gap-2">
          {RANGES.map(({ label, days }) => (
            <button 
              key={label}
              onClick={() => setActiveRange(days)}
              className={`px-3 py-1 text-xs font-mono font-bold border transition-colors ${
                activeRange === days 
                  ? 'border-primary text-primary bg-primary/5' 
                  : 'border-border text-textMuted bg-[#0d0d0f] hover:border-primary/50 hover:text-primary/70'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Top 4 Stat Cards */}
      <div className="grid grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-[#111115] border border-[#222226] p-4 flex flex-col justify-center h-[100px] relative overflow-hidden">
            <div className="text-[10px] font-bold text-textMuted tracking-wider uppercase mb-1">{stat.title}</div>
            <div className="text-2xl font-black tracking-tight">{stat.val}</div>
            <div className="text-[10px] text-[#555566] font-mono mt-1">{stat.unit}</div>
            {loading && (
              <div className="absolute top-2 right-2">
                <div className="w-3 h-3 border border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
          </div>
        ))}
      </div>

      {!hasData ? (
        /* Empty State */
        <div className="flex-1 bg-[#111115] border border-[#222226] flex flex-col items-center justify-center p-12">
          <div className="w-16 h-16 border-2 border-dashed border-[#333340] rounded-full flex items-center justify-center mb-6">
            <span className="text-3xl opacity-30">📊</span>
          </div>
          <div className="text-lg font-bold text-white mb-2">No Emission Data Yet</div>
          <div className="text-sm text-textMuted text-center max-w-md">
            Upload PDF reports via the <span className="text-primary font-bold">Ingest</span> page to populate the dashboard with live CO₂, NOx, SOx, and electricity data.
          </div>
        </div>
      ) : (
        <>
          {/* Main Middle Section: Big Chart + Alerts */}
          <div className="grid grid-cols-4 gap-4 h-[300px]">
            {/* Left Big Chart */}
            <div className="col-span-3 bg-[#111115] border border-[#222226] p-4 flex flex-col relative">
              <div className="mb-2">
                <div className="text-[10px] font-bold text-textMuted tracking-wider uppercase">CO₂ EMISSIONS</div>
                <div className="text-sm font-bold">Daily trajectory - tonnes</div>
              </div>
              <div className="absolute top-4 right-4 text-[10px] text-textMuted font-mono">CH_01</div>
              <div className="flex-1 w-full mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={co2Data}>
                    <defs>
                      <linearGradient id="colorCO2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1b84ff" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#1b84ff" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="1 4" stroke="#222226" vertical={true} />
                    <XAxis dataKey="date" stroke="#555566" tick={{fill: '#555566', fontSize: 10}} tickLine={false} axisLine={false} minTickGap={15} />
                    <YAxis stroke="#555566" tick={{fill: '#555566', fontSize: 10}} tickLine={false} axisLine={false} width={50} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0a0a0c', border: '1px solid #222226', fontSize: '12px' }} 
                      itemStyle={{ color: '#1b84ff' }} 
                    />
                    <Area type="linear" dataKey="val" stroke="#1b84ff" strokeWidth={2} fillOpacity={1} fill="url(#colorCO2)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Right Active Alerts */}
            <div className="col-span-1 bg-[#111115] border border-[#222226] p-4 flex flex-col">
              <div className="mb-4 border-b border-[#222226] pb-2">
                <div className="text-[10px] font-bold text-textMuted tracking-wider uppercase">ACTIVE ALERTS</div>
                <div className="text-sm font-bold text-white">Threshold events</div>
              </div>
              <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                {alerts.length > 0 ? alerts.map((alert, i) => (
                  <div key={i} className="text-xs">
                    <div className="text-alert font-bold flex items-center gap-1 mb-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-alert inline-block"></span>
                      {alert.unit}
                    </div>
                    <div className="text-textMuted font-mono text-[10px] leading-relaxed">
                      {alert.msg}
                    </div>
                  </div>
                )) : (
                  <div className="text-xs text-textMuted font-mono text-center mt-4">
                    No active alerts
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Section: 4 small charts */}
          <div className="grid grid-cols-2 gap-4 h-[220px]">
            
            {/* NOX VS SOX */}
            <div className="bg-[#111115] border border-[#222226] p-3 flex flex-col">
              <div className="text-[10px] font-bold text-textMuted tracking-wider uppercase mb-2">NOX VS SOX - DAILY KG</div>
              <div className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={noxSoxData}>
                    <CartesianGrid strokeDasharray="1 4" stroke="#222226" vertical={false} />
                    <XAxis dataKey="date" stroke="#555566" tick={{fill: '#555566', fontSize: 9}} tickLine={false} axisLine={false} minTickGap={20} />
                    <YAxis stroke="#555566" tick={{fill: '#555566', fontSize: 9}} tickLine={false} axisLine={false} width={40} />
                    <Tooltip contentStyle={{ backgroundColor: '#0a0a0c', border: '1px solid #222226', fontSize: '10px' }} />
                    <Line type="linear" dataKey="nox" stroke="#00ffaa" strokeWidth={1.5} dot={false} />
                    <Line type="linear" dataKey="sox" stroke="#eab308" strokeWidth={1.5} dot={false} />
                    <Legend verticalAlign="bottom" height={10} iconType="plainline" iconSize={10} wrapperStyle={{ fontSize: '9px', color: '#555566' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* PLANT-WISE CO2 */}
            <div className="bg-[#111115] border border-[#222226] p-3 flex flex-col">
              <div className="text-[10px] font-bold text-textMuted tracking-wider uppercase mb-2">PLANT-WISE CO₂ SHARE</div>
              <div className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={plantData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="1 4" stroke="#222226" vertical={false} />
                    <XAxis dataKey="name" stroke="#555566" tick={{fill: '#555566', fontSize: 9}} tickLine={false} axisLine={false} />
                    <YAxis stroke="#555566" tick={{fill: '#555566', fontSize: 9}} tickLine={false} axisLine={false} width={40} />
                    <Tooltip cursor={{fill: '#1a1a20'}} contentStyle={{ backgroundColor: '#0a0a0c', border: '1px solid #222226', fontSize: '10px' }} />
                    <Bar dataKey="val" fill="#1b84ff" barSize={80} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Bottom Section Row 2 */}
          <div className="grid grid-cols-2 gap-4 h-[220px]">
            {/* ELECTRICITY DRAW */}
            <div className="bg-[#111115] border border-[#222226] p-3 flex flex-col">
              <div className="text-[10px] font-bold text-textMuted tracking-wider uppercase mb-2">ELECTRICITY DRAW - MWH/DAY</div>
              <div className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={elecData}>
                    <CartesianGrid strokeDasharray="1 4" stroke="#222226" vertical={false} />
                    <XAxis dataKey="date" stroke="#555566" tick={{fill: '#555566', fontSize: 9}} tickLine={false} axisLine={false} minTickGap={20} />
                    <YAxis stroke="#555566" tick={{fill: '#555566', fontSize: 9}} tickLine={false} axisLine={false} width={40} domain={['auto', 'auto']} />
                    <Tooltip contentStyle={{ backgroundColor: '#0a0a0c', border: '1px solid #222226', fontSize: '10px' }} />
                    <Line type="step" dataKey="val" stroke="#00e5ff" strokeWidth={1.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* COAL CONSUMPTION */}
            <div className="bg-[#111115] border border-[#222226] p-3 flex flex-col">
              <div className="text-[10px] font-bold text-textMuted tracking-wider uppercase mb-2">COAL CONSUMPTION - TONNES/DAY</div>
              <div className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={coalData}>
                    <defs>
                      <linearGradient id="colorCoal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="1 4" stroke="#222226" vertical={false} />
                    <XAxis dataKey="date" stroke="#555566" tick={{fill: '#555566', fontSize: 9}} tickLine={false} axisLine={false} minTickGap={20} />
                    <YAxis stroke="#555566" tick={{fill: '#555566', fontSize: 9}} tickLine={false} axisLine={false} width={40} domain={['auto', 'auto']} />
                    <Tooltip contentStyle={{ backgroundColor: '#0a0a0c', border: '1px solid #222226', fontSize: '10px' }} />
                    <Area type="monotone" dataKey="val" stroke="#ef4444" strokeWidth={1.5} fillOpacity={1} fill="url(#colorCoal)" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}

    </div>
  );
};

export default Dashboard;
