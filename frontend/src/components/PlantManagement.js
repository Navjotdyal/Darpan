import React, { useState, useEffect, useCallback } from 'react';
import { plants as plantsApi } from '../api/api';
import {
  Factory, Plus, Edit3, Trash2, X, MapPin, Activity,
  Zap, Wind, Flame, CheckCircle, AlertCircle, Loader,
  ChevronRight, BarChart2, RefreshCw, Search
} from 'lucide-react';

// ─── Industry Config ────────────────────────────────────────────────
const INDUSTRY_META = {
  fertilizer: { label: 'Fertilizer',  color: '#10b981', icon: '🌱' },
  chemicals:  { label: 'Chemicals',   color: '#f59e0b', icon: '⚗️'  },
  steel:      { label: 'Steel',       color: '#6366f1', icon: '⚙️'  },
  cement:     { label: 'Cement',      color: '#94a3b8', icon: '🏗️'  },
  power:      { label: 'Power',       color: '#1b84ff', icon: '⚡'  },
  other:      { label: 'Other',       color: '#64748b', icon: '🏭'  },
};

const INDUSTRY_OPTIONS = Object.entries(INDUSTRY_META).map(([val, meta]) => ({
  value: val, label: meta.label,
}));

const CERT_OPTIONS = ['ISO 14001', 'ISO 9001', 'OHSAS 18001', 'GHG Protocol', 'EMAS', 'Green Star'];

const formatNum = (n) =>
  n == null || isNaN(n)
    ? '—'
    : Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 });

// ─── Empty Form State ────────────────────────────────────────────────
const EMPTY_FORM = {
  plantId: '',
  plantName: '',
  industry: 'other',
  location: { city: '', state: '', country: '' },
  emissionThresholds: { carbonEmissions: 100, fuelConsumption: 500, wasteGeneration: 50 },
  certifications: [],
};

// ─── Modal ───────────────────────────────────────────────────────────
const PlantModal = ({ plant, onClose, onSave }) => {
  const isEdit = !!plant?._id;
  const [form, setForm] = useState(isEdit ? {
    plantId: plant.plantId || '',
    plantName: plant.plantName || '',
    industry: plant.industry || 'other',
    location: {
      city: plant.location?.city || '',
      state: plant.location?.state || '',
      country: plant.location?.country || '',
    },
    emissionThresholds: {
      carbonEmissions: plant.emissionThresholds?.carbonEmissions ?? 100,
      fuelConsumption: plant.emissionThresholds?.fuelConsumption ?? 500,
      wasteGeneration: plant.emissionThresholds?.wasteGeneration ?? 50,
    },
    certifications: plant.certifications || [],
  } : { ...EMPTY_FORM, location: { ...EMPTY_FORM.location }, emissionThresholds: { ...EMPTY_FORM.emissionThresholds }, certifications: [] });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (path, value) => {
    const keys = path.split('.');
    setForm(prev => {
      const next = { ...prev };
      if (keys.length === 1) { next[keys[0]] = value; }
      else if (keys.length === 2) { next[keys[0]] = { ...next[keys[0]], [keys[1]]: value }; }
      return next;
    });
  };

  const toggleCert = (cert) => {
    setForm(prev => ({
      ...prev,
      certifications: prev.certifications.includes(cert)
        ? prev.certifications.filter(c => c !== cert)
        : [...prev.certifications, cert],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.plantId.trim() || !form.plantName.trim()) {
      setError('Plant ID and Name are required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (isEdit) {
        await plantsApi.update(plant._id, form);
      } else {
        await plantsApi.create(form);
      }
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save plant.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-[#0d0d0f] border border-[#2a2a30] w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1a1a20]">
          <div>
            <div className="text-[10px] text-textMuted tracking-[0.2em] font-bold uppercase mb-0.5">
              {isEdit ? 'Edit Plant' : 'Register New Plant'}
            </div>
            <h2 className="text-lg font-black text-white">
              {isEdit ? form.plantName || 'Edit Plant' : 'New Industrial Unit'}
            </h2>
          </div>
          <button onClick={onClose} className="text-textMuted hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Identity */}
          <div>
            <div className="text-[10px] text-textMuted font-bold tracking-widest uppercase mb-3">
              Identity
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] text-textMuted uppercase tracking-wider mb-1.5 font-bold">
                  Plant ID *
                </label>
                <input
                  type="text"
                  value={form.plantId}
                  onChange={e => set('plantId', e.target.value)}
                  disabled={isEdit}
                  placeholder="e.g. PLANT-003"
                  className="w-full bg-[#111115] border border-[#222226] text-white text-sm px-3 py-2.5 focus:outline-none focus:border-primary disabled:opacity-50 disabled:cursor-not-allowed font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] text-textMuted uppercase tracking-wider mb-1.5 font-bold">
                  Plant Name *
                </label>
                <input
                  type="text"
                  value={form.plantName}
                  onChange={e => set('plantName', e.target.value)}
                  placeholder="e.g. Gorakhpur Unit"
                  className="w-full bg-[#111115] border border-[#222226] text-white text-sm px-3 py-2.5 focus:outline-none focus:border-primary"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-[10px] text-textMuted uppercase tracking-wider mb-1.5 font-bold">
                  Industry Type
                </label>
                <select
                  value={form.industry}
                  onChange={e => set('industry', e.target.value)}
                  className="w-full bg-[#111115] border border-[#222226] text-white text-sm px-3 py-2.5 focus:outline-none focus:border-primary"
                >
                  {INDUSTRY_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Location */}
          <div>
            <div className="text-[10px] text-textMuted font-bold tracking-widest uppercase mb-3">
              Location
            </div>
            <div className="grid grid-cols-3 gap-4">
              {['city', 'state', 'country'].map(field => (
                <div key={field}>
                  <label className="block text-[10px] text-textMuted uppercase tracking-wider mb-1.5 font-bold capitalize">
                    {field}
                  </label>
                  <input
                    type="text"
                    value={form.location[field]}
                    onChange={e => set(`location.${field}`, e.target.value)}
                    placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                    className="w-full bg-[#111115] border border-[#222226] text-white text-sm px-3 py-2.5 focus:outline-none focus:border-primary"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Thresholds */}
          <div>
            <div className="text-[10px] text-textMuted font-bold tracking-widest uppercase mb-3">
              Alert Thresholds
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] text-textMuted uppercase tracking-wider mb-1.5 font-bold">
                  CO₂ (tCO2e)
                </label>
                <input
                  type="number"
                  value={form.emissionThresholds.carbonEmissions}
                  onChange={e => set('emissionThresholds.carbonEmissions', +e.target.value)}
                  className="w-full bg-[#111115] border border-[#222226] text-white text-sm px-3 py-2.5 focus:outline-none focus:border-primary font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] text-textMuted uppercase tracking-wider mb-1.5 font-bold">
                  Fuel (MT)
                </label>
                <input
                  type="number"
                  value={form.emissionThresholds.fuelConsumption}
                  onChange={e => set('emissionThresholds.fuelConsumption', +e.target.value)}
                  className="w-full bg-[#111115] border border-[#222226] text-white text-sm px-3 py-2.5 focus:outline-none focus:border-primary font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] text-textMuted uppercase tracking-wider mb-1.5 font-bold">
                  Waste (MT)
                </label>
                <input
                  type="number"
                  value={form.emissionThresholds.wasteGeneration}
                  onChange={e => set('emissionThresholds.wasteGeneration', +e.target.value)}
                  className="w-full bg-[#111115] border border-[#222226] text-white text-sm px-3 py-2.5 focus:outline-none focus:border-primary font-mono"
                />
              </div>
            </div>
          </div>

          {/* Certifications */}
          <div>
            <div className="text-[10px] text-textMuted font-bold tracking-widest uppercase mb-3">
              Certifications
            </div>
            <div className="flex flex-wrap gap-2">
              {CERT_OPTIONS.map(cert => {
                const active = form.certifications.includes(cert);
                return (
                  <button
                    key={cert}
                    type="button"
                    onClick={() => toggleCert(cert)}
                    className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider border transition-all duration-200 ${
                      active
                        ? 'bg-primary/15 border-primary text-primary'
                        : 'bg-transparent border-[#2a2a30] text-textMuted hover:border-primary/40 hover:text-white'
                    }`}
                  >
                    {active && <span className="mr-1">✓</span>}
                    {cert}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 text-xs text-red-400 bg-red-400/10 border border-red-400/20 px-4 py-3">
              <AlertCircle size={14} />
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2 border-t border-[#1a1a20]">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 text-xs font-bold uppercase tracking-wider border border-[#2a2a30] text-textMuted hover:text-white hover:border-[#444] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 text-xs font-bold uppercase tracking-wider bg-primary text-white hover:bg-primary/80 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {saving && <Loader size={12} className="animate-spin" />}
              {isEdit ? 'Save Changes' : 'Register Plant'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Delete Confirm ──────────────────────────────────────────────────
const DeleteModal = ({ plant, onClose, onConfirm }) => {
  const [deleting, setDeleting] = useState(false);
  const handleDelete = async () => {
    setDeleting(true);
    await onConfirm();
    setDeleting(false);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-[#0d0d0f] border border-red-500/30 w-full max-w-sm p-6 shadow-2xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center">
            <Trash2 size={18} className="text-red-400" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white">Delete Plant</h3>
            <p className="text-[10px] text-textMuted">This action cannot be undone</p>
          </div>
        </div>
        <p className="text-xs text-textMuted mb-6 leading-relaxed">
          Are you sure you want to delete <span className="text-white font-bold">{plant.plantName}</span>{' '}
          (<span className="font-mono text-primary">{plant.plantId}</span>)?
          Historical emission records will be preserved.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 text-xs font-bold uppercase border border-[#2a2a30] text-textMuted hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="flex-1 py-2.5 text-xs font-bold uppercase bg-red-500/80 text-white hover:bg-red-500 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {deleting && <Loader size={12} className="animate-spin" />}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Plant Card ──────────────────────────────────────────────────────
const PlantCard = ({ plant, stats, statsLoading, onEdit, onDelete }) => {
  const meta = INDUSTRY_META[plant.industry] || INDUSTRY_META.other;

  return (
    <div className="bg-[#111115] border border-[#222226] hover:border-[#333340] transition-all duration-300 group flex flex-col">
      {/* Card Header */}
      <div className="p-5 border-b border-[#1a1a20]">
        <div className="flex items-start justify-between mb-3">
          <div
            className="w-10 h-10 flex items-center justify-center text-xl rounded"
            style={{ backgroundColor: `${meta.color}18`, border: `1px solid ${meta.color}30` }}
          >
            {meta.icon}
          </div>
          <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onEdit(plant)}
              className="p-1.5 text-textMuted hover:text-primary hover:bg-primary/10 transition-colors rounded"
              title="Edit Plant"
            >
              <Edit3 size={13} />
            </button>
            <button
              onClick={() => onDelete(plant)}
              className="p-1.5 text-textMuted hover:text-red-400 hover:bg-red-400/10 transition-colors rounded"
              title="Delete Plant"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        <div>
          <span
            className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded mb-2 inline-block"
            style={{ color: meta.color, backgroundColor: `${meta.color}18` }}
          >
            {meta.label}
          </span>
          <h3 className="text-base font-black text-white leading-tight">{plant.plantName}</h3>
          <div className="flex items-center gap-1 mt-1">
            <span className="text-[10px] font-mono text-primary">{plant.plantId}</span>
          </div>
        </div>

        {(plant.location?.city || plant.location?.country) && (
          <div className="flex items-center gap-1 mt-3 text-[10px] text-textMuted">
            <MapPin size={10} />
            <span>
              {[plant.location.city, plant.location.state, plant.location.country]
                .filter(Boolean)
                .join(', ')}
            </span>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="p-5 flex-1">
        {statsLoading ? (
          <div className="flex items-center justify-center h-20">
            <Loader size={16} className="animate-spin text-textMuted" />
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Activity size={12} className="text-[#1b84ff]" />
              </div>
              <div className="text-sm font-black text-white font-mono">{formatNum(stats?.totalCO2)}</div>
              <div className="text-[9px] text-textMuted uppercase tracking-wider mt-0.5">tCO₂e</div>
            </div>
            <div className="text-center border-x border-[#1a1a20]">
              <div className="flex items-center justify-center mb-1">
                <Wind size={12} className="text-[#10b981]" />
              </div>
              <div className="text-sm font-black text-white font-mono">{formatNum(stats?.totalNOx)}</div>
              <div className="text-[9px] text-textMuted uppercase tracking-wider mt-0.5">NOx kg</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Flame size={12} className="text-[#f59e0b]" />
              </div>
              <div className="text-sm font-black text-white font-mono">{formatNum(stats?.totalSOx)}</div>
              <div className="text-[9px] text-textMuted uppercase tracking-wider mt-0.5">SOx kg</div>
            </div>
          </div>
        )}

        {/* Records */}
        {!statsLoading && stats && (
          <div className="mt-4 pt-4 border-t border-[#1a1a20] flex justify-between items-center">
            <div className="flex items-center gap-1.5 text-[10px] text-textMuted">
              <BarChart2 size={11} />
              <span>{stats.dataPoints || 0} emission records</span>
            </div>
            {stats.lastReport && (
              <div className="text-[9px] text-textMuted font-mono">
                Last: {new Date(stats.lastReport).toLocaleDateString()}
              </div>
            )}
          </div>
        )}

        {/* Thresholds */}
        {plant.emissionThresholds && (
          <div className="mt-3 pt-3 border-t border-[#1a1a20]">
            <div className="text-[9px] text-textMuted uppercase tracking-widest mb-2 font-bold">Thresholds</div>
            <div className="flex gap-2 flex-wrap">
              <span className="text-[9px] font-mono bg-[#1a1a20] border border-[#2a2a30] px-2 py-0.5 text-textMuted">
                CO₂ ≤ {plant.emissionThresholds.carbonEmissions}
              </span>
              <span className="text-[9px] font-mono bg-[#1a1a20] border border-[#2a2a30] px-2 py-0.5 text-textMuted">
                Fuel ≤ {plant.emissionThresholds.fuelConsumption}
              </span>
              <span className="text-[9px] font-mono bg-[#1a1a20] border border-[#2a2a30] px-2 py-0.5 text-textMuted">
                Waste ≤ {plant.emissionThresholds.wasteGeneration}
              </span>
            </div>
          </div>
        )}

        {/* Certifications */}
        {plant.certifications?.length > 0 && (
          <div className="mt-3 pt-3 border-t border-[#1a1a20]">
            <div className="flex flex-wrap gap-1.5">
              {plant.certifications.map(cert => (
                <span
                  key={cert}
                  className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-[#10b981] bg-[#10b981]/10 border border-[#10b981]/20 px-2 py-0.5 rounded"
                >
                  <CheckCircle size={8} />
                  {cert}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer action */}
      <div className="px-5 py-3 border-t border-[#1a1a20]">
        <button
          onClick={() => onEdit(plant)}
          className="w-full flex items-center justify-between text-[10px] font-bold text-textMuted hover:text-primary transition-colors uppercase tracking-wider group/btn"
        >
          <span>Manage Plant</span>
          <ChevronRight size={12} className="group-hover/btn:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
};

// ─── Main Component ──────────────────────────────────────────────────
const PlantManagement = () => {
  const [plantList, setPlantList] = useState([]);
  const [statsMap, setStatsMap] = useState({});
  const [statsLoading, setStatsLoading] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlant, setEditingPlant] = useState(null);
  const [deletingPlant, setDeletingPlant] = useState(null);
  const [search, setSearch] = useState('');
  const [industryFilter, setIndustryFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  const fetchPlants = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const res = await plantsApi.getAll();
      setPlantList(res.data);
      // Fetch stats for each plant
      res.data.forEach(async (plant) => {
        setStatsLoading(prev => ({ ...prev, [plant._id]: true }));
        try {
          const statsRes = await plantsApi.getStats(plant._id);
          setStatsMap(prev => ({ ...prev, [plant._id]: statsRes.data }));
        } catch {
          setStatsMap(prev => ({ ...prev, [plant._id]: null }));
        } finally {
          setStatsLoading(prev => ({ ...prev, [plant._id]: false }));
        }
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch plants.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchPlants(); }, [fetchPlants]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchPlants(true);
  };

  const handleSave = () => {
    setModalOpen(false);
    setEditingPlant(null);
    fetchPlants(true);
  };

  const handleEdit = (plant) => {
    setEditingPlant(plant);
    setModalOpen(true);
  };

  const handleDelete = async () => {
    if (!deletingPlant) return;
    try {
      await plantsApi.delete(deletingPlant._id);
      setDeletingPlant(null);
      fetchPlants(true);
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  // Filter
  const filtered = plantList.filter(plant => {
    const matchSearch =
      !search ||
      plant.plantName.toLowerCase().includes(search.toLowerCase()) ||
      plant.plantId.toLowerCase().includes(search.toLowerCase()) ||
      plant.location?.city?.toLowerCase().includes(search.toLowerCase()) ||
      plant.location?.country?.toLowerCase().includes(search.toLowerCase());
    const matchIndustry = industryFilter === 'all' || plant.industry === industryFilter;
    return matchSearch && matchIndustry;
  });

  // ── Render ──────────────────────────────────────────────────────────
  return (
    <div className="h-full flex flex-col space-y-6 text-textMain font-sans pb-8">

      {/* Modals */}
      {modalOpen && (
        <PlantModal
          plant={editingPlant}
          onClose={() => { setModalOpen(false); setEditingPlant(null); }}
          onSave={handleSave}
        />
      )}
      {deletingPlant && (
        <DeleteModal
          plant={deletingPlant}
          onClose={() => setDeletingPlant(null)}
          onConfirm={handleDelete}
        />
      )}

      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <div className="text-[10px] text-textMuted tracking-[0.2em] font-bold uppercase mb-1">
            Infrastructure Registry
          </div>
          <h1 className="text-3xl font-black tracking-tight mb-1">Plant Management</h1>
          <p className="text-xs text-textMuted font-medium">
            Manage industrial units, thresholds, and certification records.
            {plantList.length > 0 && (
              <span className="text-primary ml-2">({plantList.length} plants registered)</span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-2.5 border border-[#2a2a30] text-textMuted hover:text-white hover:border-[#444] transition-colors"
            title="Refresh"
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={() => { setEditingPlant(null); setModalOpen(true); }}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-xs font-black uppercase tracking-wider hover:bg-primary/80 transition-colors"
          >
            <Plus size={14} />
            Register Plant
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted" />
          <input
            type="text"
            placeholder="Search by name, ID, or location..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-[#111115] border border-[#222226] text-white text-xs pl-9 pr-4 py-2.5 focus:outline-none focus:border-primary placeholder-textMuted"
          />
        </div>
        <div className="flex items-center gap-2">
          {[{ value: 'all', label: 'All' }, ...INDUSTRY_OPTIONS].map(opt => (
            <button
              key={opt.value}
              onClick={() => setIndustryFilter(opt.value)}
              className={`px-4 py-2 text-[10px] font-bold uppercase tracking-wider border transition-all duration-200 ${
                industryFilter === opt.value
                  ? 'bg-primary/10 border-primary text-primary'
                  : 'border-[#2a2a30] text-textMuted hover:text-white hover:border-[#444]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center text-textMuted">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
          <div className="text-sm font-mono tracking-wider uppercase">Loading plant registry...</div>
        </div>
      ) : error ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 bg-[#111115] border border-red-500/20">
          <AlertCircle className="text-red-400 mb-4" size={48} />
          <h2 className="text-lg font-bold text-white mb-2">Failed to Load Plants</h2>
          <p className="text-sm text-textMuted text-center mb-6">{error}</p>
          <button
            onClick={() => fetchPlants()}
            className="px-6 py-2 bg-primary/10 border border-primary text-primary text-xs font-bold hover:bg-primary/20 transition-colors uppercase tracking-wider"
          >
            Retry
          </button>
        </div>
      ) : plantList.length === 0 ? (
        /* Empty State */
        <div className="flex-1 bg-[#111115] border border-[#222226] flex flex-col items-center justify-center p-12">
          <div className="w-20 h-20 border-2 border-dashed border-[#2a2a30] rounded-full flex items-center justify-center mb-6">
            <Factory size={32} className="text-textMuted opacity-40" />
          </div>
          <div className="text-lg font-bold text-white mb-2">No Plants Registered</div>
          <div className="text-sm text-textMuted text-center max-w-md mb-8">
            Register your first industrial unit to start tracking emissions, set alert thresholds, and manage certifications.
          </div>
          <button
            onClick={() => { setEditingPlant(null); setModalOpen(true); }}
            className="flex items-center gap-2 px-6 py-3 bg-primary text-white text-xs font-black uppercase tracking-wider hover:bg-primary/80 transition-colors"
          >
            <Plus size={14} />
            Register First Plant
          </button>
        </div>
      ) : (
        <>
          {/* Summary Bar */}
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: 'Total Plants',    val: plantList.length,  icon: <Factory size={14} className="text-primary" />,   sub: 'Registered units' },
              { label: 'Industries',      val: new Set(plantList.map(p => p.industry)).size, icon: <Zap size={14} className="text-[#f59e0b]" />, sub: 'Unique sectors' },
              { label: 'Certifications',  val: plantList.reduce((a, p) => a + (p.certifications?.length || 0), 0), icon: <CheckCircle size={14} className="text-[#10b981]" />, sub: 'Total certificates' },
              { label: 'Filtered View',   val: filtered.length,   icon: <Search size={14} className="text-[#8b5cf6]" />,  sub: 'Matching plants' },
            ].map(stat => (
              <div key={stat.label} className="bg-[#111115] border border-[#222226] p-4 flex items-center gap-4">
                <div className="w-9 h-9 rounded bg-[#1a1a20] flex items-center justify-center shrink-0">
                  {stat.icon}
                </div>
                <div>
                  <div className="text-xl font-black text-white leading-tight">{stat.val}</div>
                  <div className="text-[10px] text-textMuted uppercase tracking-wider font-bold">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Plant Cards Grid */}
          {filtered.length === 0 ? (
            <div className="flex-1 bg-[#111115] border border-[#222226] flex flex-col items-center justify-center p-12">
              <Search size={32} className="text-textMuted opacity-30 mb-4" />
              <div className="text-base font-bold text-white mb-2">No Plants Match Your Filter</div>
              <div className="text-sm text-textMuted text-center">
                Try adjusting the search term or industry filter.
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map(plant => (
                <PlantCard
                  key={plant._id}
                  plant={plant}
                  stats={statsMap[plant._id]}
                  statsLoading={statsLoading[plant._id]}
                  onEdit={handleEdit}
                  onDelete={setDeletingPlant}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default PlantManagement;
