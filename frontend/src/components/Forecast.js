import React, { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import { ml } from '../api/api';
import { TrendingUp, AlertTriangle, Lightbulb, Activity } from 'lucide-react';

const Forecast = () => {
  const [projections, setProjections] = useState([]);
  const [rawMetrics, setRawMetrics] = useState(null);
  const [selectedMetric, setSelectedMetric] = useState('carbonEmissions');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const metricsMeta = {
    carbonEmissions: { label: 'Carbon (CO₂)', unit: 'tCO2e', color: '#1b84ff', desc: 'AI-driven carbon trajectory' },
    noxEmissions: { label: 'NOx', unit: 'kg', color: '#10b981', desc: 'Projected Nitrogen Oxide emissions' },
    soxEmissions: { label: 'SOx', unit: 'kg', color: '#f59e0b', desc: 'Projected Sulfur Oxide emissions' },
    electricity: { label: 'Electricity', unit: 'MWh', color: '#8b5cf6', desc: 'Electricity consumption forecast' }
  };

  useEffect(() => {
    const fetchMLData = async () => {
      try {
        setLoading(true);
        const [forecastRes, suggestionsRes] = await Promise.all([
          ml.getForecast({ months: 12 }),
          ml.getSuggestions({})
        ]);
        
        if (forecastRes.data.metrics) {
          setRawMetrics(forecastRes.data.metrics);
        } else {
          // Fallback in case of old structure
          const fallbackMetrics = {
            carbonEmissions: {
              predictions: forecastRes.data.predictions || [],
              plant_shares: []
            }
          };
          setRawMetrics(fallbackMetrics);
        }
        
        setSuggestions(suggestionsRes.data.suggestions || []);
        setError(null);
      } catch (err) {
        console.error('ML Fetch Error:', err);
        setError(err.response?.data?.message || 'ML Service is currently unavailable. Please ensure you have historical data.');
      } finally {
        setLoading(false);
      }
    };

    fetchMLData();
  }, []);

  useEffect(() => {
    if (!rawMetrics || !rawMetrics[selectedMetric]) return;
    
    const metricData = rawMetrics[selectedMetric];
    const formattedForecast = metricData.predictions.map(p => ({
      month: new Date(p.month).toLocaleString('default', { month: 'short', year: '2-digit' }),
      predicted: p.predicted_value,
      lower: p.confidence_interval.lower,
      upper: p.confidence_interval.upper
    }));
    
    setProjections(formattedForecast);
  }, [rawMetrics, selectedMetric]);

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-textMuted">
        <Activity className="animate-spin mb-4 text-primary" size={32} />
        <div className="text-sm font-mono tracking-widest uppercase">Initializing ML Engine...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 bg-[#111115] border border-[#222226]">
        <AlertTriangle className="text-alert mb-4" size={48} />
        <h2 className="text-xl font-bold text-white mb-2">ML Service Error</h2>
        <p className="text-textMuted text-center max-w-md mb-6">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="px-6 py-2 bg-primary/10 border border-primary text-primary font-bold hover:bg-primary/20 transition-colors"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const shares = rawMetrics?.[selectedMetric]?.plant_shares || [];

  return (
    <div className="h-full flex flex-col space-y-6 text-textMain font-sans pb-8">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <div className="text-[10px] text-textMuted tracking-[0.2em] font-bold uppercase mb-1">Predictive Analysis</div>
          <h1 className="text-3xl font-black tracking-tight mb-1">Environmental Projections</h1>
          <p className="text-xs text-textMuted font-medium">
            AI-driven trajectory models for emissions and resource consumption.
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-primary/5 border border-primary/20 rounded-full">
          <TrendingUp size={14} className="text-primary" />
          <span className="text-[10px] font-bold text-primary uppercase tracking-wider">Model: RandomForestRegressor v1.2</span>
        </div>
      </div>

      {/* Metric Selection Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#222226] pb-4">
        {Object.entries(metricsMeta).map(([key, meta]) => {
          const isActive = selectedMetric === key;
          return (
            <button
              key={key}
              onClick={() => setSelectedMetric(key)}
              className={`px-5 py-2.5 text-xs font-black tracking-wider uppercase transition-all duration-300 border ${
                isActive
                  ? 'text-white'
                  : 'bg-transparent border-transparent text-textMuted hover:text-white'
              }`}
              style={isActive ? {
                backgroundColor: `${meta.color}15`,
                borderColor: meta.color,
                boxShadow: `0 0 15px ${meta.color}15`
              } : {}}
            >
              {meta.label}
            </button>
          );
        })}
      </div>

      {/* Main Grid: Chart + Plant Share */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-[#111115] border border-[#222226] p-6 flex flex-col h-[400px] relative overflow-hidden group/chart">
          <div className="absolute top-0 left-0 w-1 h-full transition-colors duration-300" style={{ backgroundColor: metricsMeta[selectedMetric].color }}></div>
          <div className="mb-6 flex justify-between items-start">
            <div>
              <div className="text-[10px] font-bold text-textMuted tracking-wider uppercase mb-1">12-Month Forecast</div>
              <div className="text-lg font-black transition-colors duration-300">
                Projected {metricsMeta[selectedMetric].label} Output ({metricsMeta[selectedMetric].unit})
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-mono text-textMuted uppercase tracking-widest">Confidence Index</div>
              <div className="text-sm font-bold transition-colors duration-300" style={{ color: metricsMeta[selectedMetric].color }}>94.2% Accuracy</div>
            </div>
          </div>

          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={projections}>
                <defs>
                  <linearGradient id="colorPred" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={metricsMeta[selectedMetric].color} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={metricsMeta[selectedMetric].color} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="1 4" stroke="#222226" vertical={false} />
                <XAxis dataKey="month" stroke="#555566" tick={{fill: '#555566', fontSize: 10}} tickLine={false} axisLine={false} />
                <YAxis stroke="#555566" tick={{fill: '#555566', fontSize: 10}} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0a0a0c', border: '1px solid #222226', fontSize: '12px', color: '#fff' }}
                  itemStyle={{ color: metricsMeta[selectedMetric].color }}
                />
                <Area 
                  type="monotone" 
                  dataKey="predicted" 
                  stroke={metricsMeta[selectedMetric].color} 
                  strokeWidth={3} 
                  fillOpacity={1} 
                  fill="url(#colorPred)" 
                  animationDuration={1500}
                />
                <Line type="monotone" dataKey="upper" stroke={`${metricsMeta[selectedMetric].color}33`} strokeDasharray="5 5" dot={false} />
                <Line type="monotone" dataKey="lower" stroke={`${metricsMeta[selectedMetric].color}33`} strokeDasharray="5 5" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Plant Share Breakdown */}
        <div className="lg:col-span-1 bg-[#111115] border border-[#222226] p-6 flex flex-col h-[400px] relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full transition-colors duration-300" style={{ backgroundColor: metricsMeta[selectedMetric].color }}></div>
          <div className="mb-6">
            <div className="text-[10px] font-bold text-textMuted tracking-wider uppercase mb-1">Plant Distribution Share</div>
            <div className="text-lg font-black">Future Contribution</div>
          </div>
          <div className="flex-1 flex flex-col justify-center space-y-6">
            {shares.length > 0 ? (
              shares.map((shareItem, idx) => (
                <div key={shareItem.plantId || idx} className="space-y-2">
                  <div className="flex justify-between text-xs font-bold items-center">
                    <span className="text-white">{shareItem.plantName}</span>
                    <span className="font-mono text-sm" style={{ color: metricsMeta[selectedMetric].color }}>{shareItem.share}%</span>
                  </div>
                  <div className="w-full bg-[#1c1c21] h-2 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-1000 ease-out" 
                      style={{ 
                        width: `${shareItem.share}%`, 
                        backgroundColor: metricsMeta[selectedMetric].color,
                        boxShadow: `0 0 8px ${metricsMeta[selectedMetric].color}aa`
                      }}
                    ></div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-xs text-textMuted py-8">
                No plant share details available for this metric.
              </div>
            )}
          </div>
          <div className="border-t border-[#222226] pt-4 mt-auto">
            <p className="text-[10px] text-textMuted leading-relaxed">
              * Based on the aggregate predicted total of {projections.reduce((acc, curr) => acc + curr.predicted, 0).toLocaleString(undefined, {maximumFractionDigits: 1})} {metricsMeta[selectedMetric].unit} over the next 12 months.
            </p>
          </div>
        </div>
      </div>

      {/* AI Insights / Suggestions */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb className="text-primary" size={20} />
          <h2 className="text-xl font-bold text-white uppercase tracking-tight">AI Reduction Strategies</h2>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {suggestions.map((s) => (
            <div key={s.id} className="bg-[#111115] border border-[#222226] p-4 hover:border-primary/50 transition-all group">
              <div className="flex justify-between items-start mb-3">
                <div className="p-2 bg-primary/10 rounded-lg text-primary group-hover:scale-110 transition-transform">
                  <Activity size={18} />
                </div>
                <div className="text-[10px] font-mono text-primary font-bold px-2 py-0.5 bg-primary/10 rounded uppercase">
                  -{s.potential_reduction}
                </div>
              </div>
              <h3 className="font-bold text-white mb-2 leading-tight">{s.suggestion}</h3>
              <div className="space-y-1 mt-4 border-t border-[#222226] pt-3">
                <div className="flex justify-between text-[10px]">
                  <span className="text-textMuted uppercase font-bold">Cost Estimate:</span>
                  <span className="text-white font-mono">{s.cost_estimate}</span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="text-textMuted uppercase font-bold">Timeframe:</span>
                  <span className="text-white font-mono">{s.timeframe}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Forecast;
