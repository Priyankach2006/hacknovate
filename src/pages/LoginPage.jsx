import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function LoginPage() {
  const { login, department } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (department) navigate('/dashboard');
  }, [department, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const result = login(email, password);
    if (!result.success) {
      setError(result.error);
      setLoading(false);
    } else {
      navigate('/dashboard');
    }
  };

  const demoAccounts = [
    { email: 'admin@sewamitr.gov.in', password: 'admin1234', label: '🏛️ Admin (All Depts)', color: '#8B5CF6' },
    { email: 'road@sewamitr.gov.in', password: 'demo1234', label: '🛣️ Road Dept', color: '#F97316' },
    { email: 'water@sewamitr.gov.in', password: 'demo1234', label: '💧 Water Dept', color: '#3B82F6' },
    { email: 'electricity@sewamitr.gov.in', password: 'demo1234', label: '⚡ Electricity Dept', color: '#EAB308' },
    { email: 'garbage@sewamitr.gov.in', password: 'demo1234', label: '🗑️ Sanitation Dept', color: '#22C55E' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 50%, #0F172A 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, fontFamily: "'Inter', sans-serif" }}>
      <div style={{ width: '100%', maxWidth: 460 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>🏛️</div>
          <h1 style={{ color: '#fff', fontSize: 32, fontWeight: 800, margin: 0, letterSpacing: -1 }}>SewaMitr</h1>
          <p style={{ color: '#94A3B8', margin: '8px 0 0', fontSize: 15 }}>Department Command Center</p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 12, flexWrap: 'wrap' }}>
            {['AI-Powered', 'Real-Time SLA', 'Smart Assignment'].map(t => (
              <span key={t} style={{ background: '#1E293B', border: '1px solid #334155', color: '#94A3B8', borderRadius: 20, padding: '3px 10px', fontSize: 11 }}>{t}</span>
            ))}
          </div>
        </div>

        {/* Login Card */}
        <div style={{ background: '#1E293B', borderRadius: 20, border: '1px solid #334155', padding: 32, boxShadow: '0 25px 50px rgba(0,0,0,0.5)' }}>
          <h2 style={{ color: '#F1F5F9', margin: '0 0 24px', fontSize: 20, fontWeight: 700 }}>Department Login</h2>
          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', color: '#94A3B8', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Email</label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)} required
                placeholder="dept@sewamitr.gov.in"
                style={{ width: '100%', background: '#0F172A', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#F1F5F9', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', color: '#94A3B8', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Password</label>
              <input
                type="password" value={password} onChange={e => setPassword(e.target.value)} required
                placeholder="••••••••"
                style={{ width: '100%', background: '#0F172A', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#F1F5F9', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
            {error && <div style={{ background: '#450A0A', border: '1px solid #7F1D1D', color: '#FCA5A5', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13 }}>{error}</div>}
            <button type="submit" disabled={loading} style={{ width: '100%', background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)', color: '#fff', border: 'none', borderRadius: 10, padding: '14px', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>
              {loading ? 'Signing in...' : '🚀 Login to Dashboard'}
            </button>
          </form>

          {/* Demo Accounts */}
          <div style={{ marginTop: 24, borderTop: '1px solid #334155', paddingTop: 20 }}>
            <p style={{ color: '#64748B', fontSize: 12, margin: '0 0 12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>Quick Demo Login</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {demoAccounts.map(acc => (
                <button key={acc.email} onClick={() => { setEmail(acc.email); setPassword(acc.password); }}
                  style={{ background: acc.color + '15', border: `1px solid ${acc.color}40`, color: acc.color, borderRadius: 8, padding: '8px 12px', cursor: 'pointer', fontSize: 12, fontWeight: 600, textAlign: 'left' }}>
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
