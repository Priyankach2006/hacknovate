import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { workerService } from './services/issueService';
import LoginPage from './pages/LoginPage';
import DashboardHome from './pages/DashboardHome';
import IssuesPage from './pages/IssuesPage';
import WorkersPage from './pages/WorkersPage';
import AnalyticsPage from './pages/AnalyticsPage';
import ThirdPartyPage from './pages/ThirdPartyPage';
import LandingPage from './pages/LandingPage';
import PublicReportPage from './pages/PublicReportPage';

const NAV_ITEMS = [
  { to: '/dashboard', label: '🏠 Overview', end: true },
  { to: '/dashboard/issues', label: '📋 Issues' },
  { to: '/dashboard/workers', label: '👷 Workers' },
  { to: '/dashboard/analytics', label: '📊 Analytics' },
  { to: '/dashboard/thirdparty', label: '🏢 Contractors' },
];

function Sidebar() {
  const { department, logout } = useAuth();

  useEffect(() => {
    const check = async () => {
      try { await workerService.triggerReassignment(); } catch {}
    };
    const id = setInterval(check, 5 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div style={{
      width: 240, minWidth: 240, background: '#0F172A', borderRight: '1px solid #1E293B',
      display: 'flex', flexDirection: 'column', height: '100vh', position: 'sticky', top: 0
    }}>
      <div style={{ padding: '24px 20px', borderBottom: '1px solid #1E293B' }}>
        <div style={{ fontSize: 28, marginBottom: 6 }}>🏛️</div>
        <div style={{ color: '#F1F5F9', fontWeight: 800, fontSize: 18 }}>SewaMitr</div>
        <div style={{ color: '#64748B', fontSize: 11, marginTop: 2 }}>Command Center</div>
        <div style={{ marginTop: 12, background: department?.color + '22', border: `1px solid ${department?.color}44`, borderRadius: 8, padding: '6px 10px' }}>
          <div style={{ color: department?.color, fontSize: 11, fontWeight: 700 }}>{department?.name}</div>
          <div style={{ color: '#64748B', fontSize: 10 }}>{department?.category ? `${department.category} dept` : 'all departments'}</div>
        </div>
      </div>

      <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        {NAV_ITEMS.map(item => (
          <NavLink key={item.to} to={item.to} end={item.end}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', padding: '10px 12px', borderRadius: 10,
              textDecoration: 'none', fontSize: 13, fontWeight: 600,
              background: isActive ? '#1E293B' : 'transparent',
              color: isActive ? '#F1F5F9' : '#64748B',
              transition: 'all 0.2s',
            })}>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div style={{ padding: '16px 20px', borderTop: '1px solid #1E293B' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
          <div style={{ width: 8, height: 8, background: '#22C55E', borderRadius: '50%', animation: 'pulse 2s infinite' }} />
          <span style={{ color: '#22C55E', fontSize: 11, fontWeight: 600 }}>Live · Supabase Realtime</span>
        </div>
        <button onClick={logout} style={{ width: '100%', background: 'none', border: '1px solid #334155', color: '#94A3B8', borderRadius: 8, padding: '8px', cursor: 'pointer', fontSize: 12 }}>
          🚪 Logout
        </button>
      </div>
    </div>
  );
}

function Layout() {
  const { department } = useAuth();
  if (!department) return <Navigate to="/login" replace />;
  return (
    <div style={{ display: 'flex', height: '100vh', background: '#0F172A', fontFamily: "'Inter', sans-serif" }}>
      <Sidebar />
      <div style={{ flex: 1, overflowY: 'auto' }}>
        <Routes>
          <Route path="/" element={<DashboardHome />} />
          <Route path="/issues" element={<IssuesPage />} />
          <Route path="/workers" element={<WorkersPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/thirdparty" element={<ThirdPartyPage />} />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <style>{`
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { background: #0F172A; }
          @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
          @keyframes glow { 0%, 100% { box-shadow: 0 0 8px rgba(239,68,68,0.3); } 50% { box-shadow: 0 0 20px rgba(239,68,68,0.6); } }
          @keyframes ping { 0% { transform: scale(1); opacity: 1; } 75%, 100% { transform: scale(2); opacity: 0; } }
          select { cursor: pointer; }
          ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #0F172A; } ::-webkit-scrollbar-thumb { background: #334155; border-radius: 3px; }
          a:hover { opacity: 0.85; }
        `}</style>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/report" element={<PublicReportPage />} />
          <Route path="/dashboard/*" element={<Layout />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
