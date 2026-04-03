import React, { useState, useEffect } from 'react';

const PRIORITY_COLORS = { high: '#EF4444', medium: '#F97316', low: '#22C55E' };
const URGENCY_ICONS = { HIGH: '🚨', MEDIUM: '⚠️', LOW: 'ℹ️' };

function getTimeLeft(deadline) {
  if (!deadline) return null;
  const ms = new Date(deadline) - new Date();
  if (ms <= 0) return { text: 'BREACHED', color: '#EF4444', pct: 0, pulse: true };
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const text = h > 0 ? `${h}h ${m}m` : `${m}m`;
  return { text, ms, color: ms < 1800000 ? '#EF4444' : ms < 7200000 ? '#F97316' : '#22C55E', pct: null, pulse: ms < 1800000 };
}

export function SLACountdown({ deadline }) {
  const [tl, setTl] = useState(getTimeLeft(deadline));
  useEffect(() => {
    const t = setInterval(() => setTl(getTimeLeft(deadline)), 30000);
    return () => clearInterval(t);
  }, [deadline]);
  if (!tl) return null;
  return (
    <span style={{ color: tl.color, fontWeight: 700, fontSize: 12, animation: tl.pulse ? 'pulse 1s infinite' : 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      ⏳ {tl.text === 'BREACHED' ? '❌ SLA BREACHED' : `${tl.text} left`}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const c = PRIORITY_COLORS[priority?.toLowerCase()] || '#6B7280';
  return (
    <span style={{ background: c + '22', color: c, border: `1px solid ${c}55`, borderRadius: 20, padding: '2px 10px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>
      {priority === 'high' ? '🚨' : priority === 'medium' ? '⚠️' : '✅'} {priority}
    </span>
  );
}

export function ReportCountBadge({ count }) {
  if (!count || count < 2) return null;
  const isHot = count >= 10;
  const isWarm = count >= 5;
  const color = isHot ? '#EF4444' : isWarm ? '#F97316' : '#6B7280';
  return (
    <span style={{
      background: color + '22', color, border: `1px solid ${color}55`,
      borderRadius: 20, padding: '2px 10px', fontSize: 11, fontWeight: 700,
      animation: isHot ? 'pulse 1s infinite' : 'none',
      display: 'inline-flex', alignItems: 'center', gap: 4
    }}>
      🔥 {count} reported this
    </span>
  );
}

export function AssignmentBadge({ assignments }) {
  if (!assignments || assignments.length === 0) return null;
  const lastAssignment = assignments[assignments.length - 1];
  const isAuto = lastAssignment.assigned_by === 'auto';
  const color = isAuto ? '#8B5CF6' : '#3B82F6';
  const label = isAuto ? '🤖 AI Assigned' : '👤 Manual Override';
  
  return (
    <span style={{ 
      background: color + '22', color, border: `1px solid ${color}55`, 
      borderRadius: 20, padding: '2px 10px', fontSize: 11, fontWeight: 700,
      display: 'inline-flex', alignItems: 'center', gap: 4 
    }}>
      {label}
    </span>
  );
}

export function AIInsightsPanel({ issue }) {
  const [open, setOpen] = useState(false);
  if (!issue.ai_reason && !issue.recommended_action && !issue.cleaned_description) return null;
  return (
    <div>
      <button onClick={() => setOpen(!open)} style={{ background: 'none', border: '1px solid #6B7280', borderRadius: 8, padding: '4px 10px', cursor: 'pointer', fontSize: 12, color: '#6B7280', display: 'flex', alignItems: 'center', gap: 4 }}>
        🧠 AI Insights {open ? '▲' : '▼'}
      </button>
      {open && (
        <div style={{ marginTop: 10, background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 12, padding: 14 }}>
          {issue.urgency && <div style={{ marginBottom: 8 }}><span style={{ fontWeight: 700, color: '#374151' }}>Urgency: </span><span style={{ color: issue.urgency === 'HIGH' ? '#EF4444' : '#F97316' }}>{URGENCY_ICONS[issue.urgency]} {issue.urgency}</span></div>}
          {issue.recommended_action && (
            <div style={{ marginBottom: 8, background: '#EDE9FE', borderRadius: 8, padding: 10 }}>
              <div style={{ fontWeight: 700, color: '#7C3AED', fontSize: 12, marginBottom: 4 }}>⚡ Recommended Action</div>
              <div style={{ color: '#4C1D95', fontSize: 13 }}>{issue.recommended_action}</div>
            </div>
          )}
          {issue.ai_reason && (
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontWeight: 700, color: '#374151', fontSize: 12, marginBottom: 4 }}>💡 AI Reasoning</div>
              <div style={{ color: '#6B7280', fontSize: 13, fontStyle: 'italic' }}>{issue.ai_reason}</div>
            </div>
          )}
          {issue.cleaned_description && (
            <div>
              <div style={{ fontWeight: 700, color: '#374151', fontSize: 12, marginBottom: 4 }}>🧹 Cleaned Description</div>
              <div style={{ color: '#374151', fontSize: 13 }}>{issue.cleaned_description}</div>
            </div>
          )}
          {issue.keywords?.length > 0 && (
            <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {issue.keywords.map(k => <span key={k} style={{ background: '#DBEAFE', color: '#1E40AF', borderRadius: 12, padding: '2px 8px', fontSize: 11 }}>{k}</span>)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
