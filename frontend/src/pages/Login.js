import React, { useState, useEffect } from 'react';
import { auth } from '../api/api';
import { useNavigate, Link } from 'react-router-dom';
import nflLogo from '../assets/nfl-logo.jpg';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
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
      const response = await auth.login(formData);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-background bg-grid-pattern font-sans">
      <div className="bg-surface border border-border p-8 shadow-2xl w-96 relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-primary"></div>
        {/* NFL Logo + Branding */}
        <div className="flex flex-col items-center mb-8 gap-3">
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
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-textMuted tracking-wider uppercase mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-[#0a0a0c] border border-border text-white focus:outline-none focus:border-primary text-sm font-mono transition-colors"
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
              className="w-full px-3 py-2 bg-[#0a0a0c] border border-border text-white focus:outline-none focus:border-primary text-sm font-mono transition-colors"
              required
            />
          </div>
          {error && <p className="text-alert text-xs font-mono">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary/10 text-primary border border-primary py-2 mt-4 hover:bg-primary hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-bold tracking-wider uppercase text-sm"
          >
            {loading ? 'Authenticating...' : 'Access System'}
          </button>
          <div className="text-center text-xs text-textMuted mt-6 pt-4 border-t border-border">
            UNAUTHORIZED ACCESS PROHIBITED<br />
            <Link to="/register" className="text-primary hover:text-white transition-colors mt-2 inline-block">Request Access (Register)</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
