import React, { useState, useEffect, useCallback } from 'react';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Legend, Cell,
} from 'recharts';
import { dashboard, socket } from '../api/api';
import {
  Activity, Zap, Wind, Flame, AlertTriangle, TrendingUp, RefreshCw,
} from 'lucide-react';

/* ─── Constants ─────────────────────────────────────────────────────────────── */
const RANGES = [
  { label: '7D',  days: 7  },
  { label: '30D', days: 30 },
  { label: '60D', days: 60 },
  { label: '90D', days: 90 },
];

const PLANT_COLORS = [
  '#1b84ff', '#00ffaa', '#f59e0b', '#a855f7', '#ef4444', '#00e5ff', '#10b981',
];

const TOOLTIP_STYLE = {
  contentStyle: {
    backgroundColor: '#0a0a0c',
    border: '1px solid #2a2a30',
    borderRadius: 2,
    fontSize: 11,
    fontFamily: 'monospace',
  },
  itemStyle: { padding: '1px 0' },
  cursor: { stroke: '#333340', strokeWidth: 1 },
};

const AXIS_PROPS = {
  tick: { fill: '#555566', fontSize: 9, fontFamily: 'monospace' },
  tickLine: false,
  axisLine: false,
};

/* ─── Helpers ─────────────────────────────────────────────────────────────── */
const fmtNum = (n) => {
  if (n == null || isNaN(n)) return '0.00';
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(2) + 'M';
  if (n >= 1_000)     return (n / 1_000).toFixed(2) + 'K';
  return Number(n).toFixed(2);
};

/* ─── Stat Card ──────────────────────────────────────────────────────────── */
const StatCard = ({ title, val, unit, color, Icon, loading, trend }) => (
  <div
    className="bg-[#111115] border border-[#222226] p-5 flex flex-col gap-1 relative overflow-hidden hover:border-[#333340] transition-colors"
    style={{ borderTop: `2px solid ${color}` }}
  >
    <div className="flex items-center justify-between mb-1">
      <div className="text-[10px] font-black text-textMuted tracking-widest uppercase">{title}</div>
      <div
        className="w-7 h-7 flex items-center justify-center"
        style={{ backgroundColor: color + '18', border: `1px solid ${color}30` }}
      >
        <Icon size={13} style={{ color }} />
      </div>
    </div>
    <div className="text-[28px] font-black tracking-tight leading-none" style={{ color }}>
      {loading ? (
        <span className="text-textMuted text-lg">—</span>
      ) : val}
    </div>
    <div className="text-[10px] text-[#444455] font-mono mt-0.5">{unit}</div>
    {loading && (
      <div className="absolute top-2 right-2 w-3 h-3 border border-primary border-t-transparent rounded-full animate-spin" />
    )}
  </div>
);

/* ─── Chart Card ─────────────────────────────────────────────────────────── */
const ChartCard = ({ title, subtitle, tag, children }) => (
  <div className="bg-[#111115] border border-[#222226] p-4 flex flex-col hover:border-[#2a2a30] transition-colors">
    <div className="flex items-center justify-between mb-3 shrink-0">
      <div>
        {subtitle && (
          <div className="text-[9px] text-textMuted tracking-[0.2em] font-bold uppercase mb-0.5">{subtitle}</div>
        )}
        <div className="text-xs font-black text-white tracking-wide">{title}</div>
      </div>
      {tag && (
        <div className="text-[9px] font-mono text-textMuted border border-[#222226] px-1.5 py-0.5">{tag}</div>
      )}
    </div>
    <div className="flex-1 min-h-0">{children}</div>
  </div>
);

/* ─── Custom Legend ──────────────────────────────────────────────────────── */
const ChartLegend = ({ items }) => (
  <div className="flex gap-4 mt-2 justify-end">
    {items.map(({ label, color }) => (
      <div key={label} className="flex items-center gap-1.5 text-[9px] text-textMuted font-mono uppercase tracking-wider">
        <div className="w-4 h-0.5" style={{ backgroundColor: color }} />
        {label}
      </div>
    ))}
  </div>
);

/* ─── Main Component ─────────────────────────────────────────────────────── */
const Dashboard = () => {
  const [activeRange, setActiveRange] = useState(30);
  const [summary, setSummary]   = useState(null);
  const [trends, setTrends]     = useState([]);
  const [plantData, setPlantData] = useState([]);
  const [alerts, setAlerts]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const [sumRes, trendRes, cmpRes, alertRes] = await Promise.all([
        dashboard.getSummary({ days: activeRange }),
        dashboard.getTrends({ days: activeRange }),
        dashboard.getComparison({ days: activeRange }),
        dashboard.getAlerts(),
      ]);
      setSummary(sumRes.data);
      setTrends(trendRes.data);
      setPlantData(cmpRes.data);
      setAlerts(alertRes.data);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeRange]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const handleUpdate = () => fetchData(true);
    socket.on('emission-update', handleUpdate);
    return () => socket.off('emission-update', handleUpdate);
  }, [fetchData]);

  /* Derived chart data */
  const co2Data    = trends.map((t) => ({ date: t.date, val: t.co2 || 0 }));
  const noxSoxData = trends.map((t) => ({ date: t.date, nox: t.nox || 0, sox: t.sox || 0 }));
  const elecData   = trends.map((t) => ({ date: t.date, val: t.electricity || 0 }));
  const coalData   = trends.map((t) => ({ date: t.date, val: t.coal || 0 }));

  const hasData = summary && summary.dataPoints > 0;

  /* ─── Loading screen ─────────────────────────────────────────────────── */
  if (loading && !summary) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-textMuted font-sans">
        <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin mb-5" />
        <div className="text-sm font-mono tracking-[0.2em] uppercase">Loading telemetry…</div>
      </div>
    );
  }

  return (
    <div className="font-sans text-textMain">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="text-[10px] text-textMuted tracking-[0.2em] font-bold uppercase mb-1.5">
            Command Deck
          </div>
          <h1 className="text-[32px] font-black tracking-tight leading-none mb-1.5">
            Operational Dashboard
          </h1>
          <p className="text-xs text-textMuted font-medium">
            Real-time environmental telemetry across all monitored units.
            {summary?.dataPoints > 0 && (
              <span className="text-primary ml-2 font-bold">
                {summary.dataPoints.toLocaleString()} data points
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchData(true)}
            disabled={refreshing}
            className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-bold border border-[#222226] text-textMuted hover:text-white hover:border-[#333340] transition-colors uppercase tracking-wider"
          >
            <RefreshCw size={11} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
          <div className="flex gap-1">
            {RANGES.map(({ label, days }) => (
              <button
                key={label}
                onClick={() => setActiveRange(days)}
                className={`px-3 py-1.5 text-[10px] font-mono font-bold border transition-colors ${
                  activeRange === days
                    ? 'border-primary text-primary bg-primary/5'
                    : 'border-[#222226] text-textMuted hover:border-primary/40 hover:text-primary/70'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Stat Cards ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Total CO₂"
          val={fmtNum(summary?.totalCO2)}
          unit="tonnes CO₂e"
          color="#1b84ff"
          Icon={Activity}
          loading={loading}
        />
        <StatCard
          title="Total NOx"
          val={fmtNum(summary?.totalNOx)}
          unit="kilograms"
          color="#00ffaa"
          Icon={Wind}
          loading={loading}
        />
        <StatCard
          title="Total SOx"
          val={fmtNum(summary?.totalSOx)}
          unit="kilograms"
          color="#f59e0b"
          Icon={Flame}
          loading={loading}
        />
        <StatCard
          title="Electricity"
          val={fmtNum(summary?.totalElectricity)}
          unit="megawatt-hours"
          color="#a855f7"
          Icon={Zap}
          loading={loading}
        />
      </div>

      {/* ── Empty State ──────────────────────────────────────────────────── */}
      {!hasData ? (
        <div className="bg-[#111115] border border-[#222226] flex flex-col items-center justify-center py-24 px-8">
          <div className="w-20 h-20 border-2 border-dashed border-[#333340] rounded-full flex items-center justify-center mb-6">
            <TrendingUp size={32} className="text-textMuted opacity-30" />
          </div>
          <div className="text-xl font-black text-white mb-2">No Emission Data Yet</div>
          <div className="text-sm text-textMuted text-center max-w-sm leading-relaxed">
            Upload PDF reports via the{' '}
            <span className="text-primary font-bold">Ingest</span>{' '}
            page to populate the dashboard with live CO₂, NOx, SOx, and energy data.
          </div>
        </div>
      ) : (
        <>
          {/* ── Row 1: CO₂ big chart + Alerts panel ─────────────────────── */}
          <div className="grid grid-cols-12 gap-4 mb-4">

            {/* CO₂ Trajectory — 9 cols */}
            <div className="col-span-9">
              <ChartCard
                title="CO₂ Emissions — Daily Trajectory"
                subtitle="Channel 01"
                tag="tCO₂e"
              >
                <div style={{ height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={co2Data} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="gradCO2" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor="#1b84ff" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#1b84ff" stopOpacity={0}    />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="2 4" stroke="#1a1a20" vertical={false} />
                      <XAxis dataKey="date" {...AXIS_PROPS} minTickGap={16} />
                      <YAxis {...AXIS_PROPS} width={48} />
                      <Tooltip
                        {...TOOLTIP_STYLE}
                        formatter={(v) => [v.toFixed(2), 'CO₂ (t)']}
                        labelStyle={{ color: '#aaaaaa', marginBottom: 4 }}
                      />
                      <Area
                        type="monotone"
                        dataKey="val"
                        stroke="#1b84ff"
                        strokeWidth={2}
                        fill="url(#gradCO2)"
                        dot={false}
                        activeDot={{ r: 4, fill: '#1b84ff', stroke: '#0a0a0c', strokeWidth: 2 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            </div>

            {/* Active Alerts — 3 cols */}
            <div className="col-span-3 bg-[#111115] border border-[#222226] flex flex-col">
              <div className="px-4 py-3 border-b border-[#1a1a20] shrink-0">
                <div className="text-[9px] text-textMuted tracking-[0.2em] font-bold uppercase mb-0.5">
                  Threshold Events
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-xs font-black text-white">Active Alerts</div>
                  {alerts.length > 0 && (
                    <div className="text-[9px] font-bold text-red-400 border border-red-400/30 bg-red-400/10 px-1.5 py-0.5 font-mono">
                      {alerts.length}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-3" style={{ maxHeight: 280 }}>
                {alerts.length > 0 ? (
                  alerts.map((a, i) => (
                    <div key={i} className="p-2.5 bg-[#0d0d0f] border border-[#1a1a20] hover:border-red-500/30 transition-colors">
                      <div className="flex items-center gap-1.5 mb-1">
                        <AlertTriangle size={9} className="text-red-400 shrink-0" />
                        <div className="text-[10px] font-black text-white truncate">{a.unit}</div>
                      </div>
                      <div className="text-[9px] text-textMuted font-mono leading-relaxed">{a.msg}</div>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center h-full py-8 text-center">
                    <div className="w-8 h-8 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center mb-2">
                      <span className="text-green-400 text-sm">✓</span>
                    </div>
                    <div className="text-[10px] text-textMuted font-mono">All clear</div>
                    <div className="text-[9px] text-[#333344] mt-0.5">No threshold breaches</div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Row 2: NOx vs SOx + Plant-wise CO₂ ─────────────────────── */}
          <div className="grid grid-cols-2 gap-4 mb-4">

            {/* NOx vs SOx */}
            <ChartCard title="NOx vs SOx Emissions" subtitle="Daily · kg" tag="AIR QUALITY">
              <div style={{ height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={noxSoxData} margin={{ top: 4, right: 8, left: -10, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="2 4" stroke="#1a1a20" vertical={false} />
                    <XAxis dataKey="date" {...AXIS_PROPS} minTickGap={18} />
                    <YAxis {...AXIS_PROPS} width={44} />
                    <Tooltip
                      {...TOOLTIP_STYLE}
                      formatter={(v, name) => [v.toFixed(2) + ' kg', name.toUpperCase()]}
                      labelStyle={{ color: '#888', marginBottom: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="nox"
                      stroke="#00ffaa"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4, fill: '#00ffaa', stroke: '#0a0a0c', strokeWidth: 2 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="sox"
                      stroke="#eab308"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4, fill: '#eab308', stroke: '#0a0a0c', strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <ChartLegend items={[{ label: 'NOx', color: '#00ffaa' }, { label: 'SOx', color: '#eab308' }]} />
            </ChartCard>

            {/* Plant-wise CO₂ */}
            <ChartCard title="Plant-wise CO₂ Share" subtitle="Aggregate · tonnes" tag="COMPARISON">
              <div style={{ height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={plantData}
                    margin={{ top: 4, right: 8, left: -10, bottom: 4 }}
                    barCategoryGap="30%"
                  >
                    <CartesianGrid strokeDasharray="2 4" stroke="#1a1a20" vertical={false} />
                    <XAxis
                      dataKey="name"
                      {...AXIS_PROPS}
                      tickFormatter={(v) => (v?.length > 8 ? v.slice(0, 8) + '…' : v)}
                    />
                    <YAxis {...AXIS_PROPS} width={44} />
                    <Tooltip
                      {...TOOLTIP_STYLE}
                      cursor={{ fill: '#1a1a20' }}
                      formatter={(v) => [v.toFixed(2) + ' t', 'CO₂']}
                      labelStyle={{ color: '#888', marginBottom: 4 }}
                    />
                    <Bar dataKey="val" radius={[2, 2, 0, 0]}>
                      {plantData.map((_, i) => (
                        <Cell key={i} fill={PLANT_COLORS[i % PLANT_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          {/* ── Row 3: Electricity + Coal ────────────────────────────────── */}
          <div className="grid grid-cols-2 gap-4">

            {/* Electricity Draw */}
            <ChartCard title="Electricity Draw" subtitle="Daily · MWh" tag="ENERGY">
              <div style={{ height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={elecData} margin={{ top: 4, right: 8, left: -10, bottom: 4 }}>
                    <defs>
                      <linearGradient id="gradElec" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#a855f7" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#a855f7" stopOpacity={0}    />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="2 4" stroke="#1a1a20" vertical={false} />
                    <XAxis dataKey="date" {...AXIS_PROPS} minTickGap={18} />
                    <YAxis {...AXIS_PROPS} width={44} domain={['auto', 'auto']} />
                    <Tooltip
                      {...TOOLTIP_STYLE}
                      formatter={(v) => [v.toFixed(2) + ' MWh', 'Electricity']}
                      labelStyle={{ color: '#888', marginBottom: 4 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="val"
                      stroke="#a855f7"
                      strokeWidth={2}
                      fill="url(#gradElec)"
                      dot={false}
                      activeDot={{ r: 4, fill: '#a855f7', stroke: '#0a0a0c', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            {/* Coal Consumption */}
            <ChartCard title="Coal Consumption" subtitle="Daily · tonnes" tag="FUEL">
              <div style={{ height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={coalData} margin={{ top: 4, right: 8, left: -10, bottom: 4 }}>
                    <defs>
                      <linearGradient id="gradCoal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0}    />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="2 4" stroke="#1a1a20" vertical={false} />
                    <XAxis dataKey="date" {...AXIS_PROPS} minTickGap={18} />
                    <YAxis {...AXIS_PROPS} width={44} domain={['auto', 'auto']} />
                    <Tooltip
                      {...TOOLTIP_STYLE}
                      formatter={(v) => [v.toFixed(2) + ' t', 'Coal']}
                      labelStyle={{ color: '#888', marginBottom: 4 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="val"
                      stroke="#ef4444"
                      strokeWidth={2}
                      fill="url(#gradCoal)"
                      dot={false}
                      activeDot={{ r: 4, fill: '#ef4444', stroke: '#0a0a0c', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          {/* Bottom spacer */}
          <div className="h-6" />
        </>
      )}
    </div>
  );
};

export default Dashboard;
