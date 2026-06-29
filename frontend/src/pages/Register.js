import React, { useState } from 'react';
import { auth } from '../api/api';
import { useNavigate, Link } from 'react-router-dom';
import nflLogo from '../assets/nfl-logo.jpg';

const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    role: 'analyst',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await auth.register(formData);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-background bg-grid-pattern font-sans py-8">
      <div className="bg-surface border border-border p-8 shadow-2xl w-96 relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-secondary"></div>
        {/* NFL Logo + Branding */}
        <div className="flex flex-col items-center mb-6 gap-3">
          <div className="w-20 h-20 flex items-center justify-center bg-white rounded-lg p-1.5 shadow-lg">
            <img src={nflLogo} alt="NFL Logo" className="w-full h-full object-contain" />
          </div>
          <div className="text-center">
            <h1 className="text-xl font-black text-white tracking-widest uppercase">DARPAN</h1>
            <p className="text-[9px] text-textMuted tracking-[0.2em] uppercase font-bold mt-0.5">
              Digital Analysis &amp; Reporting of Pollution
            </p>
          </div>
        </div>
        <div className="text-[10px] font-bold text-secondary tracking-widest uppercase mb-4 text-center border-b border-border pb-2">
          New Operator Registration
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-textMuted tracking-wider uppercase mb-1">Full Name</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-[#0a0a0c] border border-border text-white focus:outline-none focus:border-secondary text-sm font-mono transition-colors"
              required
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-textMuted tracking-wider uppercase mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-[#0a0a0c] border border-border text-white focus:outline-none focus:border-secondary text-sm font-mono transition-colors"
              required
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-textMuted tracking-wider uppercase mb-1">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-[#0a0a0c] border border-border text-white focus:outline-none focus:border-secondary text-sm font-mono transition-colors"
              required
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-textMuted tracking-wider uppercase mb-1">Role / Clearance</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-[#0a0a0c] border border-border text-white focus:outline-none focus:border-secondary text-sm font-mono transition-colors appearance-none"
            >
              <option value="analyst">Level 1 - Analyst</option>
              <option value="admin">Level 5 - Admin</option>
              <option value="viewer">Level 0 - Viewer</option>
            </select>
          </div>
          {error && <p className="text-alert text-xs font-mono">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-secondary/10 text-secondary border border-secondary py-2 mt-4 hover:bg-secondary hover:text-background transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-bold tracking-wider uppercase text-sm"
          >
            {loading ? 'Processing...' : 'Submit Request'}
          </button>
          <div className="text-center text-xs text-textMuted mt-6 pt-4 border-t border-border">
            Already have clearance?<br/>
            <Link to="/login" className="text-secondary hover:text-white transition-colors mt-2 inline-block">Return to Login</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
