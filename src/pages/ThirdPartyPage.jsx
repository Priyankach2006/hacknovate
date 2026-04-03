import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';


export default function ThirdPartyPage() {
  const [contractors, setContractors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');

  useEffect(() => { load(); }, [filter]);

  async function load() {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('third_party_workers')
        .select('*')
        .eq('verification_status', filter)
        .order('created_at', { ascending: false });
      setContractors(data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  async function updateStatus(id, status) {
    await supabase.from('third_party_workers').update({
      verification_status: status,
      is_active: status === 'verified',
    }).eq('id', id);
    await load();
  }

  const STATUS_COLOR = { pending: '#F97316', verified: '#22C55E', rejected: '#EF4444' };

  return (
    <div style={{ padding: 24, fontFamily: "'Inter', sans-serif" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ color: '#F1F5F9', margin: 0, fontSize: 22, fontWeight: 800 }}>Third-Party Contractors</h1>
        <p style={{ color: '#64748B', margin: '6px 0 0', fontSize: 13 }}>Review and verify contractor applications</p>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {['pending', 'verified', 'rejected'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            style={{ padding: '8px 18px', borderRadius: 20, border: `1px solid ${STATUS_COLOR[s]}44`, fontSize: 12, fontWeight: 700, cursor: 'pointer',
              background: filter === s ? STATUS_COLOR[s] + '22' : 'transparent',
              color: STATUS_COLOR[s], textTransform: 'uppercase', letterSpacing: 1 }}>
            {s}
          </button>
        ))}
      </div>

      {loading ? <div style={{ color: '#94A3B8', textAlign: 'center', padding: 60 }}>Loading...</div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 16 }}>
          {contractors.length === 0 && (
            <div style={{ gridColumn: '1/-1', color: '#64748B', textAlign: 'center', padding: 60 }}>
              No {filter} contractors
            </div>
          )}
          {contractors.map(c => (
            <div key={c.id} style={{ background: '#1E293B', border: '1px solid #334155', borderRadius: 16, padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                <div>
                  <div style={{ color: '#F1F5F9', fontWeight: 700, fontSize: 15 }}>{c.name}</div>
                  <div style={{ color: '#64748B', fontSize: 12, marginTop: 2 }}>{c.company_name}</div>
                </div>
                <span style={{ background: STATUS_COLOR[c.verification_status] + '22', color: STATUS_COLOR[c.verification_status], fontSize: 11, borderRadius: 20, padding: '3px 10px', fontWeight: 700 }}>
                  {c.verification_status}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
                {[['Category', c.category], ['Email', c.email], ['Phone', c.phone], ['Applied', new Date(c.created_at).toLocaleDateString()]].map(([k, v]) => (
                  <div key={k} style={{ background: '#0F172A', borderRadius: 8, padding: '8px 10px' }}>
                    <div style={{ color: '#64748B', fontSize: 10, marginBottom: 2 }}>{k}</div>
                    <div style={{ color: '#E2E8F0', fontSize: 12, fontWeight: 600 }}>{v || '—'}</div>
                  </div>
                ))}
              </div>

              {c.verification_status === 'pending' && (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => updateStatus(c.id, 'verified')}
                    style={{ flex: 1, background: '#22C55E', color: '#fff', border: 'none', borderRadius: 10, padding: '10px', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                    ✅ Verify
                  </button>
                  <button onClick={() => updateStatus(c.id, 'rejected')}
                    style={{ flex: 1, background: '#EF4444', color: '#fff', border: 'none', borderRadius: 10, padding: '10px', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                    ❌ Reject
                  </button>
                </div>
              )}
              {c.verification_status === 'verified' && (
                <button onClick={() => updateStatus(c.id, 'rejected')}
                  style={{ width: '100%', background: 'none', border: '1px solid #EF4444', color: '#EF4444', borderRadius: 10, padding: '10px', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                  🚫 Revoke Access
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
