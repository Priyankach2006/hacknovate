import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { issueService } from '../services/issueService';

const PRIORITY_COLORS = { high: '#EF4444', medium: '#F97316', low: '#22C55E' };

function StatCard({ icon, label, value, color, sub }) {
  return (
    <div style={{ background: '#1E293B', borderRadius: 16, border: `1px solid ${color}33`, padding: '20px 24px', flex: 1, minWidth: 160 }}>
      <div style={{ fontSize: 28, marginBottom: 8 }}>{icon}</div>
      <div style={{ color: '#94A3B8', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>{label}</div>
      <div style={{ color, fontSize: 36, fontWeight: 800 }}>{value ?? '—'}</div>
      {sub && <div style={{ color: '#64748B', fontSize: 11, marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

function TrendingCard({ issue, rank }) {
  const isHot = issue.report_count >= 10;
  const isWarm = issue.report_count >= 5;
  const fireColor = isHot ? '#EF4444' : isWarm ? '#F97316' : '#64748B';
  return (
    <div style={{ background: '#0F172A', border: `1px solid ${PRIORITY_COLORS[issue.priority] || '#334155'}44`, borderRadius: 12, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 14, animation: isHot ? 'glow 2s infinite' : 'none' }}>
      <div style={{ fontSize: 28, fontWeight: 900, color: '#334155', minWidth: 32 }}>#{rank}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <span style={{ background: PRIORITY_COLORS[issue.priority] + '22', color: PRIORITY_COLORS[issue.priority], fontSize: 10, fontWeight: 700, padding: '1px 7px', borderRadius: 20, textTransform: 'uppercase' }}>{issue.priority}</span>
          <span style={{ color: '#64748B', fontSize: 11 }}>{issue.category}</span>
        </div>
        <div style={{ color: '#E2E8F0', fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{issue.description?.slice(0, 70)}...</div>
        <div style={{ color: '#64748B', fontSize: 11, marginTop: 4 }}>{issue.address?.slice(0, 50)}</div>
      </div>
      <div style={{ textAlign: 'center', color: fireColor, flexShrink: 0, animation: isHot ? 'pulse 1s infinite' : 'none' }}>
        <div style={{ fontSize: 22 }}>🔥</div>
        <div style={{ fontSize: 15, fontWeight: 800 }}>{issue.report_count}</div>
        <div style={{ fontSize: 10 }}>reports</div>
      </div>
    </div>
  );
}

export default function DashboardHome() {
  const { department } = useAuth();
  const [stats, setStats] = useState(null);
  const [trending, setTrending] = useState([]);
  const [critical, setCritical] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, [department]);

  async function loadData() {
    try {
      const issues = await issueService.getIssues(department?.category);
      setTrending(issues.filter(i => i.status !== 'completed').slice(0, 5));

      const criticalIssues = issues.filter(i =>
        i.priority === 'high' && i.status !== 'completed'
      ).slice(0, 5);
      setCritical(criticalIssues);

      const open = issues.filter(i => !['completed'].includes(i.status)).length;
      const high = issues.filter(i => i.priority === 'high' && i.status !== 'completed').length;
      const completedToday = issues.filter(i => i.status === 'completed' && new Date(i.completed_at) > new Date(Date.now() - 86400000)).length;
      const overdue = issues.filter(i => i.sla_deadline && new Date(i.sla_deadline) < new Date() && i.status !== 'completed').length;

      setStats({ open, high, completedToday, overdue });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div style={{ color: '#94A3B8', padding: 40, textAlign: 'center' }}>Loading dashboard...</div>;

  return (
    <div style={{ padding: 24, fontFamily: "'Inter', sans-serif" }}>
      {/* Welcome */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ color: '#F1F5F9', fontSize: 26, fontWeight: 800, margin: 0 }}>
          Welcome, {department?.name} 👋
        </h1>
        <p style={{ color: '#64748B', margin: '6px 0 0', fontSize: 14 }}>
          Real-time AI-powered civic issue dashboard · Auto-refreshes every 30s
        </p>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
        <StatCard icon="📋" label="Open Issues" value={stats?.open} color="#3B82F6" />
        <StatCard icon="🚨" label="High Priority" value={stats?.high} color="#EF4444" />
        <StatCard icon="⏰" label="SLA Overdue" value={stats?.overdue} color="#F97316" sub="Requires immediate action" />
        <StatCard icon="✅" label="Closed Today" value={stats?.completedToday} color="#22C55E" />
      </div>

      {/* Two columns */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Trending */}
        <div style={{ background: '#1E293B', borderRadius: 16, border: '1px solid #334155', padding: 20 }}>
          <h2 style={{ color: '#F1F5F9', margin: '0 0 16px', fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            🔥 Trending Issues <span style={{ background: '#F97316', color: '#fff', borderRadius: 20, padding: '1px 8px', fontSize: 11 }}>High Report Count</span>
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {trending.length === 0 ? <div style={{ color: '#64748B', textAlign: 'center', padding: 20 }}>No trending issues</div> :
              trending.map((issue, i) => <TrendingCard key={issue.id} issue={issue} rank={i + 1} />)}
          </div>
        </div>

        {/* Critical */}
        <div style={{ background: '#1E293B', borderRadius: 16, border: '1px solid #334155', padding: 20 }}>
          <h2 style={{ color: '#F1F5F9', margin: '0 0 16px', fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            🚨 Critical Issues <span style={{ background: '#EF4444', color: '#fff', borderRadius: 20, padding: '1px 8px', fontSize: 11 }}>Needs Action</span>
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {critical.length === 0 ? <div style={{ color: '#64748B', textAlign: 'center', padding: 20 }}>No critical issues 🎉</div> :
              critical.map(issue => (
                <div key={issue.id} style={{ background: '#450A0A', border: '1px solid #7F1D1D44', borderRadius: 12, padding: '12px 14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ color: '#FCA5A5', fontWeight: 700, fontSize: 13 }}>{issue.category?.toUpperCase()}</span>
                    {issue.sla_deadline && <span style={{ color: new Date(issue.sla_deadline) < new Date() ? '#EF4444' : '#F97316', fontSize: 11, fontWeight: 700 }}>
                      {new Date(issue.sla_deadline) < new Date() ? '❌ OVERDUE' : `⏳ ${Math.max(0, Math.round((new Date(issue.sla_deadline) - new Date()) / 3600000))}h left`}
                    </span>}
                  </div>
                  <div style={{ color: '#FCA5A5', fontSize: 12, marginBottom: 4 }}>{issue.description?.slice(0, 80)}...</div>
                  {issue.recommended_action && <div style={{ color: '#F87171', fontSize: 11, fontStyle: 'italic' }}>⚡ {issue.recommended_action}</div>}
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
