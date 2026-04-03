import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { issueService, workerService } from '../services/issueService';
import { SLACountdown, PriorityBadge, ReportCountBadge, AIInsightsPanel, AssignmentBadge } from '../components/IssueComponents';

const STATUS_COLORS = { submitted: '#3B82F6', assigned: '#8B5CF6', in_progress: '#F97316', completed: '#22C55E', overdue: '#EF4444', pending: '#64748B' };
const CATEGORIES = ['all', 'road', 'water', 'electricity', 'garbage', 'others'];
const PRIORITIES = ['all', 'high', 'medium', 'low'];

function AssignModal({ issue, workers, onAssign, onClose }) {
  const [selectedWorker, setSelectedWorker] = useState('auto');
  const [slaHours, setSlaHours] = useState(48);
  const [loading, setLoading] = useState(false);

  const handleAssign = async () => {
    setLoading(true);
    await onAssign(issue.id, selectedWorker === 'auto' ? null : selectedWorker, slaHours);
    setLoading(false);
    onClose();
  };

  const categoryWorkers = workers.filter(w => w.category === issue.category && !w.is_blocked && w.is_active);

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 }}>
      <div style={{ background: '#1E293B', border: '1px solid #334155', borderRadius: 20, padding: 28, width: '100%', maxWidth: 500 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ color: '#F1F5F9', margin: 0, fontSize: 18 }}>Assign Issue</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', fontSize: 20 }}>✕</button>
        </div>

        <div style={{ background: '#0F172A', borderRadius: 10, padding: 14, marginBottom: 20 }}>
          <div style={{ color: '#94A3B8', fontSize: 12, marginBottom: 4 }}>Issue</div>
          <div style={{ color: '#E2E8F0', fontSize: 13 }}>{issue.description?.slice(0, 100)}</div>
          <div style={{ color: '#64748B', fontSize: 11, marginTop: 4 }}>{issue.category} · {issue.priority} priority</div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', color: '#94A3B8', fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Worker Assignment</label>
          <select value={selectedWorker} onChange={e => setSelectedWorker(e.target.value)}
            style={{ width: '100%', background: '#0F172A', border: '1px solid #334155', borderRadius: 8, padding: '10px 12px', color: '#F1F5F9', fontSize: 13 }}>
            <option value="auto">🤖 Auto-Assign (AI Smart Selection)</option>
            {categoryWorkers.map(w => (
              <option key={w.id} value={w.id}>
                {w.name} — Score: {w.performance_score?.toFixed(1)}/10 · Load: {w.current_workload} tasks
              </option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: 24 }}>
          <label style={{ display: 'block', color: '#94A3B8', fontSize: 12, fontWeight: 600, marginBottom: 8 }}>SLA Hours: {slaHours}h</label>
          <input type="range" min={4} max={168} value={slaHours} onChange={e => setSlaHours(Number(e.target.value))}
            style={{ width: '100%', accentColor: '#3B82F6' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B', fontSize: 11, marginTop: 4 }}>
            <span>4h (urgent)</span><span>48h (standard)</span><span>168h (7 days)</span>
          </div>
        </div>

        <button onClick={handleAssign} disabled={loading} style={{ width: '100%', background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)', color: '#fff', border: 'none', borderRadius: 10, padding: '14px', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>
          {loading ? 'Assigning...' : '🚀 Assign Now'}
        </button>
      </div>
    </div>
  );
}

export default function IssuesPage() {
  const { department } = useAuth();
  const [issues, setIssues] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [prioFilter, setPrioFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('open');
  const [assignModal, setAssignModal] = useState(null);
  const [sort, setSort] = useState('report_count');

  useEffect(() => {
    loadData();
    // Real-time subscription
    const sub = issueService.subscribeToIssues(department?.category, () => loadData());
    return () => sub.unsubscribe();
  }, [department]);

  async function loadData() {
    setLoading(true);
    try {
      const [issuesData, workersData] = await Promise.all([
        issueService.getIssues(department?.category, 200),
        workerService.getWorkers(department?.category),
      ]);
      setIssues(issuesData);
      setWorkers(workersData);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  async function handleAssign(issueId, workerId, slaHours) {
    try {
      await issueService.assignIssue(issueId, department?.id, workerId, slaHours);
      await loadData();
    } catch (e) { alert('Assignment failed: ' + e.message); }
  }

  const filtered = issues
    .filter(i => {
      if (statusFilter === 'open') return !['completed'].includes(i.status);
      if (statusFilter === 'completed') return i.status === 'completed';
      if (statusFilter === 'overdue') return i.sla_deadline && new Date(i.sla_deadline) < new Date() && i.status !== 'completed';
      return true;
    })
    .filter(i => catFilter === 'all' || i.category === catFilter)
    .filter(i => prioFilter === 'all' || i.priority === prioFilter)
    .filter(i => !search || i.description?.toLowerCase().includes(search.toLowerCase()) || i.address?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sort === 'report_count') return (b.report_count || 1) - (a.report_count || 1);
      if (sort === 'priority') return ['high', 'medium', 'low'].indexOf(a.priority) - ['high', 'medium', 'low'].indexOf(b.priority);
      if (sort === 'sla') return new Date(a.sla_deadline || 0) - new Date(b.sla_deadline || 0);
      return new Date(b.created_at) - new Date(a.created_at);
    });

  return (
    <div style={{ padding: 24, fontFamily: "'Inter', sans-serif" }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1 style={{ color: '#F1F5F9', margin: 0, fontSize: 22, fontWeight: 800 }}>Issue Management</h1>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => workerService.triggerReassignment().then(() => loadData())}
            style={{ background: '#7F1D1D', border: '1px solid #B91C1C', color: '#FCA5A5', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>
            🔄 Trigger Auto-Reassign SLA Breached
          </button>
          <button onClick={loadData} style={{ background: '#1E293B', border: '1px solid #334155', color: '#94A3B8', borderRadius: 8, padding: '8px 12px', cursor: 'pointer', fontSize: 12 }}>🔃 Refresh</button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search issues..."
          style={{ flex: 1, minWidth: 200, background: '#1E293B', border: '1px solid #334155', borderRadius: 8, padding: '9px 12px', color: '#F1F5F9', fontSize: 13, outline: 'none' }} />
        {[['Status', ['open','completed','overdue','all'], statusFilter, setStatusFilter],
           ['Category', CATEGORIES, catFilter, setCatFilter],
           ['Priority', PRIORITIES, prioFilter, setPrioFilter],
           ['Sort', ['report_count','priority','sla','created_at'], sort, setSort]].map(([label, opts, val, setter]) => (
          <select key={label} value={val} onChange={e => setter(e.target.value)}
            style={{ background: '#1E293B', border: '1px solid #334155', borderRadius: 8, padding: '9px 12px', color: '#F1F5F9', fontSize: 13 }}>
            {opts.map(o => <option key={o} value={o}>{label}: {o}</option>)}
          </select>
        ))}
      </div>

      <div style={{ color: '#64748B', fontSize: 12, marginBottom: 12 }}>{filtered.length} issues shown</div>

      {loading ? <div style={{ color: '#94A3B8', textAlign: 'center', padding: 60 }}>Loading issues...</div> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map(issue => {
            const isOverdue = issue.sla_deadline && new Date(issue.sla_deadline) < new Date() && issue.status !== 'completed';
            return (
              <div key={issue.id} style={{
                background: isOverdue ? '#450A0A' : '#1E293B',
                border: `1px solid ${isOverdue ? '#7F1D1D' : '#334155'}`,
                borderRadius: 14, padding: '16px 20px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <PriorityBadge priority={issue.priority} />
                    <ReportCountBadge count={issue.report_count} />
                    <span style={{ background: STATUS_COLORS[issue.status] + '22', color: STATUS_COLORS[issue.status], borderRadius: 20, padding: '2px 10px', fontSize: 11, fontWeight: 700 }}>{issue.status}</span>
                    <AssignmentBadge assignments={issue.assignments} />
                    <span style={{ color: '#64748B', fontSize: 12 }}>{issue.category}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <SLACountdown deadline={issue.sla_deadline} />
                    {issue.urgency === 'HIGH' && <span style={{ color: '#EF4444', fontSize: 12, fontWeight: 700, animation: 'pulse 1s infinite' }}>🚨 HIGH URGENCY</span>}
                  </div>
                </div>

                <div style={{ color: '#E2E8F0', fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{issue.description?.slice(0, 120)}</div>
                <div style={{ color: '#64748B', fontSize: 12, marginBottom: 10 }}>📍 {issue.address} · {new Date(issue.created_at).toLocaleString()}</div>

                <AIInsightsPanel issue={issue} />

                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  {issue.status === 'submitted' && (
                    <button onClick={() => setAssignModal(issue)}
                      style={{ background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)', color: '#fff', border: 'none', borderRadius: 8, padding: '7px 14px', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>
                      🚀 Assign Worker
                    </button>
                  )}
                  {issue.status === 'assigned' && (
                    <button onClick={() => setAssignModal(issue)}
                      style={{ background: '#1D4ED8', color: '#fff', border: 'none', borderRadius: 8, padding: '7px 14px', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
                      🔄 Reassign
                    </button>
                  )}
                  {isOverdue && <span style={{ color: '#EF4444', fontSize: 12, fontWeight: 700, padding: '7px 0' }}>❌ SLA BREACHED — Auto-reassignment pending</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {assignModal && <AssignModal issue={assignModal} workers={workers} onAssign={handleAssign} onClose={() => setAssignModal(null)} />}
    </div>
  );
}
