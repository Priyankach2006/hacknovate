import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { workerService } from '../services/issueService';

const SCORE_COLOR = s => s >= 8 ? '#22C55E' : s >= 5 ? '#F97316' : '#EF4444';

function PerformanceRing({ score }) {
  const pct = (score / 10) * 100;
  const r = 30, c = 2 * Math.PI * r;
  const dash = (pct / 100) * c;
  return (
    <svg width={80} height={80} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={40} cy={40} r={r} fill="none" stroke="#1E293B" strokeWidth={7} />
      <circle cx={40} cy={40} r={r} fill="none" stroke={SCORE_COLOR(score)} strokeWidth={7}
        strokeDasharray={`${dash} ${c - dash}`} strokeLinecap="round" style={{ transition: 'stroke-dasharray 0.6s ease' }} />
      <text x={40} y={44} textAnchor="middle" style={{ transform: 'rotate(90deg)', transformOrigin: '40px 40px' }}
        fill={SCORE_COLOR(score)} fontSize={14} fontWeight={800}>{score?.toFixed(1)}</text>
    </svg>
  );
}

export default function WorkersPage() {
  const { department } = useAuth();
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addForm, setAddForm] = useState(false);
  const [newWorker, setNewWorker] = useState({ name: '', phone: '', email: '', category: department?.category || 'road' });

  useEffect(() => { loadWorkers(); }, [department]);

  async function loadWorkers() {
    setLoading(true);
    try {
      const data = await workerService.getWorkers(department?.category);
      setWorkers(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  async function toggleBlock(workerId, blocked) {
    await workerService.blockWorker(workerId, !blocked);
    await loadWorkers();
  }

  const onTimeRate = w => w.total_completed > 0 ? ((w.on_time_completions / w.total_completed) * 100).toFixed(0) : 'N/A';

  return (
    <div style={{ padding: 24, fontFamily: "'Inter', sans-serif" }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ color: '#F1F5F9', margin: 0, fontSize: 22, fontWeight: 800 }}>Worker Management</h1>
          <p style={{ color: '#64748B', margin: '4px 0 0', fontSize: 13 }}>{workers.length} workers · Smart assignment engine active</p>
        </div>
        <button onClick={() => setAddForm(!addForm)}
          style={{ background: 'linear-gradient(135deg,#3B82F6,#8B5CF6)', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 18px', cursor: 'pointer', fontWeight: 700, fontSize: 13 }}>
          + Add Worker
        </button>
      </div>

      {/* Add Worker Form */}
      {addForm && (
        <div style={{ background: '#1E293B', border: '1px solid #334155', borderRadius: 14, padding: 20, marginBottom: 20 }}>
          <h3 style={{ color: '#F1F5F9', margin: '0 0 16px', fontSize: 16 }}>Add New Worker</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
            {[['Name', 'name'], ['Phone', 'phone'], ['Email', 'email']].map(([label, key]) => (
              <div key={key}>
                <label style={{ display: 'block', color: '#94A3B8', fontSize: 12, marginBottom: 4 }}>{label}</label>
                <input value={newWorker[key]} onChange={e => setNewWorker({...newWorker, [key]: e.target.value})}
                  style={{ width: '100%', background: '#0F172A', border: '1px solid #334155', borderRadius: 8, padding: '9px 12px', color: '#F1F5F9', fontSize: 13, boxSizing: 'border-box' }} />
              </div>
            ))}
            <div>
              <label style={{ display: 'block', color: '#94A3B8', fontSize: 12, marginBottom: 4 }}>Category</label>
              <select value={newWorker.category} onChange={e => setNewWorker({...newWorker, category: e.target.value})}
                style={{ width: '100%', background: '#0F172A', border: '1px solid #334155', borderRadius: 8, padding: '9px 12px', color: '#F1F5F9', fontSize: 13 }}>
                {['road','water','electricity','garbage','others'].map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button style={{ background: '#3B82F6', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 18px', cursor: 'pointer', fontWeight: 700, fontSize: 13 }}>Save Worker</button>
            <button onClick={() => setAddForm(false)} style={{ background: 'none', border: '1px solid #334155', color: '#94A3B8', borderRadius: 8, padding: '9px 18px', cursor: 'pointer', fontSize: 13 }}>Cancel</button>
          </div>
          <p style={{ color: '#64748B', fontSize: 11, marginTop: 10 }}>ℹ️ Worker must also register via the Worker App with same email.</p>
        </div>
      )}

      {loading ? <div style={{ color: '#94A3B8', textAlign: 'center', padding: 60 }}>Loading workers...</div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
          {workers.length === 0 && (
            <div style={{ gridColumn: '1/-1', color: '#64748B', textAlign: 'center', padding: 60 }}>
              No workers found. Add workers via the Worker App first.
            </div>
          )}
          {workers.map(w => (
            <div key={w.id} style={{
              background: w.is_blocked ? '#1C1010' : '#1E293B',
              border: `1px solid ${w.is_blocked ? '#7F1D1D' : '#334155'}`,
              borderRadius: 16, padding: 20, opacity: w.is_blocked ? 0.75 : 1
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <div style={{ width: 36, height: 36, background: '#334155', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>👷</div>
                    <div>
                      <div style={{ color: '#F1F5F9', fontWeight: 700, fontSize: 14 }}>{w.name}</div>
                      <div style={{ color: '#64748B', fontSize: 11 }}>{w.email || w.phone || 'No contact'}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                    <span style={{ background: '#334155', color: '#94A3B8', fontSize: 11, borderRadius: 12, padding: '2px 8px' }}>{w.category}</span>
                    {w.is_blocked && <span style={{ background: '#7F1D1D', color: '#FCA5A5', fontSize: 11, borderRadius: 12, padding: '2px 8px' }}>BLOCKED</span>}
                    {!w.is_active && <span style={{ background: '#374151', color: '#9CA3AF', fontSize: 11, borderRadius: 12, padding: '2px 8px' }}>INACTIVE</span>}
                  </div>
                </div>
                <PerformanceRing score={w.performance_score || 0} />
              </div>

              {/* Stats Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 14 }}>
                {[
                  ['Assigned', w.total_assigned || 0, '#3B82F6'],
                  ['Completed', w.total_completed || 0, '#22C55E'],
                  ['Active', w.current_workload || 0, '#F97316'],
                ].map(([label, val, col]) => (
                  <div key={label} style={{ background: '#0F172A', borderRadius: 8, padding: '8px 10px', textAlign: 'center' }}>
                    <div style={{ color: col, fontSize: 18, fontWeight: 800 }}>{val}</div>
                    <div style={{ color: '#64748B', fontSize: 10 }}>{label}</div>
                  </div>
                ))}
              </div>

              {/* On-time rate */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ color: '#94A3B8', fontSize: 12 }}>On-Time Rate</span>
                  <span style={{ color: SCORE_COLOR(w.performance_score), fontSize: 12, fontWeight: 700 }}>{onTimeRate(w)}%</span>
                </div>
                <div style={{ background: '#0F172A', borderRadius: 4, height: 6, overflow: 'hidden' }}>
                  <div style={{ width: `${onTimeRate(w)}%`, height: '100%', background: SCORE_COLOR(w.performance_score), borderRadius: 4, transition: 'width 0.6s ease' }} />
                </div>
              </div>

              {/* SLA Performance Warnings */}
              {w.total_failures > 0 && (
                <div style={{ background: '#450A0A', border: '1px solid #7F1D1D', borderRadius: 8, padding: '6px 10px', marginBottom: 12, fontSize: 12, color: '#FCA5A5' }}>
                  ⚠️ {w.total_failures} SLA breach{w.total_failures > 1 ? 'es' : ''} recorded
                  {w.performance_score < 4 && ' · Consider blocking this worker'}
                </div>
              )}

              <button onClick={() => toggleBlock(w.id, w.is_blocked)}
                style={{ width: '100%', background: w.is_blocked ? '#166534' : '#7F1D1D', color: w.is_blocked ? '#86EFAC' : '#FCA5A5', border: 'none', borderRadius: 8, padding: '8px', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>
                {w.is_blocked ? '✅ Unblock Worker' : '🚫 Block Worker'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
