import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { issueService } from '../services/issueService';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

const COLORS = { road: '#F97316', water: '#3B82F6', electricity: '#EAB308', garbage: '#22C55E', others: '#8B5CF6' };

export default function AnalyticsPage() {
  const { department } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, [department]);

  async function loadData() {
    setLoading(true);
    try {
      const data = await issueService.getIssues(department?.category, 500);
      setIssues(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  const byCat = Object.entries(
    issues.reduce((acc, i) => { acc[i.category] = (acc[i.category] || 0) + 1; return acc; }, {})
  ).map(([cat, count]) => ({ cat, count }));

  const byPriority = [
    { name: 'High 🚨', value: issues.filter(i => i.priority === 'high').length, color: '#EF4444' },
    { name: 'Medium ⚠️', value: issues.filter(i => i.priority === 'medium').length, color: '#F97316' },
    { name: 'Low ✅', value: issues.filter(i => i.priority === 'low').length, color: '#22C55E' },
  ];

  const byStatus = [
    { name: 'Submitted', value: issues.filter(i => i.status === 'submitted').length },
    { name: 'Assigned', value: issues.filter(i => i.status === 'assigned').length },
    { name: 'In Progress', value: issues.filter(i => i.status === 'in_progress').length },
    { name: 'Completed', value: issues.filter(i => i.status === 'completed').length },
  ];

  const totalSLA = issues.filter(i => i.sla_deadline).length;
  const slaBreached = issues.filter(i => i.sla_deadline && new Date(i.sla_deadline) < new Date() && i.status !== 'completed').length;
  const slaCompliance = totalSLA > 0 ? ((totalSLA - slaBreached) / totalSLA * 100).toFixed(1) : 100;

  const topReported = [...issues].sort((a, b) => (b.report_count || 1) - (a.report_count || 1)).slice(0, 5);

  // Daily trend (last 7 days)
  const dailyTrend = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const dayIssues = issues.filter(issue => {
      const id = new Date(issue.created_at);
      return id.toDateString() === d.toDateString();
    });
    return { day: d.toLocaleDateString('en', { weekday: 'short' }), total: dayIssues.length, high: dayIssues.filter(is => is.priority === 'high').length };
  });

  if (loading) return <div style={{ color: '#94A3B8', padding: 40, textAlign: 'center' }}>Loading analytics...</div>;

  return (
    <div style={{ padding: 24, fontFamily: "'Inter', sans-serif" }}>
      <h1 style={{ color: '#F1F5F9', margin: '0 0 8px', fontSize: 22, fontWeight: 800 }}>Analytics</h1>
      <p style={{ color: '#64748B', margin: '0 0 24px', fontSize: 13 }}>AI-powered insights · {issues.length} total issues analyzed</p>

      {/* SLA Compliance Banner */}
      <div style={{
        background: Number(slaCompliance) >= 80 ? '#052E16' : '#450A0A',
        border: `1px solid ${Number(slaCompliance) >= 80 ? '#166534' : '#7F1D1D'}`,
        borderRadius: 14, padding: '16px 24px', marginBottom: 24,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
      }}>
        <div>
          <div style={{ color: Number(slaCompliance) >= 80 ? '#86EFAC' : '#FCA5A5', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>
            {Number(slaCompliance) >= 80 ? '✅ SLA Compliance Healthy' : '⚠️ SLA Compliance Critical'}
          </div>
          <div style={{ color: '#94A3B8', fontSize: 12 }}>{slaBreached} breached out of {totalSLA} issues with deadlines</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ color: Number(slaCompliance) >= 80 ? '#22C55E' : '#EF4444', fontSize: 42, fontWeight: 900 }}>{slaCompliance}%</div>
          <div style={{ color: '#64748B', fontSize: 11 }}>compliance rate</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
        {/* Issues by Category */}
        <div style={{ background: '#1E293B', border: '1px solid #334155', borderRadius: 16, padding: 20 }}>
          <h3 style={{ color: '#F1F5F9', margin: '0 0 16px', fontSize: 15, fontWeight: 700 }}>Issues by Category</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={byCat}>
              <XAxis dataKey="cat" tick={{ fill: '#94A3B8', fontSize: 11 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid #334155', borderRadius: 8, color: '#F1F5F9' }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {byCat.map((entry, i) => <Cell key={i} fill={COLORS[entry.cat] || '#6B7280'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Priority Breakdown */}
        <div style={{ background: '#1E293B', border: '1px solid #334155', borderRadius: 16, padding: 20 }}>
          <h3 style={{ color: '#F1F5F9', margin: '0 0 16px', fontSize: 15, fontWeight: 700 }}>Priority Breakdown</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={byPriority} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                {byPriority.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid #334155', borderRadius: 8, color: '#F1F5F9' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Daily Trend */}
      <div style={{ background: '#1E293B', border: '1px solid #334155', borderRadius: 16, padding: 20, marginBottom: 24 }}>
        <h3 style={{ color: '#F1F5F9', margin: '0 0 16px', fontSize: 15, fontWeight: 700 }}>7-Day Issue Trend</h3>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={dailyTrend}>
            <XAxis dataKey="day" tick={{ fill: '#94A3B8', fontSize: 11 }} />
            <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} />
            <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid #334155', borderRadius: 8, color: '#F1F5F9' }} />
            <Line type="monotone" dataKey="total" stroke="#3B82F6" strokeWidth={2} dot={{ fill: '#3B82F6' }} name="Total" />
            <Line type="monotone" dataKey="high" stroke="#EF4444" strokeWidth={2} dot={{ fill: '#EF4444' }} name="High Priority" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Top Reported Issues */}
      <div style={{ background: '#1E293B', border: '1px solid #334155', borderRadius: 16, padding: 20 }}>
        <h3 style={{ color: '#F1F5F9', margin: '0 0 16px', fontSize: 15, fontWeight: 700 }}>🔥 Top Reported Issues (Social Pressure)</h3>
        {topReported.map((issue, i) => (
          <div key={issue.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 0', borderBottom: i < topReported.length - 1 ? '1px solid #1E293B' : 'none' }}>
            <div style={{ color: '#334155', fontWeight: 900, fontSize: 22, minWidth: 30 }}>#{i + 1}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ color: '#E2E8F0', fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{issue.description?.slice(0, 80)}</div>
              <div style={{ color: '#64748B', fontSize: 11, marginTop: 2 }}>{issue.category} · {issue.address?.slice(0, 40)}</div>
            </div>
            <div style={{ textAlign: 'center', color: issue.report_count >= 10 ? '#EF4444' : issue.report_count >= 5 ? '#F97316' : '#64748B' }}>
              <div style={{ fontSize: 22 }}>🔥</div>
              <div style={{ fontWeight: 800 }}>{issue.report_count || 1}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
