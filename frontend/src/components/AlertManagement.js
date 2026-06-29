import React, { useState, useEffect, useCallback } from 'react';
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { alerts as alertsApi } from '../api/api';
import {
  AlertTriangle, X, ChevronDown, RefreshCw,
  Filter, TrendingUp, Zap, Activity, Clock,
  CheckCircle2, CircleDot, AlertCircle, Eye,
  Factory, Calendar,
} from 'lucide-react';

/* ─── Constants ─────────────────────────────────────────────────────────────── */
const SEVERITY = {
  critical: { label: 'Critical', color: '#ef4444', bg: '#ef444415', border: '#ef444440', dot: 'bg-red-500' },
  high:     { label: 'High',     color: '#f97316', bg: '#f9731615', border: '#f9731640', dot: 'bg-orange-500' },
  medium:   { label: 'Medium',   color: '#eab308', bg: '#eab30815', border: '#eab30840', dot: 'bg-yellow-500' },
};

const STATUS_META = {
  draft:     { label: 'Open',       color: '#eab308', icon: CircleDot },
  verified:  { label: 'Reviewed',   color: '#1b84ff', icon: Eye },
  published: { label: 'Resolved',   color: '#00ffaa', icon: CheckCircle2 },
};

const RANGES = [
  { label: '7D',  days: 7  },
  { label: '30D', days: 30 },
  { label: '60D', days: 60 },
  { label: '90D', days: 90 },
];

const fmt = (n) => (n == null || isNaN(n) ? '—' : Number(n).toLocaleString('en-US', { maximumFractionDigits: 1 }));

/* ─── Sub-components ─────────────────────────────────────────────────────────── */

const SeverityBadge = ({ severity }) => {
  const s = SEVERITY[severity] || SEVERITY.medium;
  return (
    <span
      className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 border"
      style={{ color: s.color, backgroundColor: s.bg, borderColor: s.border }}
    >
      {s.label}
    </span>
  );
};

const StatusBadge = ({ status }) => {
  const s = STATUS_META[status] || STATUS_META.draft;
  const Icon = s.icon;
  return (
    <span className="flex items-center gap-1 text-[10px] font-bold" style={{ color: s.color }}>
      <Icon size={10} />
      {s.label}
    </span>
  );
};

/* ─── Alert Detail Drawer ────────────────────────────────────────────────────── */
const AlertDrawer = ({ alert, onClose, onStatusChange }) => {
  const [updating, setUpdating] = useState(false);
  const s = SEVERITY[alert.severity] || SEVERITY.medium;

  const handleStatus = async (newStatus) => {
    setUpdating(true);
    try {
      await alertsApi.updateStatus(alert._id, newStatus);
      onStatusChange(alert._id, newStatus);
    } catch (_) {}
    setUpdating(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md bg-[#0d0d0f] border-l border-[#222226] h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#1a1a20]">
          <div>
            <div className="text-[10px] text-textMuted font-bold tracking-widest uppercase mb-0.5">Alert Detail</div>
            <h2 className="text-base font-black text-white">Emission Breach</h2>
          </div>
          <button onClick={onClose} className="text-textMuted hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Severity + Status */}
          <div className="flex items-center gap-3">
            <SeverityBadge severity={alert.severity} />
            <StatusBadge status={alert.status} />
          </div>

          {/* Plant & Date */}
          <div className="bg-[#111115] border border-[#1a1a20] p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Factory size={14} style={{ color: s.color }} />
              <div>
                <div className="text-xs font-black text-white">{alert.plantName}</div>
                <div className="text-[10px] text-primary font-mono">{alert.plantId}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-textMuted">
              <Calendar size={12} />
              <span>{new Date(alert.reportDate).toLocaleDateString('en-IN', {
                weekday: 'short', day: 'numeric', month: 'long', year: 'numeric',
              })}</span>
            </div>
          </div>

          {/* CO2 Breach Visual */}
          <div>
            <div className="text-[10px] font-bold text-textMuted tracking-widest uppercase mb-3">CO₂ Emission Breach</div>
            <div className="bg-[#111115] border border-[#1a1a20] p-4">
              <div className="flex justify-between items-end mb-3">
                <div>
                  <div className="text-3xl font-black" style={{ color: s.color }}>
                    {fmt(alert.co2Value)}
                    <span className="text-sm font-normal text-textMuted ml-1">tCO₂e</span>
                  </div>
                  <div className="text-[10px] text-textMuted mt-0.5">Recorded value</div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-black text-textMuted">{fmt(alert.co2Threshold)}</div>
                  <div className="text-[10px] text-textMuted">Threshold</div>
                </div>
              </div>
              {/* Progress bar */}
              <div className="relative h-2 bg-[#1a1a20] rounded-full overflow-hidden">
                <div
                  className="absolute left-0 top-0 h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min((alert.co2Value / (alert.co2Threshold * 2)) * 100, 100)}%`,
                    backgroundColor: s.color,
                  }}
                />
                <div
                  className="absolute top-0 h-full w-0.5 bg-white/40"
                  style={{ left: `${Math.min(50, 100)}%` }}
                />
              </div>
              <div className="mt-2 flex items-center gap-1.5 text-xs" style={{ color: s.color }}>
                <AlertTriangle size={11} />
                <span className="font-bold">+{fmt(alert.co2Excess)} tCO₂e above threshold</span>
              </div>
            </div>
          </div>

          {/* Other Metrics */}
          <div>
            <div className="text-[10px] font-bold text-textMuted tracking-widest uppercase mb-3">Associated Metrics</div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'NOx Emissions', val: alert.nox, unit: 'kg', color: '#00ffaa' },
                { label: 'SOx Emissions', val: alert.sox, unit: 'kg', color: '#eab308' },
                { label: 'Coal Consumption', val: alert.coal, unit: 'MT', color: '#f97316' },
                { label: 'Electricity', val: alert.electricity, unit: 'MWh', color: '#1b84ff' },
              ].map(({ label, val, unit, color: c }) => (
                <div key={label} className="bg-[#111115] border border-[#1a1a20] p-3">
                  <div className="text-[9px] text-textMuted uppercase tracking-wider font-bold mb-1">{label}</div>
                  <div className="text-sm font-black font-mono" style={{ color: c }}>{fmt(val)}</div>
                  <div className="text-[9px] text-[#444455] font-mono">{unit}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Source */}
          {alert.source && (
            <div className="bg-[#111115] border border-[#1a1a20] px-4 py-3 flex items-center gap-2">
              <div className="w-6 h-6 bg-red-500/10 border border-red-500/30 flex items-center justify-center text-[10px]">
                📄
              </div>
              <div>
                <div className="text-[10px] text-textMuted">Source Document</div>
                <div className="text-xs font-mono text-white truncate max-w-[280px]">{alert.source}</div>
              </div>
            </div>
          )}
        </div>

        {/* Footer — Status actions */}
        <div className="border-t border-[#1a1a20] p-5 space-y-3">
          <div className="text-[10px] font-bold text-textMuted tracking-widest uppercase mb-2">Update Status</div>
          <div className="flex gap-2">
            {[
              { status: 'draft',     label: 'Mark Open',     Icon: CircleDot  },
              { status: 'verified',  label: 'Mark Reviewed', Icon: Eye        },
              { status: 'published', label: 'Mark Resolved', Icon: CheckCircle2 },
            ].map(({ status, label, Icon }) => {
              const isActive = alert.status === status;
              const sm = STATUS_META[status];
              return (
                <button
                  key={status}
                  disabled={isActive || updating}
                  onClick={() => handleStatus(status)}
                  className={`flex-1 flex flex-col items-center gap-1 py-2.5 text-[10px] font-bold uppercase tracking-wider border transition-all ${
                    isActive
                      ? 'border-opacity-100 text-white'
                      : 'border-[#222226] text-textMuted hover:text-white hover:border-[#333340]'
                  } disabled:cursor-default`}
                  style={isActive ? { borderColor: sm.color, backgroundColor: sm.color + '18', color: sm.color } : {}}
                >
                  <Icon size={12} />
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─── Alert Row ──────────────────────────────────────────────────────────────── */
const AlertRow = ({ alert, onSelect }) => {
  const s = SEVERITY[alert.severity] || SEVERITY.medium;

  return (
    <div
      onClick={() => onSelect(alert)}
      className="grid items-center gap-4 px-4 py-3 border-b border-[#1a1a20] hover:bg-[#111115] cursor-pointer transition-colors group"
      style={{ gridTemplateColumns: '16px 1fr 120px 90px 100px 80px 80px' }}
    >
      {/* Severity dot */}
      <div className="flex items-center justify-center">
        <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: s.color }} />
      </div>

      {/* Plant */}
      <div className="min-w-0">
        <div className="text-xs font-black text-white truncate group-hover:text-primary transition-colors">
          {alert.plantName}
        </div>
        <div className="text-[10px] text-textMuted font-mono flex items-center gap-1 mt-0.5">
          <Factory size={8} />
          {alert.plantId}
        </div>
      </div>

      {/* Date */}
      <div className="text-[10px] text-textMuted font-mono">
        {new Date(alert.reportDate).toLocaleDateString('en-IN', {
          day: '2-digit', month: 'short', year: 'numeric',
        })}
      </div>

      {/* CO2 */}
      <div className="text-right">
        <div className="text-xs font-black font-mono" style={{ color: s.color }}>
          {fmt(alert.co2Value)}
        </div>
        <div className="text-[9px] text-textMuted">tCO₂e</div>
      </div>

      {/* Excess */}
      <div className="text-right">
        <div className="text-xs font-black font-mono text-red-400">
          +{fmt(alert.co2Excess)}
        </div>
        <div className="text-[9px] text-textMuted">over limit</div>
      </div>

      {/* Severity */}
      <div className="flex justify-center">
        <SeverityBadge severity={alert.severity} />
      </div>

      {/* Status */}
      <div className="flex justify-end">
        <StatusBadge status={alert.status} />
      </div>
    </div>
  );
};

/* ─── Main Component ─────────────────────────────────────────────────────────── */
const AlertManagement = () => {
  const [activeRange, setActiveRange] = useState(30);
  const [alertList, setAlertList] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [severityFilter, setSeverityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [total, setTotal] = useState(0);

  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const [listRes, statsRes] = await Promise.all([
        alertsApi.getAll({ days: activeRange, limit: 100 }),
        alertsApi.getStats({ days: activeRange }),
      ]);
      setAlertList(listRes.data.alerts);
      setTotal(listRes.data.total);
      setStats(statsRes.data);
    } catch (err) {
      console.error('Alert fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeRange]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleStatusChange = (id, newStatus) => {
    setAlertList((prev) =>
      prev.map((a) => (a._id === id ? { ...a, status: newStatus } : a))
    );
    if (selectedAlert?._id === id) {
      setSelectedAlert((prev) => ({ ...prev, status: newStatus }));
    }
  };

  const filtered = alertList.filter((a) => {
    const matchSev = severityFilter === 'all' || a.severity === severityFilter;
    const matchStat = statusFilter === 'all' || a.status === statusFilter;
    return matchSev && matchStat;
  });

  // Stats cards
  const triggered = stats?.overall?.triggered ?? 0;
  const totalRec = stats?.overall?.total ?? 0;
  const alertRate = totalRec > 0 ? ((triggered / totalRec) * 100).toFixed(1) : '0.0';
  const criticalCount = stats?.bySeverity?.find((s) => s.severity === 'critical')?.count ?? 0;
  const openCount = alertList.filter((a) => a.status === 'draft').length;

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-textMuted font-sans">
        <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin mb-4" />
        <div className="text-sm font-mono tracking-wider uppercase">Loading alert data...</div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col font-sans text-textMain space-y-4 pb-4">

      {/* Header */}
      <div className="flex items-end justify-between shrink-0">
        <div>
          <div className="text-[10px] text-textMuted tracking-[0.2em] font-bold uppercase mb-1">
            Threshold Monitor
          </div>
          <h1 className="text-3xl font-black tracking-tight mb-1">Alert Management</h1>
          <p className="text-xs text-textMuted font-medium">
            CO₂ threshold breach events across all monitored plants.
            {total > 0 && (
              <span className="text-red-400 ml-2">({total} alerts in selected period)</span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Range selector */}
          <div className="flex gap-1">
            {RANGES.map(({ label, days }) => (
              <button
                key={label}
                onClick={() => setActiveRange(days)}
                className={`px-3 py-1.5 text-xs font-mono font-bold border transition-colors ${
                  activeRange === days
                    ? 'border-red-500/60 text-red-400 bg-red-500/5'
                    : 'border-[#222226] text-textMuted hover:border-red-500/30 hover:text-red-400/70'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            onClick={() => fetchData(true)}
            disabled={refreshing}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold border border-[#222226] text-textMuted hover:text-white hover:border-[#333340] transition-colors"
          >
            <RefreshCw size={12} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-4 gap-4 shrink-0">
        {[
          {
            label: 'Total Alerts',
            val: triggered,
            unit: `of ${totalRec} records`,
            color: '#ef4444',
            Icon: AlertTriangle,
          },
          {
            label: 'Critical Breaches',
            val: criticalCount,
            unit: '>50% over threshold',
            color: '#f97316',
            Icon: Zap,
          },
          {
            label: 'Alert Rate',
            val: alertRate + '%',
            unit: 'of total reports',
            color: '#eab308',
            Icon: TrendingUp,
          },
          {
            label: 'Open (Unresolved)',
            val: openCount,
            unit: 'need review',
            color: '#1b84ff',
            Icon: Activity,
          },
        ].map(({ label, val, unit, color, Icon }) => (
          <div key={label} className="bg-[#111115] border border-[#222226] p-4 flex flex-col justify-center h-[100px] relative overflow-hidden">
            <div className="text-[10px] font-bold text-textMuted tracking-wider uppercase mb-1">{label}</div>
            <div className="text-2xl font-black tracking-tight" style={{ color }}>{val}</div>
            <div className="text-[10px] text-[#555566] font-mono mt-1">{unit}</div>
            <div className="absolute bottom-3 right-3 opacity-5">
              <Icon size={40} />
            </div>
          </div>
        ))}
      </div>

      {alertList.length === 0 ? (
        /* Empty state */
        <div className="flex-1 bg-[#111115] border border-[#222226] flex flex-col items-center justify-center">
          <div className="w-16 h-16 border-2 border-dashed border-[#333340] rounded-full flex items-center justify-center mb-5">
            <AlertTriangle size={28} className="text-textMuted opacity-40" />
          </div>
          <div className="text-lg font-bold text-white mb-2">No Alerts in This Period</div>
          <div className="text-sm text-textMuted text-center max-w-sm">
            All plants are operating within their CO₂ thresholds for the selected time range.
          </div>
        </div>
      ) : (
        <div className="flex-1 flex gap-4 min-h-0">

          {/* Left column: charts */}
          <div className="w-[320px] shrink-0 flex flex-col gap-4">

            {/* Daily trend chart */}
            <div className="bg-[#111115] border border-[#222226] p-4 flex flex-col">
              <div className="text-[10px] font-bold text-textMuted tracking-widest uppercase mb-3">
                Alert Frequency — Daily
              </div>
              <div className="h-[140px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats?.trend || []}>
                    <defs>
                      <linearGradient id="alertGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0}   />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="1 4" stroke="#1a1a20" vertical={false} />
                    <XAxis dataKey="date" tick={{ fill: '#555566', fontSize: 9 }} tickLine={false} axisLine={false} minTickGap={15} />
                    <YAxis tick={{ fill: '#555566', fontSize: 9 }} tickLine={false} axisLine={false} width={25} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0a0a0c', border: '1px solid #222226', fontSize: '11px' }}
                      itemStyle={{ color: '#ef4444' }}
                      formatter={(v) => [v, 'Alerts']}
                    />
                    <Area type="linear" dataKey="count" stroke="#ef4444" strokeWidth={2} fill="url(#alertGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Alerts by plant */}
            <div className="bg-[#111115] border border-[#222226] p-4 flex flex-col flex-1">
              <div className="text-[10px] font-bold text-textMuted tracking-widest uppercase mb-3">
                By Plant
              </div>
              <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={(stats?.byPlant || []).slice(0, 6)}
                    layout="vertical"
                    margin={{ left: 0, right: 10, top: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="1 4" stroke="#1a1a20" horizontal={false} />
                    <XAxis type="number" tick={{ fill: '#555566', fontSize: 9 }} tickLine={false} axisLine={false} allowDecimals={false} />
                    <YAxis
                      type="category"
                      dataKey="plant"
                      tick={{ fill: '#aaaaaa', fontSize: 9 }}
                      tickLine={false}
                      axisLine={false}
                      width={80}
                      tickFormatter={(v) => v?.length > 10 ? v.slice(0, 10) + '…' : v}
                    />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0a0a0c', border: '1px solid #222226', fontSize: '11px' }}
                      formatter={(v) => [v, 'Alerts']}
                    />
                    <Bar dataKey="count" fill="#ef4444" barSize={12} radius={[0, 2, 2, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Severity breakdown */}
            <div className="bg-[#111115] border border-[#222226] p-4 shrink-0">
              <div className="text-[10px] font-bold text-textMuted tracking-widest uppercase mb-3">
                Severity Breakdown
              </div>
              <div className="space-y-2">
                {['critical', 'high', 'medium'].map((sev) => {
                  const s = SEVERITY[sev];
                  const cnt = stats?.bySeverity?.find((b) => b.severity === sev)?.count ?? 0;
                  const pct = triggered > 0 ? (cnt / triggered) * 100 : 0;
                  return (
                    <div key={sev}>
                      <div className="flex justify-between text-[10px] mb-1">
                        <span className="font-bold uppercase tracking-wider" style={{ color: s.color }}>{sev}</span>
                        <span className="font-mono text-textMuted">{cnt} ({pct.toFixed(0)}%)</span>
                      </div>
                      <div className="h-1.5 bg-[#1a1a20] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${pct}%`, backgroundColor: s.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Alert Table */}
          <div className="flex-1 flex flex-col min-h-0 bg-[#111115] border border-[#222226]">
            {/* Table controls */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[#1a1a20] shrink-0">
              <Filter size={12} className="text-textMuted" />
              <span className="text-[10px] text-textMuted font-bold uppercase tracking-wider">Filter:</span>

              {/* Severity filter */}
              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                className="bg-[#0d0d0f] border border-[#222226] text-white text-[10px] px-2 py-1 focus:outline-none focus:border-primary font-mono"
              >
                <option value="all">All Severities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
              </select>

              {/* Status filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-[#0d0d0f] border border-[#222226] text-white text-[10px] px-2 py-1 focus:outline-none focus:border-primary font-mono"
              >
                <option value="all">All Statuses</option>
                <option value="draft">Open</option>
                <option value="verified">Reviewed</option>
                <option value="published">Resolved</option>
              </select>

              <span className="ml-auto text-[10px] text-textMuted font-mono">
                {filtered.length} result{filtered.length !== 1 ? 's' : ''}
              </span>
            </div>

            {/* Table header */}
            <div
              className="grid px-4 py-2 border-b border-[#1a1a20] shrink-0"
              style={{ gridTemplateColumns: '16px 1fr 120px 90px 100px 80px 80px' }}
            >
              {['', 'Plant', 'Date', 'CO₂ Value', 'Excess', 'Severity', 'Status'].map((h) => (
                <div key={h} className="text-[9px] font-black text-textMuted tracking-widest uppercase text-right first:text-left nth-2:text-left">
                  {h}
                </div>
              ))}
            </div>

            {/* Rows */}
            <div className="flex-1 overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-textMuted">
                  <AlertCircle size={24} className="mb-2 opacity-40" />
                  <div className="text-xs">No alerts match the selected filters.</div>
                </div>
              ) : (
                filtered.map((alert) => (
                  <AlertRow
                    key={alert._id}
                    alert={alert}
                    onSelect={setSelectedAlert}
                  />
                ))
              )}
            </div>

            {/* Table footer */}
            <div className="border-t border-[#1a1a20] px-4 py-2 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                {['critical', 'high', 'medium'].map((sev) => {
                  const s = SEVERITY[sev];
                  return (
                    <div key={sev} className="flex items-center gap-1.5 text-[10px] text-textMuted">
                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: s.color }} />
                      <span className="capitalize">{sev}</span>
                    </div>
                  );
                })}
              </div>
              <div className="text-[10px] text-textMuted font-mono flex items-center gap-1">
                <Clock size={10} />
                Last {activeRange} days
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Alert Detail Drawer */}
      {selectedAlert && (
        <AlertDrawer
          alert={selectedAlert}
          onClose={() => setSelectedAlert(null)}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
};

export default AlertManagement;
